-- Row level security. Nothing is reachable without an approved account.
-- Tables with no write policy can only be changed by the functions of the previous migration.

revoke all on all tables in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;

revoke all on schema app from public, anon;
grant usage on schema app to authenticated;

do $$
declare t text;
begin
    foreach t in array array[
        'profiles', 'factory_settings', 'production_lines', 'suppliers', 'materials',
        'shoe_models', 'bom_items', 'colorways', 'size_templates', 'size_template_items',
        'size_plan_cells', 'finished_stock', 'customers', 'sales_orders', 'order_lines',
        'order_line_sizes', 'order_payments', 'production_batches', 'batch_sizes',
        'batch_stage_events', 'stock_movements', 'qc_inspections', 'qc_defects',
        'employees', 'payroll_runs', 'production_logs'
    ] loop
        execute format('alter table public.%I enable row level security', t);
    end loop;

    -- Readable by every approved member.
    foreach t in array array[
        'factory_settings', 'production_lines', 'suppliers', 'materials', 'shoe_models',
        'bom_items', 'colorways', 'size_templates', 'size_template_items', 'size_plan_cells',
        'finished_stock', 'customers', 'sales_orders', 'order_lines', 'order_line_sizes',
        'production_batches', 'batch_sizes', 'batch_stage_events', 'stock_movements',
        'qc_inspections', 'qc_defects'
    ] loop
        execute format(
            'create policy %I on public.%I for select to authenticated using (app.is_member())',
            t || '_read', t);
    end loop;
end $$;

-- Money and personal data: only the roles that handle them.
create policy order_payments_read on public.order_payments for select to authenticated
    using (app.has_role('sales'));
create policy employees_read on public.employees for select to authenticated
    using (app.has_role('payroll'));
create policy payroll_runs_read on public.payroll_runs for select to authenticated
    using (app.has_role('payroll'));
create policy production_logs_read on public.production_logs for select to authenticated
    using (app.has_role('payroll'));

-- A user sees their own profile (even while waiting for approval); admins see all.
create policy profiles_read on public.profiles for select to authenticated
    using (id = auth.uid() or app.current_role() = 'admin');
create policy profiles_admin_update on public.profiles for update to authenticated
    using (app.current_role() = 'admin') with check (app.current_role() = 'admin');
revoke insert, update, delete on public.profiles from authenticated;
grant update (full_name, role, is_active) on public.profiles to authenticated;

create policy factory_settings_write on public.factory_settings for update to authenticated
    using (app.has_role()) with check (app.has_role());
create policy production_lines_write on public.production_lines for all to authenticated
    using (app.has_role('production')) with check (app.has_role('production'));
create policy suppliers_write on public.suppliers for all to authenticated
    using (app.has_role('warehouse')) with check (app.has_role('warehouse'));
create policy materials_write on public.materials for all to authenticated
    using (app.has_role('warehouse')) with check (app.has_role('warehouse'));
create policy shoe_models_write on public.shoe_models for all to authenticated
    using (app.has_role('production')) with check (app.has_role('production'));
create policy bom_items_write on public.bom_items for all to authenticated
    using (app.has_role('production')) with check (app.has_role('production'));
create policy colorways_write on public.colorways for all to authenticated
    using (app.has_role('production', 'warehouse'))
    with check (app.has_role('production', 'warehouse'));
create policy size_templates_write on public.size_templates for all to authenticated
    using (app.has_role('production')) with check (app.has_role('production'));
create policy size_template_items_write on public.size_template_items for all to authenticated
    using (app.has_role('production')) with check (app.has_role('production'));
create policy size_plan_cells_write on public.size_plan_cells for all to authenticated
    using (app.has_role('production')) with check (app.has_role('production'));
create policy customers_write on public.customers for all to authenticated
    using (app.has_role('sales')) with check (app.has_role('sales'));
create policy employees_write on public.employees for all to authenticated
    using (app.has_role('payroll')) with check (app.has_role('payroll'));

-- A material's stock balance only moves through receive/adjust/batch functions.
revoke insert, update on public.materials from authenticated;
grant insert (code, name_en, name_ar, variant, category, unit, supplier_id,
              reorder_level, last_price, is_active)
    on public.materials to authenticated;
grant update (code, name_en, name_ar, variant, category, unit, supplier_id,
              reorder_level, last_price, is_active)
    on public.materials to authenticated;
