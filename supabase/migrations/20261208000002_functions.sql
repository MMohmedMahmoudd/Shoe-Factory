-- Business operations. Each runs in one transaction, checks the caller's role itself
-- (security definer bypasses row level security) and raises a stable error code that the
-- app translates (messages/errors/*.json).

-- ---------------------------------------------------------------------------
-- Roles
-- ---------------------------------------------------------------------------
create function app.current_role() returns public.user_role
language sql stable security definer set search_path = '' as $$
    select role from public.profiles where id = auth.uid() and is_active
$$;

create function app.is_member() returns boolean
language sql stable security definer set search_path = '' as $$
    select app.current_role() is not null
$$;

-- Admins and managers pass every check.
create function app.has_role(variadic roles public.user_role[] default '{}') returns boolean
language sql stable security definer set search_path = '' as $$
    select coalesce(app.current_role() = any (roles || '{admin,manager}'::public.user_role[]), false)
$$;

create function app.require_role(variadic roles public.user_role[]) returns void
language plpgsql stable security definer set search_path = '' as $$
begin
    if not app.has_role(variadic roles) then
        raise exception 'not_allowed' using errcode = '42501';
    end if;
end $$;

-- The first account becomes the administrator; later sign-ups wait for approval.
create function app.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare is_first boolean;
begin
    lock table public.profiles in share row exclusive mode;
    select not exists (select 1 from public.profiles) into is_first;

    insert into public.profiles (id, email, full_name, role, is_active)
    values (
        new.id,
        coalesce(new.email, ''),
        coalesce(new.raw_user_meta_data ->> 'full_name', ''),
        case when is_first then 'admin' else 'viewer' end::public.user_role,
        is_first
    );
    return new;
end $$;

create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function app.handle_new_user();

-- A factory must never lose its last active administrator.
create function app.protect_last_admin() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
    if old.role = 'admin' and old.is_active
       and (new.role <> 'admin' or not new.is_active)
       and not exists (
           select 1 from public.profiles
           where role = 'admin' and is_active and id <> old.id
       ) then
        raise exception 'last_admin';
    end if;
    return new;
end $$;

create trigger profiles_last_admin
    before update on public.profiles
    for each row execute function app.protect_last_admin();

-- ---------------------------------------------------------------------------
-- Raw material stock
-- ---------------------------------------------------------------------------
create function public.receive_material(
    p_material_id uuid, p_quantity numeric, p_unit_price numeric,
    p_reference text, p_note text default ''
) returns void
language plpgsql security definer set search_path = '' as $$
begin
    perform app.require_role('warehouse');
    if coalesce(p_quantity, 0) <= 0 then raise exception 'invalid_quantity'; end if;

    update public.materials
       set stock_qty = stock_qty + p_quantity, last_price = p_unit_price
     where id = p_material_id;
    if not found then raise exception 'not_found'; end if;

    insert into public.stock_movements
        (material_id, type, quantity, unit_price, reference, note, created_by)
    values
        (p_material_id, 'receipt', p_quantity, p_unit_price, p_reference, p_note, auth.uid());
end $$;

-- Manual issue (to the floor) or correction after a stock count.
create function public.adjust_material(
    p_material_id uuid, p_type public.movement_type, p_quantity numeric,
    p_reference text default '', p_note text default ''
) returns void
language plpgsql security definer set search_path = '' as $$
declare v_delta numeric;
begin
    perform app.require_role('warehouse');
    if p_type not in ('issue', 'return', 'adjustment') then raise exception 'invalid_type'; end if;
    if p_type <> 'adjustment' and coalesce(p_quantity, 0) <= 0 then
        raise exception 'invalid_quantity';
    end if;
    v_delta := case when p_type = 'issue' then -p_quantity else p_quantity end;

    update public.materials set stock_qty = stock_qty + v_delta
     where id = p_material_id and stock_qty + v_delta >= 0;
    if not found then raise exception 'insufficient_stock'; end if;

    insert into public.stock_movements (material_id, type, quantity, reference, note, created_by)
    values (p_material_id, p_type, v_delta, p_reference, p_note, auth.uid());
end $$;

-- ---------------------------------------------------------------------------
-- Production
-- ---------------------------------------------------------------------------
-- p_sizes: [{"size": 42, "pairs": 60}, ...]
create function public.create_batch(
    p_colorway_id uuid, p_line_id uuid, p_sizes jsonb, p_due_date date,
    p_priority public.batch_priority default 'normal', p_lead_name text default '',
    p_issue_materials boolean default true
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
    v_id uuid;
    v_code text;
    v_total integer;
    v_model_id uuid;
    v_need record;
begin
    perform app.require_role('production');

    select coalesce(sum((e ->> 'pairs')::integer), 0) into v_total
      from jsonb_array_elements(p_sizes) e
     where (e ->> 'pairs')::integer > 0;
    if v_total <= 0 then raise exception 'empty_batch'; end if;

    select model_id into v_model_id from public.colorways where id = p_colorway_id and is_active;
    if v_model_id is null then raise exception 'not_found'; end if;

    insert into public.production_batches
        (colorway_id, line_id, lead_name, priority, total_pairs, due_date, created_by)
    values
        (p_colorway_id, p_line_id, p_lead_name, p_priority, v_total, p_due_date, auth.uid())
    returning id, code into v_id, v_code;

    insert into public.batch_sizes (batch_id, size, pairs)
    select v_id, (e ->> 'size')::smallint, (e ->> 'pairs')::integer
      from jsonb_array_elements(p_sizes) e
     where (e ->> 'pairs')::integer > 0;

    if p_issue_materials then
        for v_need in
            select material_id, round(sum(qty_per_pair) * v_total, 3) as qty
              from public.bom_items where model_id = v_model_id
             group by material_id
             order by material_id -- stable lock order
        loop
            continue when v_need.qty = 0;
            update public.materials set stock_qty = stock_qty - v_need.qty
             where id = v_need.material_id and stock_qty >= v_need.qty;
            if not found then
                raise exception 'insufficient_material'
                    using detail = (select code from public.materials where id = v_need.material_id);
            end if;
            insert into public.stock_movements
                (material_id, type, quantity, reference, batch_id, created_by)
            values (v_need.material_id, 'issue', -v_need.qty, v_code, v_id, auth.uid());
        end loop;
    end if;

    return v_id;
end $$;

create function public.advance_batch(p_batch_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_batch public.production_batches;
begin
    perform app.require_role('production');
    select * into v_batch from public.production_batches where id = p_batch_id for update;
    if not found then raise exception 'not_found'; end if;
    if v_batch.status <> 'active' then raise exception 'batch_closed'; end if;
    if v_batch.stage = 'finishing' then raise exception 'final_stage'; end if;

    insert into public.batch_stage_events (batch_id, stage, pairs, completed_by)
    values (v_batch.id, v_batch.stage, v_batch.total_pairs, auth.uid());

    update public.production_batches
       set stage = (enum_range(v_batch.stage, null))[2], stage_entered_at = now()
     where id = v_batch.id;
end $$;

-- Closes a batch that passed final inspection and moves the good pairs into finished stock.
-- p_good_sizes: [{"size": 42, "pairs": 58}, ...] — never more than was planned per size.
create function public.complete_batch(p_batch_id uuid, p_good_sizes jsonb) returns void
language plpgsql security definer set search_path = '' as $$
declare
    v_batch public.production_batches;
    v_status public.qc_status;
    v_good integer;
    v_scrapped integer;
begin
    perform app.require_role('production', 'warehouse');
    select * into v_batch from public.production_batches where id = p_batch_id for update;
    if not found then raise exception 'not_found'; end if;
    if v_batch.status <> 'active' then raise exception 'batch_closed'; end if;
    if v_batch.stage <> 'finishing' then raise exception 'not_final_stage'; end if;

    select status into v_status from public.qc_inspections
     where batch_id = p_batch_id and stage = 'finishing'
     order by created_at desc, id limit 1;
    if v_status is distinct from 'passed' then raise exception 'qc_required'; end if;

    if exists (
        select 1
          from jsonb_array_elements(p_good_sizes) e
          left join public.batch_sizes s
            on s.batch_id = p_batch_id and s.size = (e ->> 'size')::smallint
         where (e ->> 'pairs')::integer < 0
            or (e ->> 'pairs')::integer > coalesce(s.pairs, 0)
    ) then
        raise exception 'invalid_quantity';
    end if;

    select coalesce(sum((e ->> 'pairs')::integer), 0) into v_good
      from jsonb_array_elements(p_good_sizes) e;
    select coalesce(sum(defective_pairs), 0) into v_scrapped
      from public.qc_inspections where batch_id = p_batch_id and action = 'scrap';
    if v_good > v_batch.total_pairs - v_scrapped then raise exception 'exceeds_good_pairs'; end if;

    insert into public.finished_stock as fs (colorway_id, size, pairs)
    select v_batch.colorway_id, (e ->> 'size')::smallint, (e ->> 'pairs')::integer
      from jsonb_array_elements(p_good_sizes) e
     where (e ->> 'pairs')::integer > 0
    on conflict (colorway_id, size) do update set pairs = fs.pairs + excluded.pairs;

    insert into public.batch_stage_events (batch_id, stage, pairs, completed_by)
    values (p_batch_id, 'finishing', v_good, auth.uid());

    update public.production_batches
       set status = 'completed', completed_at = now() where id = p_batch_id;
end $$;

-- Issued materials go back to stock only while nothing has been cut into a shoe yet.
create function public.cancel_batch(p_batch_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
    v_batch public.production_batches;
    v_move record;
begin
    perform app.require_role('production');
    select * into v_batch from public.production_batches where id = p_batch_id for update;
    if not found then raise exception 'not_found'; end if;
    if v_batch.status <> 'active' then raise exception 'batch_closed'; end if;

    if v_batch.stage = 'cutting' then
        for v_move in
            select material_id, -sum(quantity) as qty from public.stock_movements
             where batch_id = p_batch_id group by material_id having sum(quantity) < 0
             order by material_id
        loop
            update public.materials set stock_qty = stock_qty + v_move.qty
             where id = v_move.material_id;
            insert into public.stock_movements
                (material_id, type, quantity, reference, batch_id, created_by)
            values (v_move.material_id, 'return', v_move.qty, v_batch.code, p_batch_id, auth.uid());
        end loop;
    end if;

    update public.production_batches set status = 'cancelled' where id = p_batch_id;
end $$;

-- ---------------------------------------------------------------------------
-- Quality control
-- ---------------------------------------------------------------------------
-- p_defects: [{"type": "glue_stain", "count": 2}, ...]; one defect = one defective pair.
create function public.record_inspection(
    p_batch_id uuid, p_stage public.production_stage, p_inspector_name text,
    p_inspected_pairs integer, p_defects jsonb,
    p_action public.qc_action, p_note text default ''
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
    v_id uuid;
    v_batch public.production_batches;
    v_defective integer;
    v_percent numeric;
    v_settings public.factory_settings;
begin
    perform app.require_role('quality');
    select * into v_batch from public.production_batches where id = p_batch_id for update;
    if not found then raise exception 'not_found'; end if;
    if v_batch.status <> 'active' then raise exception 'batch_closed'; end if;

    select coalesce(sum((e ->> 'count')::integer), 0) into v_defective
      from jsonb_array_elements(p_defects) e;
    if coalesce(p_inspected_pairs, 0) <= 0
       or p_inspected_pairs > v_batch.total_pairs
       or v_defective > p_inspected_pairs then
        raise exception 'invalid_quantity';
    end if;
    if v_defective > 0 and p_action = 'none' then raise exception 'action_required'; end if;

    select * into v_settings from public.factory_settings;
    v_percent := v_defective * 100.0 / p_inspected_pairs;

    insert into public.qc_inspections
        (batch_id, stage, inspector_name, inspected_pairs, defective_pairs,
         action, status, note, created_by)
    values
        (p_batch_id, p_stage, p_inspector_name, p_inspected_pairs, v_defective,
         case when v_defective = 0 then 'none' else p_action end,
         case
             when v_percent > v_settings.qc_reject_percent then 'rejected'
             when v_percent > v_settings.qc_hold_percent then 'hold'
             else 'passed'
         end::public.qc_status,
         p_note, auth.uid())
    returning id into v_id;

    insert into public.qc_defects (inspection_id, type, count)
    select v_id, (e ->> 'type')::public.defect_type, (e ->> 'count')::integer
      from jsonb_array_elements(p_defects) e
     where (e ->> 'count')::integer > 0;

    return v_id;
end $$;

-- ---------------------------------------------------------------------------
-- Wholesale orders
-- ---------------------------------------------------------------------------
-- p_lines: [{"colorway_id": "...", "unit_price": 100, "sizes": [{"size": 42, "pairs": 10}]}]
create function public.save_order(
    p_order_id uuid, p_customer_id uuid, p_delivery_date date, p_notes text, p_lines jsonb
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
    v_id uuid := p_order_id;
    v_line jsonb;
    v_line_id uuid;
begin
    perform app.require_role('sales');
    if coalesce(jsonb_array_length(p_lines), 0) = 0 then raise exception 'empty_order'; end if;

    if v_id is null then
        insert into public.sales_orders
            (customer_id, delivery_date, notes, vat_rate, created_by)
        values
            (p_customer_id, p_delivery_date, p_notes,
             (select vat_rate from public.factory_settings), auth.uid())
        returning id into v_id;
    else
        update public.sales_orders
           set customer_id = p_customer_id, delivery_date = p_delivery_date, notes = p_notes
         where id = v_id and status = 'pending';
        if not found then raise exception 'order_locked'; end if;
        delete from public.order_lines where order_id = v_id;
    end if;

    for v_line in select * from jsonb_array_elements(p_lines) loop
        insert into public.order_lines (order_id, colorway_id, unit_price)
        values (v_id, (v_line ->> 'colorway_id')::uuid, (v_line ->> 'unit_price')::numeric)
        returning id into v_line_id;

        insert into public.order_line_sizes (line_id, size, pairs)
        select v_line_id, (s ->> 'size')::smallint, (s ->> 'pairs')::integer
          from jsonb_array_elements(v_line -> 'sizes') s
         where (s ->> 'pairs')::integer > 0;
        if not found then raise exception 'empty_order'; end if;
    end loop;

    return v_id;
end $$;

create function public.set_order_status(p_order_id uuid, p_status public.order_status)
returns void
language plpgsql security definer set search_path = '' as $$
declare v_current public.order_status;
begin
    perform app.require_role('sales', 'warehouse');
    select status into v_current from public.sales_orders where id = p_order_id for update;
    if not found then raise exception 'not_found'; end if;

    if not (
        (v_current = 'pending' and p_status in ('production', 'ready', 'cancelled'))
        or (v_current = 'production' and p_status in ('ready', 'cancelled'))
        or (v_current = 'ready' and p_status in ('dispatched', 'production', 'cancelled'))
    ) then
        raise exception 'invalid_transition';
    end if;

    -- Dispatch is the moment goods leave the warehouse.
    if p_status = 'dispatched' then
        perform 1
          from public.finished_stock fs
          join public.order_lines l on l.colorway_id = fs.colorway_id
          join public.order_line_sizes s on s.line_id = l.id and s.size = fs.size
         where l.order_id = p_order_id
         order by fs.colorway_id, fs.size
           for update of fs;

        if exists (
            select 1
              from public.order_lines l
              join public.order_line_sizes s on s.line_id = l.id
              left join public.finished_stock fs
                on fs.colorway_id = l.colorway_id and fs.size = s.size
             where l.order_id = p_order_id and coalesce(fs.pairs, 0) < s.pairs
        ) then
            raise exception 'insufficient_stock';
        end if;

        update public.finished_stock fs set pairs = fs.pairs - s.pairs
          from public.order_lines l
          join public.order_line_sizes s on s.line_id = l.id
         where l.order_id = p_order_id
           and fs.colorway_id = l.colorway_id and fs.size = s.size;
    end if;

    update public.sales_orders
       set status = p_status,
           dispatched_at = case when p_status = 'dispatched' then now() end
     where id = p_order_id;
end $$;

create function public.record_payment(
    p_order_id uuid, p_amount numeric, p_method public.payment_method,
    p_reference text default '', p_paid_on date default current_date
) returns void
language plpgsql security definer set search_path = '' as $$
declare
    v_order public.sales_orders;
    v_total numeric;
    v_paid numeric;
begin
    perform app.require_role('sales');
    select * into v_order from public.sales_orders where id = p_order_id for update;
    if not found then raise exception 'not_found'; end if;
    if v_order.status = 'cancelled' then raise exception 'order_locked'; end if;
    if coalesce(p_amount, 0) <= 0 then raise exception 'invalid_quantity'; end if;

    select round(coalesce(sum(l.unit_price * s.pairs), 0) * (1 + v_order.vat_rate / 100), 2)
      into v_total
      from public.order_lines l join public.order_line_sizes s on s.line_id = l.id
     where l.order_id = p_order_id;
    select coalesce(sum(amount), 0) into v_paid
      from public.order_payments where order_id = p_order_id;
    if v_paid + p_amount > v_total then raise exception 'overpayment'; end if;

    insert into public.order_payments (order_id, amount, method, reference, paid_on, created_by)
    values (p_order_id, p_amount, p_method, p_reference, p_paid_on, auth.uid());
end $$;

-- Stock count correction for finished goods. p_sizes holds the counted balances.
create function public.set_finished_stock(p_colorway_id uuid, p_sizes jsonb) returns void
language plpgsql security definer set search_path = '' as $$
begin
    perform app.require_role('warehouse');
    insert into public.finished_stock (colorway_id, size, pairs)
    select p_colorway_id, (e ->> 'size')::smallint, (e ->> 'pairs')::integer
      from jsonb_array_elements(p_sizes) e
    on conflict (colorway_id, size) do update set pairs = excluded.pairs;
end $$;

-- ---------------------------------------------------------------------------
-- Payroll
-- ---------------------------------------------------------------------------
create function public.save_production_log(
    p_employee_id uuid, p_work_date date, p_pairs integer,
    p_deduction numeric default 0, p_note text default ''
) returns void
language plpgsql security definer set search_path = '' as $$
declare v_rate numeric;
begin
    perform app.require_role('payroll');
    select rate_per_pair into v_rate from public.employees where id = p_employee_id;
    if not found then raise exception 'not_found'; end if;

    insert into public.production_logs as pl
        (employee_id, work_date, pairs, rate_per_pair, deduction, note)
    values (p_employee_id, p_work_date, p_pairs, v_rate, p_deduction, p_note)
    on conflict (employee_id, work_date) do update
        set pairs = excluded.pairs, deduction = excluded.deduction, note = excluded.note
        where pl.payroll_run_id is null;
    if not found then raise exception 'payroll_locked'; end if;
end $$;

-- Locks every unpaid log of the period into one payroll run.
create function public.create_payroll_run(p_start date, p_end date) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
    perform app.require_role('payroll');
    lock table public.production_logs in share row exclusive mode;

    if not exists (
        select 1 from public.production_logs
         where work_date between p_start and p_end and payroll_run_id is null
    ) then
        raise exception 'nothing_to_pay';
    end if;

    insert into public.payroll_runs
        (period_start, period_end, total_pairs, total_deductions, total_net, created_by)
    select p_start, p_end, sum(pairs), sum(deduction),
           sum(greatest(pairs * rate_per_pair - deduction, 0)), auth.uid()
      from public.production_logs
     where work_date between p_start and p_end and payroll_run_id is null
    returning id into v_id;

    update public.production_logs set payroll_run_id = v_id
     where work_date between p_start and p_end and payroll_run_id is null;

    return v_id;
end $$;
