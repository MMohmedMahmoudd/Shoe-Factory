-- SoleFlow ERP — core schema.
-- Conventions: money in EGP (numeric), quantities never negative, stock balances are only
-- changed by the functions in 20261208000002_functions.sql so every change leaves a trace.

create schema if not exists app;

-- ---------------------------------------------------------------------------
-- Types
-- ---------------------------------------------------------------------------
create type public.user_role as enum
    ('admin', 'manager', 'production', 'quality', 'warehouse', 'sales', 'payroll', 'viewer');
create type public.model_category as enum ('sneaker', 'boot', 'casual', 'formal', 'sandal');
create type public.material_category as enum
    ('leather_synthetics', 'soles_heels', 'adhesives_chemicals', 'accessories_packaging');
create type public.material_unit as enum ('sqft', 'pair', 'piece', 'kg', 'meter', 'set', 'liter');
create type public.bom_component as enum
    ('upper', 'lining', 'insole', 'midsole', 'outsole', 'laces', 'adhesive', 'hardware', 'packaging');
create type public.movement_type as enum ('receipt', 'issue', 'return', 'adjustment');
create type public.production_stage as enum
    ('cutting', 'stitching', 'lasting', 'sole_attaching', 'finishing');
create type public.batch_status as enum ('active', 'completed', 'cancelled');
create type public.batch_priority as enum ('normal', 'urgent');
create type public.defect_type as enum
    ('stitching_error', 'glue_stain', 'sole_separation', 'leather_scratch', 'size_mismatch', 'other');
create type public.qc_action as enum ('none', 'rework', 'scrap');
create type public.qc_status as enum ('passed', 'hold', 'rejected');
create type public.order_status as enum
    ('pending', 'production', 'ready', 'dispatched', 'cancelled');
create type public.payment_terms as enum ('cash', 'net_15', 'net_30', 'net_60');
create type public.payment_method as enum ('cash', 'bank_transfer', 'cheque', 'instapay');
create type public.department as enum
    ('cutting', 'stitching', 'lasting', 'sole_attaching', 'finishing', 'quality', 'warehouse');

-- ---------------------------------------------------------------------------
-- Users and factory settings
-- ---------------------------------------------------------------------------
create table public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    email text not null,
    full_name text not null default '',
    role public.user_role not null default 'viewer',
    is_active boolean not null default false,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.factory_settings (
    id boolean primary key default true check (id), -- single row
    factory_name_en text not null default 'SoleFlow Manufacturing',
    factory_name_ar text not null default 'سول فلو للصناعة',
    plant_name text not null default 'Plant 01',
    address text not null default '',
    phone text not null default '',
    email text not null default '',
    tax_number text not null default '',
    carton_size smallint not null default 12 check (carton_size between 1 and 100),
    daily_target_pairs integer not null default 700 check (daily_target_pairs >= 0),
    vat_rate numeric(5, 2) not null default 14 check (vat_rate between 0 and 100),
    qc_target_pass_rate numeric(5, 2) not null default 95.5
        check (qc_target_pass_rate between 0 and 100),
    -- Defect percentage of an inspected lot above which it is held / rejected.
    qc_hold_percent numeric(5, 2) not null default 2 check (qc_hold_percent between 0 and 100),
    qc_reject_percent numeric(5, 2) not null default 5 check (qc_reject_percent between 0 and 100),
    stage_delay_days numeric(4, 1) not null default 2 check (stage_delay_days > 0),
    updated_at timestamptz not null default now(),
    check (qc_reject_percent >= qc_hold_percent)
);

