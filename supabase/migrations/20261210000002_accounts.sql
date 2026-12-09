-- Factory accounts: cash and bank books, expenses, supplier balances, daily closing, audit log.
-- Money only moves through the functions below; every movement is a row of cash_transactions.

create type public.account_kind as enum ('cash', 'bank');
create type public.txn_source as enum (
    'order_payment', 'supplier_payment', 'material_purchase', 'payroll', 'expense', 'income',
    'transfer_in', 'transfer_out', 'reversal'
);

create table public.accounts (
    id uuid primary key default gen_random_uuid(),
    name text not null unique check (length(trim(name)) > 0),
    kind public.account_kind not null,
    opening_balance numeric(14, 2) not null default 0,
    is_active boolean not null default true,
    created_at timestamptz not null default now()
);

create table public.expense_categories (
    id uuid primary key default gen_random_uuid(),
    name text not null unique check (length(trim(name)) > 0),
    is_income boolean not null default false,
    is_active boolean not null default true,
    created_at timestamptz not null default now()
);

create table public.cash_transactions (
    id uuid primary key default gen_random_uuid(),
    account_id uuid not null references public.accounts (id) on delete restrict,
    direction text not null check (direction in ('in', 'out')),
    amount numeric(14, 2) not null check (amount > 0),
    source public.txn_source not null,
    category_id uuid references public.expense_categories (id) on delete restrict,
    supplier_id uuid references public.suppliers (id) on delete restrict,
    order_payment_id uuid unique references public.order_payments (id) on delete restrict,
    payroll_run_id uuid references public.payroll_runs (id) on delete restrict,
    transfer_group uuid,
    reverses_id uuid unique references public.cash_transactions (id) on delete restrict,
    description text not null default '',
    txn_date date not null default current_date,
    created_by uuid references public.profiles (id) on delete set null,
    created_at timestamptz not null default now()
);
create index cash_transactions_account_idx on public.cash_transactions (account_id, txn_date desc);
create index cash_transactions_supplier_idx on public.cash_transactions (supplier_id)
    where supplier_id is not null;

create table public.supplier_bills (
    id uuid primary key default gen_random_uuid(),
    supplier_id uuid not null references public.suppliers (id) on delete restrict,
    bill_number text not null default '',
    amount numeric(14, 2) not null check (amount > 0),
    bill_date date not null default current_date,
    due_date date,
    note text not null default '',
    created_by uuid references public.profiles (id) on delete set null,
    created_at timestamptz not null default now()
);
create index supplier_bills_supplier_idx on public.supplier_bills (supplier_id, bill_date desc);

create table public.daily_closings (
    id uuid primary key default gen_random_uuid(),
    account_id uuid not null references public.accounts (id) on delete restrict,
    close_date date not null,
    expected numeric(14, 2) not null,
    counted numeric(14, 2) not null,
    variance numeric(14, 2) not null,
    total_in numeric(14, 2) not null default 0,
    total_out numeric(14, 2) not null default 0,
    note text not null default '',
    closed_by uuid references public.profiles (id) on delete set null,
    created_at timestamptz not null default now(),
    unique (account_id, close_date)
);

alter table public.payroll_runs
    add column paid_on date,
    add column paid_account_id uuid references public.accounts (id) on delete restrict;

create table public.audit_log (
    id bigint generated always as identity primary key,
    table_name text not null,
    record_id text not null,
    action text not null,
    actor uuid,
    old_data jsonb,
    new_data jsonb,
    created_at timestamptz not null default now()
);
create index audit_log_created_idx on public.audit_log (created_at desc);
create index audit_log_record_idx on public.audit_log (table_name, record_id);

-- ---------------------------------------------------------------------------
-- Audit trigger: who changed what, with the before and after values.
-- ---------------------------------------------------------------------------
create function app.audit() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_row jsonb := case tg_op when 'DELETE' then to_jsonb(old) else to_jsonb(new) end;
begin
    insert into public.audit_log (table_name, record_id, action, actor, old_data, new_data)
    values (tg_table_name, coalesce(v_row ->> 'id', ''), lower(tg_op), auth.uid(),
            case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) end,
            case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) end);
    return null;
end $$;

