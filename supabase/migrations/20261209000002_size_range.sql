-- Widen the EU size range from 35–48 to 16–48 (baby, girls, women and men).

do $$
declare t text;
begin
    foreach t in array array[
        'size_template_items', 'size_plan_cells', 'finished_stock', 'order_line_sizes',
        'batch_sizes'
    ] loop
        execute format('alter table public.%I drop constraint %I', t, t || '_size_check');
        execute format(
            'alter table public.%I add constraint %I check (size between 16 and 48)',
            t, t || '_size_check');
    end loop;
end $$;

-- Standard carton templates for every size group. Safe on a database that already has the demo
-- templates: they are matched by English name and their sizes are replaced.
do $$
declare
    d record;
    v_id uuid;
begin
    for d in select * from (values
    ('Baby 18-23 carton', 'كرتونة بيبى 18-23', '{"18":1,"19":2,"20":3,"21":3,"22":2,"23":1}'),
    ('Baby 21-26 carton', 'كرتونة بيبى 21-26', '{"21":1,"22":2,"23":3,"24":3,"25":2,"26":1}'),
    ('Girls 27-31 carton', 'كرتونة بناتى 27-31', '{"27":2,"28":2,"29":3,"30":3,"31":2}'),
    ('Girls 32-36 carton', 'كرتونة بناتى 32-36', '{"32":2,"33":2,"34":3,"35":3,"36":2}'),
    ('Women''s 12-pair carton', 'كرتونة حريمى 12 زوج', '{"37":1,"38":2,"39":3,"40":3,"41":2,"42":1}'),
    ('Men''s 12-pair carton', 'كرتونة رجالى 12 زوج', '{"40":1,"41":2,"42":3,"43":3,"44":2,"45":1}'),
    ('Men''s 43-48 carton', 'كرتونة رجالى 43-48', '{"43":3,"44":3,"45":2,"46":2,"47":1,"48":1}'),
    ('Athletic 18-pair run', 'سلسلة رياضية 18 زوج',
        '{"38":1,"39":2,"40":3,"41":3,"42":3,"43":3,"44":2,"45":1}')
    ) as v (name_en, name_ar, sizes) loop
        select id into v_id from public.size_templates where name_en = d.name_en limit 1;
        if v_id is null then
            insert into public.size_templates (name_en, name_ar)
            values (d.name_en, d.name_ar) returning id into v_id;
        end if;

        delete from public.size_template_items where template_id = v_id;
        insert into public.size_template_items (template_id, size, ratio)
        select v_id, i.key::smallint, i.value::smallint
          from jsonb_each_text(d.sizes::jsonb) as i;
    end loop;
end $$;
