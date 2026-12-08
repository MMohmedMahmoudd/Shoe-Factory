-- "One size" models: footwear sold without an EU number. Their quantities use size 0.

alter table public.shoe_models add column one_size boolean not null default false;

do $$
declare t text;
begin
    foreach t in array array[
        'size_plan_cells', 'finished_stock', 'order_line_sizes', 'batch_sizes'
    ] loop
        execute format('alter table public.%I drop constraint %I', t, t || '_size_check');
        execute format(
            'alter table public.%I add constraint %I check (size = 0 or size between 16 and 48)',
            t, t || '_size_check');
    end loop;
end $$;

-- Size 0 belongs to one-size models only, and those take no other size.
create function app.check_size_kind() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
    v_row jsonb := to_jsonb(new);
    v_colorway uuid;
    v_one_size boolean;
begin
    if tg_table_name = 'order_line_sizes' then
        select colorway_id into v_colorway from public.order_lines
         where id = (v_row ->> 'line_id')::uuid;
    elsif tg_table_name = 'batch_sizes' then
        select colorway_id into v_colorway from public.production_batches
         where id = (v_row ->> 'batch_id')::uuid;
    else
        v_colorway := (v_row ->> 'colorway_id')::uuid;
    end if;

    select m.one_size into v_one_size
      from public.colorways c join public.shoe_models m on m.id = c.model_id
     where c.id = v_colorway;

    if v_one_size is not null and v_one_size <> (new.size = 0) then
        raise exception 'wrong_size_kind';
    end if;
    return new;
end $$;

do $$
declare t text;
begin
    foreach t in array array[
        'size_plan_cells', 'finished_stock', 'order_line_sizes', 'batch_sizes'
    ] loop
        execute format(
            'create trigger %I_size_kind before insert or update on public.%I
             for each row execute function app.check_size_kind()', t, t);
    end loop;
end $$;

-- A model cannot change kind once it has stock, orders or batches.
create function app.protect_size_kind() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
    if exists (
        select 1 from public.colorways c
         where c.model_id = new.id
           and (exists (select 1 from public.finished_stock f
                         where f.colorway_id = c.id and f.pairs > 0)
                or exists (select 1 from public.order_lines l where l.colorway_id = c.id)
                or exists (select 1 from public.production_batches b where b.colorway_id = c.id))
    ) then
        raise exception 'size_kind_locked';
    end if;

    -- Draft plans and empty balances of the old kind are dropped.
    delete from public.size_plan_cells
     where colorway_id in (select id from public.colorways where model_id = new.id);
    delete from public.finished_stock
     where colorway_id in (select id from public.colorways where model_id = new.id);
    return new;
end $$;

create trigger shoe_models_size_kind before update on public.shoe_models
    for each row when (old.one_size is distinct from new.one_size)
    execute function app.protect_size_kind();