do $$
declare t text;
begin
    foreach t in array array[
        'accounts', 'expense_categories', 'cash_transactions', 'supplier_bills',
        'daily_closings', 'order_payments', 'payroll_runs', 'sales_orders', 'customers',
        'suppliers', 'materials', 'shoe_models', 'employees', 'production_batches'
    ] loop
        execute format(
            'create trigger %I after insert or update or delete on public.%I
             for each row execute function app.audit()', t || '_audit', t);
    end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Defaults and backfill of what already exists
-- ---------------------------------------------------------------------------
insert into public.accounts (name, kind) values ('الخزينة الرئيسية', 'cash'), ('البنك', 'bank');
insert into public.expense_categories (name, is_income) values
    ('إيجار', false), ('كهرباء ومياه', false), ('صيانة', false), ('نقل وشحن', false),
    ('مرتبات إدارية', false), ('مصروفات متنوعة', false), ('إيرادات أخرى', true);

insert into public.cash_transactions
    (account_id, direction, amount, source, order_payment_id, description, txn_date, created_by)
select (select id from public.accounts
         where kind = (case when p.method = 'cash' then 'cash' else 'bank' end)::public.account_kind
         order by created_at limit 1),
       'in', p.amount, 'order_payment', p.id, p.reference, p.paid_on, p.created_by
  from public.order_payments p;

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create function app.account_balance(p_account uuid, p_upto date default null) returns numeric
language sql stable security definer set search_path = '' as $$
    select a.opening_balance
         + coalesce(sum(case t.direction when 'in' then t.amount else -t.amount end), 0)
      from public.accounts a
      left join public.cash_transactions t
        on t.account_id = a.id and (p_upto is null or t.txn_date <= p_upto)
     where a.id = p_account
     group by a.id
$$;

-- The only door money passes through: checks the account, the day and the balance.
create function app.post_txn(
    p_account uuid, p_direction text, p_amount numeric, p_source public.txn_source,
    p_date date, p_description text, p_category uuid default null, p_supplier uuid default null,
    p_order_payment uuid default null, p_payroll uuid default null, p_group uuid default null,
    p_reverses uuid default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
    v_account public.accounts;
    v_id uuid;
begin
    if coalesce(p_amount, 0) <= 0 then raise exception 'invalid_quantity'; end if;
    select * into v_account from public.accounts where id = p_account for update;
    if not found then raise exception 'not_found'; end if;
    if not v_account.is_active then raise exception 'account_inactive'; end if;
    if p_date > current_date then raise exception 'future_date'; end if;
    if exists (select 1 from public.daily_closings
                where account_id = p_account and close_date >= p_date) then
        raise exception 'day_closed';
    end if;
    if p_direction = 'out' and v_account.kind = 'cash'
       and app.account_balance(p_account) < p_amount then
        raise exception 'insufficient_funds';
    end if;

    insert into public.cash_transactions
        (account_id, direction, amount, source, category_id, supplier_id, order_payment_id,
         payroll_run_id, transfer_group, reverses_id, description, txn_date, created_by)
    values (p_account, p_direction, p_amount, p_source, p_category, p_supplier, p_order_payment,
            p_payroll, p_group, p_reverses, coalesce(p_description, ''), p_date, auth.uid())
    returning id into v_id;
    return v_id;
end $$;

create function app.default_account(p_method public.payment_method) returns uuid
language sql stable security definer set search_path = '' as $$
    select id from public.accounts
     where is_active
       and kind = (case when p_method = 'cash' then 'cash' else 'bank' end)::public.account_kind
     order by created_at limit 1
$$;

-- ---------------------------------------------------------------------------
-- Existing functions now post to the books (extra parameters are optional)
-- ---------------------------------------------------------------------------
drop function public.record_payment(uuid, numeric, public.payment_method, text, date);
create function public.record_payment(
    p_order_id uuid, p_amount numeric, p_method public.payment_method,
    p_reference text default '', p_paid_on date default current_date,
    p_account_id uuid default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
    v_order public.sales_orders;
    v_total numeric;
    v_paid numeric;
    v_payment uuid;
    v_account uuid;
begin
    perform app.require_role('sales', 'accountant');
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

    v_account := coalesce(p_account_id, app.default_account(p_method));
    if v_account is null then raise exception 'account_required'; end if;

    insert into public.order_payments (order_id, amount, method, reference, paid_on, created_by)
    values (p_order_id, p_amount, p_method, p_reference, p_paid_on, auth.uid())
    returning id into v_payment;

    perform app.post_txn(v_account, 'in', p_amount, 'order_payment', p_paid_on,
                         p_reference, p_order_payment => v_payment);
end $$;

drop function public.receive_material(uuid, numeric, numeric, text, text);
create function public.receive_material(
    p_material_id uuid, p_quantity numeric, p_unit_price numeric,
    p_reference text, p_note text default '',
    p_pay_account uuid default null, p_on_credit boolean default false
) returns void
language plpgsql security definer set search_path = '' as $$
declare
    v_supplier uuid;
    v_cost numeric := round(p_quantity * coalesce(p_unit_price, 0), 2);
begin
    perform app.require_role('warehouse', 'accountant');
    if coalesce(p_quantity, 0) <= 0 then raise exception 'invalid_quantity'; end if;
    if p_pay_account is not null and p_on_credit then raise exception 'invalid_quantity'; end if;

    update public.materials
       set stock_qty = stock_qty + p_quantity, last_price = p_unit_price
     where id = p_material_id
    returning supplier_id into v_supplier;
    if not found then raise exception 'not_found'; end if;

    insert into public.stock_movements
        (material_id, type, quantity, unit_price, reference, note, created_by)
    values
        (p_material_id, 'receipt', p_quantity, p_unit_price, p_reference, p_note, auth.uid());

    if v_cost > 0 and p_pay_account is not null then
        perform app.post_txn(p_pay_account, 'out', v_cost, 'material_purchase', current_date,
                             p_reference, p_supplier => v_supplier);
    elsif v_cost > 0 and p_on_credit then
        if v_supplier is null then raise exception 'supplier_required'; end if;
        insert into public.supplier_bills (supplier_id, bill_number, amount, note, created_by)
        values (v_supplier, p_reference, v_cost, p_note, auth.uid());
    end if;
end $$;

create function public.pay_payroll_run(p_run_id uuid, p_account_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_run public.payroll_runs;
begin
    perform app.require_role('payroll', 'accountant');
    select * into v_run from public.payroll_runs where id = p_run_id for update;
    if not found then raise exception 'not_found'; end if;
    if v_run.paid_on is not null then raise exception 'already_paid'; end if;
    if v_run.total_net > 0 then
        perform app.post_txn(p_account_id, 'out', v_run.total_net, 'payroll', current_date,
                             v_run.period_start || ' - ' || v_run.period_end,
                             p_payroll => p_run_id);
    end if;
    update public.payroll_runs set paid_on = current_date, paid_account_id = p_account_id
     where id = p_run_id;
end $$;

-- ---------------------------------------------------------------------------
-- Accountant functions
-- ---------------------------------------------------------------------------
create function public.save_account(
    p_id uuid, p_name text, p_kind public.account_kind, p_opening numeric, p_active boolean
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
    perform app.require_role('accountant');
    if p_id is null then
        insert into public.accounts (name, kind, opening_balance, is_active)
        values (trim(p_name), p_kind, coalesce(p_opening, 0), p_active) returning id into v_id;
    else
        -- The opening balance cannot change once the account has history.
        if exists (select 1 from public.cash_transactions where account_id = p_id)
           and (select opening_balance from public.accounts where id = p_id)
               <> coalesce(p_opening, 0) then
            raise exception 'account_in_use';
        end if;
        update public.accounts
           set name = trim(p_name), opening_balance = coalesce(p_opening, 0), is_active = p_active
         where id = p_id returning id into v_id;
        if v_id is null then raise exception 'not_found'; end if;
    end if;
    return v_id;
end $$;

create function public.add_expense(
    p_account uuid, p_category uuid, p_amount numeric, p_description text, p_date date
) returns uuid
language plpgsql security definer set search_path = '' as $$
begin
    perform app.require_role('accountant');
    if not exists (select 1 from public.expense_categories
                    where id = p_category and is_active and not is_income) then
        raise exception 'not_found';
    end if;
    return app.post_txn(p_account, 'out', p_amount, 'expense', p_date, p_description, p_category);
end $$;

create function public.add_income(
    p_account uuid, p_category uuid, p_amount numeric, p_description text, p_date date
) returns uuid
language plpgsql security definer set search_path = '' as $$
begin
    perform app.require_role('accountant');
    if not exists (select 1 from public.expense_categories
                    where id = p_category and is_active and is_income) then
        raise exception 'not_found';
    end if;
    return app.post_txn(p_account, 'in', p_amount, 'income', p_date, p_description, p_category);
end $$;

create function public.transfer_funds(
    p_from uuid, p_to uuid, p_amount numeric, p_description text, p_date date
) returns void
language plpgsql security definer set search_path = '' as $$
declare v_group uuid := gen_random_uuid();
begin
    perform app.require_role('accountant');
    if p_from = p_to then raise exception 'same_account'; end if;
    perform app.post_txn(p_from, 'out', p_amount, 'transfer_out', p_date, p_description,
                         p_group => v_group);
    perform app.post_txn(p_to, 'in', p_amount, 'transfer_in', p_date, p_description,
                         p_group => v_group);
end $$;

create function public.add_supplier_bill(
    p_supplier uuid, p_number text, p_amount numeric, p_bill_date date, p_due date, p_note text
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
    perform app.require_role('accountant', 'warehouse');
    if coalesce(p_amount, 0) <= 0 then raise exception 'invalid_quantity'; end if;
    if p_bill_date > current_date then raise exception 'future_date'; end if;
    insert into public.supplier_bills
        (supplier_id, bill_number, amount, bill_date, due_date, note, created_by)
    values (p_supplier, coalesce(p_number, ''), p_amount, p_bill_date, p_due,
            coalesce(p_note, ''), auth.uid())
    returning id into v_id;
    return v_id;
end $$;

create function public.pay_supplier(
    p_supplier uuid, p_account uuid, p_amount numeric, p_description text, p_date date
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_owed numeric;
begin
    perform app.require_role('accountant');
    perform 1 from public.suppliers where id = p_supplier for update;
    if not found then raise exception 'not_found'; end if;
    select coalesce((select sum(amount) from public.supplier_bills where supplier_id = p_supplier), 0)
         - coalesce((select sum(amount) from public.cash_transactions
                      where supplier_id = p_supplier and source = 'supplier_payment'), 0)
      into v_owed;
    if p_amount > v_owed then raise exception 'overpayment'; end if;
    return app.post_txn(p_account, 'out', p_amount, 'supplier_payment', p_date, p_description,
                        p_supplier => p_supplier);
end $$;

-- A mistake is never deleted: it is cancelled by an opposite entry.
create function public.reverse_transaction(p_id uuid, p_reason text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_txn public.cash_transactions;
begin
    perform app.require_role('accountant');
    select * into v_txn from public.cash_transactions where id = p_id;
    if not found then raise exception 'not_found'; end if;
    if v_txn.source in ('order_payment', 'payroll', 'reversal', 'transfer_in', 'transfer_out') then
        raise exception 'not_reversible';
    end if;
    if exists (select 1 from public.cash_transactions where reverses_id = p_id) then
        raise exception 'already_reversed';
    end if;
    return app.post_txn(v_txn.account_id, case v_txn.direction when 'in' then 'out' else 'in' end,
                        v_txn.amount, 'reversal', current_date, coalesce(p_reason, ''),
                        v_txn.category_id, v_txn.supplier_id, p_reverses => p_id);
end $$;

create function public.save_expense_category(
    p_id uuid, p_name text, p_is_income boolean, p_active boolean
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
    perform app.require_role('accountant');
    if p_id is null then
        insert into public.expense_categories (name, is_income, is_active)
        values (trim(p_name), p_is_income, p_active) returning id into v_id;
    else
        update public.expense_categories set name = trim(p_name), is_active = p_active
         where id = p_id returning id into v_id;
        if v_id is null then raise exception 'not_found'; end if;
    end if;
    return v_id;
end $$;

-- Daily closing: count the cash, record the variance, lock the day.
create function public.close_day(
    p_account uuid, p_date date, p_counted numeric, p_note text default ''
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
    v_expected numeric;
    v_in numeric;
    v_out numeric;
    v_id uuid;
begin
    perform app.require_role('accountant');
    perform 1 from public.accounts where id = p_account for update;
    if not found then raise exception 'not_found'; end if;
    if p_date > current_date then raise exception 'future_date'; end if;
    if p_counted is null or p_counted < 0 then raise exception 'invalid_quantity'; end if;
    if exists (select 1 from public.daily_closings
                where account_id = p_account and close_date >= p_date) then
        raise exception 'day_closed';
    end if;

    v_expected := app.account_balance(p_account, p_date);
    select coalesce(sum(amount) filter (where direction = 'in'), 0),
           coalesce(sum(amount) filter (where direction = 'out'), 0)
      into v_in, v_out
      from public.cash_transactions where account_id = p_account and txn_date = p_date;

    if p_counted <> v_expected and length(trim(coalesce(p_note, ''))) = 0 then
        raise exception 'note_required';
    end if;

    insert into public.daily_closings
        (account_id, close_date, expected, counted, variance, total_in, total_out, note, closed_by)
    values (p_account, p_date, v_expected, p_counted, p_counted - v_expected, v_in, v_out,
            coalesce(p_note, ''), auth.uid())
    returning id into v_id;
    return v_id;
end $$;

-- Only the latest closing of an account can be reopened, and only by an admin.
create function public.reopen_day(p_closing_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare v_closing public.daily_closings;
begin
    if app.current_role() is distinct from 'admin' then
        raise exception 'not_allowed' using errcode = '42501';
    end if;
    select * into v_closing from public.daily_closings where id = p_closing_id;
    if not found then raise exception 'not_found'; end if;
    if exists (select 1 from public.daily_closings
                where account_id = v_closing.account_id and close_date > v_closing.close_date) then
        raise exception 'not_latest_closing';
    end if;
    delete from public.daily_closings where id = p_closing_id;
end $$;

-- ---------------------------------------------------------------------------
-- Reports (read only, aggregated in the database to keep the transfer small)
-- ---------------------------------------------------------------------------
create function public.report_account_summary(p_from date, p_to date)
returns table (account_id uuid, name text, kind public.account_kind,
               opening numeric, total_in numeric, total_out numeric, closing numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
    perform app.require_role('accountant');
    return query
    select a.id, a.name, a.kind,
           a.opening_balance + coalesce(sum(case t.direction when 'in' then t.amount else -t.amount end)
               filter (where t.txn_date < p_from), 0),
           coalesce(sum(t.amount) filter (where t.direction = 'in'
               and t.txn_date between p_from and p_to), 0),
           coalesce(sum(t.amount) filter (where t.direction = 'out'
               and t.txn_date between p_from and p_to), 0),
           a.opening_balance + coalesce(sum(case t.direction when 'in' then t.amount else -t.amount end)
               filter (where t.txn_date <= p_to), 0)
      from public.accounts a
      left join public.cash_transactions t on t.account_id = a.id
     group by a.id
     order by a.created_at;
end $$;

-- Income and spending grouped by source and category (cash basis, transfers excluded).
create function public.report_cashflow(p_from date, p_to date)
returns table (direction text, source public.txn_source, category text, entries bigint,
               total numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
    perform app.require_role('accountant');
    return query
    select t.direction, t.source, coalesce(c.name, ''), count(*), sum(t.amount)
      from public.cash_transactions t
      left join public.expense_categories c on c.id = t.category_id
     where t.txn_date between p_from and p_to
       and t.source not in ('transfer_in', 'transfer_out')
     group by t.direction, t.source, c.name
     order by t.direction, sum(t.amount) desc;
end $$;

create function public.report_supplier_balances()
returns table (supplier_id uuid, name text, billed numeric, paid numeric, owed numeric,
               oldest_due date)
language plpgsql stable security definer set search_path = '' as $$
begin
    perform app.require_role('accountant');
    return query
    select s.id, s.name,
           coalesce((select sum(b.amount) from public.supplier_bills b
                      where b.supplier_id = s.id), 0),
           coalesce((select sum(t.amount) from public.cash_transactions t
                      where t.supplier_id = s.id and t.source = 'supplier_payment'), 0),
           coalesce((select sum(b.amount) from public.supplier_bills b
                      where b.supplier_id = s.id), 0)
         - coalesce((select sum(t.amount) from public.cash_transactions t
                      where t.supplier_id = s.id and t.source = 'supplier_payment'), 0),
           (select min(b.due_date) from public.supplier_bills b where b.supplier_id = s.id)
      from public.suppliers s
     order by 5 desc, s.name;
end $$;

create function public.report_receivables()
returns table (customer_id uuid, name text, invoiced numeric, paid numeric, owed numeric)
language plpgsql stable security definer set search_path = '' as $$
begin
    perform app.require_role('accountant', 'sales');
    return query
    with totals as (
        select o.id as order_id, o.customer_id,
               round(sum(l.unit_price * s.pairs) * (1 + o.vat_rate / 100), 2) as total
          from public.sales_orders o
          join public.order_lines l on l.order_id = o.id
          join public.order_line_sizes s on s.line_id = l.id
         where o.status <> 'cancelled'
         group by o.id
    ), paid as (
        select p.order_id, sum(p.amount) as amount from public.order_payments p group by p.order_id
    )
    select c.id, c.name, sum(t.total), coalesce(sum(p.amount), 0),
           sum(t.total) - coalesce(sum(p.amount), 0)
      from totals t
      join public.customers c on c.id = t.customer_id
      left join paid p on p.order_id = t.order_id
     group by c.id
    having sum(t.total) - coalesce(sum(p.amount), 0) > 0
     order by 5 desc;
end $$;

-- Material cost per pair from the bill of materials at the latest purchase prices,
-- plus the average labour rate paid over the last 90 days.
create function public.report_model_costs()
returns table (model_id uuid, code text, name_ar text, materials_cost numeric,
               labour_cost numeric, total_cost numeric, wholesale_price numeric,
               margin numeric)
language plpgsql stable security definer set search_path = '' as $$
declare v_labour numeric;
begin
    perform app.require_role('accountant');
    select coalesce(sum(l.rate_per_pair * l.pairs) / nullif(sum(l.pairs), 0), 0) into v_labour
      from public.production_logs l where l.work_date >= current_date - 90;
    return query
    select m.id, m.code, m.name_ar,
           round(coalesce(sum(b.qty_per_pair * coalesce(mt.last_price, 0)), 0), 2),
           round(v_labour, 2),
           round(coalesce(sum(b.qty_per_pair * coalesce(mt.last_price, 0)), 0) + v_labour, 2),
           m.wholesale_price,
           round(m.wholesale_price
                 - coalesce(sum(b.qty_per_pair * coalesce(mt.last_price, 0)), 0) - v_labour, 2)
      from public.shoe_models m
      left join public.bom_items b on b.model_id = m.id
      left join public.materials mt on mt.id = b.material_id
     where m.is_active
     group by m.id
     order by m.code;
end $$;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.accounts enable row level security;
alter table public.expense_categories enable row level security;
alter table public.cash_transactions enable row level security;
alter table public.supplier_bills enable row level security;
alter table public.daily_closings enable row level security;
alter table public.audit_log enable row level security;

create policy accounts_read on public.accounts for select to authenticated
    using (app.has_role('accountant'));
create policy expense_categories_read on public.expense_categories for select to authenticated
    using (app.has_role('accountant'));
create policy cash_transactions_read on public.cash_transactions for select to authenticated
    using (app.has_role('accountant'));
create policy supplier_bills_read on public.supplier_bills for select to authenticated
    using (app.has_role('accountant'));
create policy daily_closings_read on public.daily_closings for select to authenticated
    using (app.has_role('accountant'));
create policy audit_log_read on public.audit_log for select to authenticated
    using (app.has_role('accountant'));

-- Accountants also read what the books refer to.
drop policy order_payments_read on public.order_payments;
create policy order_payments_read on public.order_payments for select to authenticated
    using (app.has_role('sales', 'accountant'));
drop policy payroll_runs_read on public.payroll_runs;
create policy payroll_runs_read on public.payroll_runs for select to authenticated
    using (app.has_role('payroll', 'accountant'));

-- Functions: signed-in members only; the helpers are internal.
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;
revoke all on function app.post_txn, app.account_balance, app.default_account, app.audit
    from public, anon, authenticated;

revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
