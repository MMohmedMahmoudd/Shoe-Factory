-- Fix: shoe_models has "sku", not "code" (42703 on report_model_costs).
create or replace function public.report_model_costs()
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
    select m.id, m.sku, m.name_ar,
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
     order by m.sku;
end $$;