create table public.production_lines (
    id uuid primary key default gen_random_uuid(),
    code text not null unique check (length(trim(code)) > 0),
    name text not null check (length(trim(name)) > 0),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Suppliers and raw materials
-- ---------------------------------------------------------------------------
create table public.suppliers (
    id uuid primary key default gen_random_uuid(),
    name text not null unique check (length(trim(name)) > 0),
    contact_name text not null default '',
    phone text not null default '',
    email text not null default '',
    address text not null default '',
    tax_number text not null default '',
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.materials (
    id uuid primary key default gen_random_uuid(),
    code text not null unique check (length(trim(code)) > 0),
    name_en text not null check (length(trim(name_en)) > 0),
    name_ar text not null check (length(trim(name_ar)) > 0),
    variant text not null default '',
    category public.material_category not null,
    unit public.material_unit not null,
    supplier_id uuid references public.suppliers (id) on delete restrict,
    stock_qty numeric(14, 3) not null default 0 check (stock_qty >= 0),
    reorder_level numeric(14, 3) not null default 0 check (reorder_level >= 0),
    last_price numeric(14, 4) not null default 0 check (last_price >= 0),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create index materials_supplier_idx on public.materials (supplier_id);

-- ---------------------------------------------------------------------------
-- Shoe models, bill of materials, colorways and size runs
-- ---------------------------------------------------------------------------
create table public.shoe_models (
    id uuid primary key default gen_random_uuid(),
    sku text not null unique check (length(trim(sku)) > 0),
    name_en text not null check (length(trim(name_en)) > 0),
    name_ar text not null check (length(trim(name_ar)) > 0),
    category public.model_category not null,
    image_url text not null default '',
    wholesale_price numeric(14, 2) not null default 0 check (wholesale_price >= 0),
    bom_revision text not null default '1.0',
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.bom_items (
    id uuid primary key default gen_random_uuid(),
    model_id uuid not null references public.shoe_models (id) on delete cascade,
    material_id uuid not null references public.materials (id) on delete restrict,
    component public.bom_component not null,
    qty_per_pair numeric(12, 4) not null check (qty_per_pair > 0), -- in the material's unit
    created_at timestamptz not null default now(),
    unique (model_id, material_id, component)
);
create index bom_items_material_idx on public.bom_items (material_id);

create table public.colorways (
    id uuid primary key default gen_random_uuid(),
    model_id uuid not null references public.shoe_models (id) on delete restrict,
    name_en text not null check (length(trim(name_en)) > 0),
    name_ar text not null check (length(trim(name_ar)) > 0),
    swatch_hex text not null default '#0f172a' check (swatch_hex ~ '^#[0-9A-Fa-f]{6}$'),
    rack_location text not null default '',
    ean13 text unique check (ean13 ~ '^[0-9]{13}$'),
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (model_id, name_en)
);

create table public.size_templates (
    id uuid primary key default gen_random_uuid(),
    name_en text not null check (length(trim(name_en)) > 0),
    name_ar text not null check (length(trim(name_ar)) > 0),
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.size_template_items (
    template_id uuid not null references public.size_templates (id) on delete cascade,
    size smallint not null check (size between 35 and 48),
    ratio smallint not null check (ratio > 0),
    primary key (template_id, size)
);

-- Planning grid (colorway × EU size) used to launch production batches.
create table public.size_plan_cells (
    colorway_id uuid not null references public.colorways (id) on delete cascade,
    size smallint not null check (size between 35 and 48),
    pairs integer not null check (pairs >= 0),
    primary key (colorway_id, size)
);

-- Finished goods balance per colorway and size.
create table public.finished_stock (
    colorway_id uuid not null references public.colorways (id) on delete restrict,
    size smallint not null check (size between 35 and 48),
    pairs integer not null default 0 check (pairs >= 0),
    updated_at timestamptz not null default now(),
    primary key (colorway_id, size)
);

-- ---------------------------------------------------------------------------
-- Customers and wholesale orders
-- ---------------------------------------------------------------------------
create sequence public.customer_code_seq;
create sequence public.order_code_seq;

create table public.customers (
    id uuid primary key default gen_random_uuid(),
    code text not null unique
        default 'CUS-' || lpad(nextval('public.customer_code_seq')::text, 4, '0'),
    name text not null check (length(trim(name)) > 0),
    city text not null default '',
    address text not null default '',
    contact_name text not null default '',
    phone text not null default '',
    email text not null default '',
    tax_number text not null default '',
    payment_terms public.payment_terms not null default 'cash',
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.sales_orders (
    id uuid primary key default gen_random_uuid(),
    code text not null unique
        default 'ORD-' || lpad(nextval('public.order_code_seq')::text, 5, '0'),
    customer_id uuid not null references public.customers (id) on delete restrict,
    status public.order_status not null default 'pending',
    delivery_date date not null,
    vat_rate numeric(5, 2) not null default 14 check (vat_rate between 0 and 100),
    notes text not null default '',
    dispatched_at timestamptz,
    created_by uuid references public.profiles (id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create index sales_orders_customer_idx on public.sales_orders (customer_id);
create index sales_orders_status_idx on public.sales_orders (status);

create table public.order_lines (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.sales_orders (id) on delete cascade,
    colorway_id uuid not null references public.colorways (id) on delete restrict,
    unit_price numeric(14, 2) not null check (unit_price >= 0),
    unique (order_id, colorway_id)
);

create table public.order_line_sizes (
    line_id uuid not null references public.order_lines (id) on delete cascade,
    size smallint not null check (size between 35 and 48),
    pairs integer not null check (pairs > 0),
    primary key (line_id, size)
);

create table public.order_payments (
    id uuid primary key default gen_random_uuid(),
    order_id uuid not null references public.sales_orders (id) on delete restrict,
    amount numeric(14, 2) not null check (amount > 0),
    method public.payment_method not null,
    reference text not null default '',
    paid_on date not null default current_date,
    created_by uuid references public.profiles (id) on delete set null,
    created_at timestamptz not null default now()
);
create index order_payments_order_idx on public.order_payments (order_id);

-- ---------------------------------------------------------------------------
-- Production and quality
-- ---------------------------------------------------------------------------
create sequence public.batch_code_seq;

create table public.production_batches (
    id uuid primary key default gen_random_uuid(),
    code text not null unique
        default 'B-' || lpad(nextval('public.batch_code_seq')::text, 5, '0'),
    colorway_id uuid not null references public.colorways (id) on delete restrict,
    line_id uuid not null references public.production_lines (id) on delete restrict,
    lead_name text not null default '',
    priority public.batch_priority not null default 'normal',
    stage public.production_stage not null default 'cutting',
    status public.batch_status not null default 'active',
    total_pairs integer not null check (total_pairs > 0),
    due_date date not null,
    stage_entered_at timestamptz not null default now(),
    completed_at timestamptz,
    created_by uuid references public.profiles (id) on delete set null,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);
create index production_batches_status_idx on public.production_batches (status, stage);

create table public.batch_sizes (
    batch_id uuid not null references public.production_batches (id) on delete cascade,
    size smallint not null check (size between 35 and 48),
    pairs integer not null check (pairs > 0),
    primary key (batch_id, size)
);

-- One row each time a batch finishes a stage: the source of the daily output chart.
create table public.batch_stage_events (
    id bigint generated always as identity primary key,
    batch_id uuid not null references public.production_batches (id) on delete cascade,
    stage public.production_stage not null,
    pairs integer not null check (pairs >= 0),
    completed_at timestamptz not null default now(),
    completed_by uuid references public.profiles (id) on delete set null
);
create index batch_stage_events_time_idx on public.batch_stage_events (completed_at);

create table public.stock_movements (
    id uuid primary key default gen_random_uuid(),
    material_id uuid not null references public.materials (id) on delete restrict,
    type public.movement_type not null,
    quantity numeric(14, 3) not null check (quantity <> 0), -- signed: + in, - out
    unit_price numeric(14, 4) check (unit_price >= 0),
    reference text not null default '', -- purchase order number, batch code, ...
    note text not null default '',
    batch_id uuid references public.production_batches (id) on delete set null,
    created_by uuid references public.profiles (id) on delete set null,
    created_at timestamptz not null default now()
);
create index stock_movements_material_idx on public.stock_movements (material_id, created_at desc);

create table public.qc_inspections (
    id uuid primary key default gen_random_uuid(),
    batch_id uuid not null references public.production_batches (id) on delete restrict,
    stage public.production_stage not null,
    inspector_name text not null check (length(trim(inspector_name)) > 0),
    inspected_pairs integer not null check (inspected_pairs > 0),
    defective_pairs integer not null default 0 check (defective_pairs >= 0),
    action public.qc_action not null default 'none',
    status public.qc_status not null,
    note text not null default '',
    created_by uuid references public.profiles (id) on delete set null,
    created_at timestamptz not null default now(),
    check (defective_pairs <= inspected_pairs)
);
create index qc_inspections_batch_idx on public.qc_inspections (batch_id);
create index qc_inspections_time_idx on public.qc_inspections (created_at desc);

create table public.qc_defects (
    inspection_id uuid not null references public.qc_inspections (id) on delete cascade,
    type public.defect_type not null,
    count integer not null check (count > 0),
    primary key (inspection_id, type)
);

-- ---------------------------------------------------------------------------
-- Workforce and piece-rate payroll
-- ---------------------------------------------------------------------------
create sequence public.employee_code_seq;

create table public.employees (
    id uuid primary key default gen_random_uuid(),
    code text not null unique
        default 'EMP-' || lpad(nextval('public.employee_code_seq')::text, 4, '0'),
    full_name text not null check (length(trim(full_name)) > 0),
    department public.department not null,
    rate_per_pair numeric(10, 2) not null default 0 check (rate_per_pair >= 0),
    phone text not null default '',
    national_id text not null default '',
    hired_on date,
    is_active boolean not null default true,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
);

create table public.payroll_runs (
    id uuid primary key default gen_random_uuid(),
    period_start date not null,
    period_end date not null,
    total_pairs integer not null,
    total_deductions numeric(14, 2) not null,
    total_net numeric(14, 2) not null,
    created_by uuid references public.profiles (id) on delete set null,
    created_at timestamptz not null default now(),
    check (period_end >= period_start)
);

create table public.production_logs (
    id uuid primary key default gen_random_uuid(),
    employee_id uuid not null references public.employees (id) on delete restrict,
    work_date date not null,
    pairs integer not null default 0 check (pairs >= 0),
    -- Copied from the employee on the day, so later rate changes do not rewrite history.
    rate_per_pair numeric(10, 2) not null check (rate_per_pair >= 0),
    deduction numeric(12, 2) not null default 0 check (deduction >= 0),
    note text not null default '',
    payroll_run_id uuid references public.payroll_runs (id) on delete restrict,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (employee_id, work_date)
);
create index production_logs_date_idx on public.production_logs (work_date);

-- ---------------------------------------------------------------------------
-- updated_at
-- ---------------------------------------------------------------------------
create function app.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
    new.updated_at := now();
    return new;
end $$;

do $$
declare t text;
begin
    foreach t in array array[
        'profiles', 'factory_settings', 'production_lines', 'suppliers', 'materials',
        'shoe_models', 'colorways', 'size_templates', 'finished_stock', 'customers',
        'sales_orders', 'production_batches', 'employees', 'production_logs'
    ] loop
        execute format(
            'create trigger %I_touch before update on public.%I
             for each row execute function app.touch_updated_at()', t, t);
    end loop;
end $$;

insert into public.factory_settings default values;
