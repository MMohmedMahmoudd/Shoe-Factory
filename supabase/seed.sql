-- Demo data (prices in EGP). Optional: run once on an empty database, after the migrations.
-- Dates are relative to today so the dashboard has something to show.

insert into public.production_lines (code, name) values
    ('A', 'Line A'), ('B', 'Line B'), ('C', 'Line C');

insert into public.suppliers (name, contact_name, phone, address) values
    ('Tuscany Tannery', 'Giulia Rossi', '+39 055 000 0000', 'Florence'),
    ('Vibram Industrial', 'Marco Bianchi', '+39 0331 000 000', 'Albizzate'),
    ('ChemBond Corp', 'Omar Hassan', '+20 2 0000 0000', 'Cairo'),
    ('Apex Trim Ltd.', 'Sara Adel', '+20 3 000 0000', 'Alexandria');

insert into public.materials
    (code, name_en, name_ar, variant, category, unit, supplier_id, stock_qty, reorder_level, last_price)
select m.code, m.name_en, m.name_ar, m.variant, m.category::public.material_category,
       m.unit::public.material_unit, s.id, m.stock, m.reorder, m.price
  from (values
    ('RM-LTH-104', 'Full-Grain Cowhide', 'جلد بقري طبيعي', 'Tan', 'leather_synthetics', 'sqft', 'Tuscany Tannery', 1400, 3000, 225),
    ('RM-LTH-202', 'Brushed Calf Suede', 'جلد شمواه عجالي', 'Dark Espresso', 'leather_synthetics', 'sqft', 'Tuscany Tannery', 9200, 2500, 270),
    ('RM-LTH-310', 'Nappa Trim Leather', 'جلد نابا', 'White', 'leather_synthetics', 'sqft', 'Tuscany Tannery', 4200, 1200, 225),
    ('RM-SOL-109', 'EVA Phylon Outsole', 'نعل EVA', 'Cloud White', 'soles_heels', 'pair', 'Vibram Industrial', 2450, 400, 340),
    ('RM-SOL-218', 'Vibram Lug Outsole', 'نعل مطاط خشن', 'Charcoal', 'soles_heels', 'pair', 'Vibram Industrial', 850, 900, 360),
    ('RM-SOL-305', 'Natural Gum Cup Outsole', 'نعل كاوتشوك طبيعي', 'Gum', 'soles_heels', 'pair', 'Vibram Industrial', 1300, 500, 295),
    ('RM-INS-010', 'Foam Comfort Insole', 'فرش داخلي طبي', 'Grey', 'soles_heels', 'pair', 'Apex Trim Ltd.', 5200, 1000, 105),
    ('RM-ADH-041', 'PU Cement Adhesive', 'غراء بولي يوريثان', 'Solvent-free', 'adhesives_chemicals', 'kg', 'ChemBond Corp', 120, 250, 1425),
    ('RM-ACC-020', 'Waxed Polyester Laces', 'رباط مشمع', 'Assorted', 'accessories_packaging', 'pair', 'Apex Trim Ltd.', 6000, 1500, 32),
    ('RM-PKG-501', 'Branded Shoebox + Tissue', 'علبة حذاء مطبوعة', 'Kraft', 'accessories_packaging', 'piece', 'Apex Trim Ltd.', 7200, 1800, 58)
  ) as m (code, name_en, name_ar, variant, category, unit, supplier, stock, reorder, price)
  join public.suppliers s on s.name = m.supplier;

insert into public.stock_movements (material_id, type, quantity, unit_price, reference, created_at)
select id, 'receipt', stock_qty, last_price, 'OPENING', now() - interval '10 days'
  from public.materials;

insert into public.shoe_models
    (sku, name_en, name_ar, category, image_url, wholesale_price, bom_revision)
values
    ('SF-RUN-204', 'Apex Knit Runner', 'حذاء الجري أبيكس', 'sneaker', '', 2700, '2.4'),
    ('SF-BOT-112', 'Summit Heritage Boot', 'بوت سميت التراثي', 'boot', '', 4100, '3.1'),
    ('SF-CAS-309', 'Metro Suede Loafer', 'لوفر مترو شمواه', 'casual', '', 2400, '1.8'),
    ('SF-TRL-401', 'Ridge Trail Hiker', 'حذاء الهايكنج ريدج', 'sneaker', '', 3300, '2.0');

insert into public.bom_items (model_id, material_id, component, qty_per_pair)
select sm.id, m.id, b.component::public.bom_component, b.qty
  from (values
    ('SF-RUN-204', 'RM-LTH-310', 'upper', 1.4), ('SF-RUN-204', 'RM-SOL-109', 'outsole', 1),
    ('SF-RUN-204', 'RM-INS-010', 'insole', 1), ('SF-RUN-204', 'RM-ACC-020', 'laces', 1),
    ('SF-RUN-204', 'RM-ADH-041', 'adhesive', 0.045), ('SF-RUN-204', 'RM-PKG-501', 'packaging', 1),
    ('SF-BOT-112', 'RM-LTH-104', 'upper', 2.8), ('SF-BOT-112', 'RM-SOL-218', 'outsole', 1),
    ('SF-BOT-112', 'RM-INS-010', 'insole', 1), ('SF-BOT-112', 'RM-ACC-020', 'laces', 1),
    ('SF-BOT-112', 'RM-ADH-041', 'adhesive', 0.06), ('SF-BOT-112', 'RM-PKG-501', 'packaging', 1),
    ('SF-CAS-309', 'RM-LTH-202', 'upper', 2.1), ('SF-CAS-309', 'RM-SOL-305', 'outsole', 1),
    ('SF-CAS-309', 'RM-INS-010', 'insole', 1), ('SF-CAS-309', 'RM-ADH-041', 'adhesive', 0.03),
    ('SF-CAS-309', 'RM-PKG-501', 'packaging', 1),
    ('SF-TRL-401', 'RM-LTH-202', 'upper', 2), ('SF-TRL-401', 'RM-SOL-218', 'outsole', 1),
    ('SF-TRL-401', 'RM-INS-010', 'insole', 1), ('SF-TRL-401', 'RM-ACC-020', 'laces', 1),
    ('SF-TRL-401', 'RM-ADH-041', 'adhesive', 0.05), ('SF-TRL-401', 'RM-PKG-501', 'packaging', 1)
  ) as b (sku, code, component, qty)
  join public.shoe_models sm on sm.sku = b.sku
  join public.materials m on m.code = b.code;

insert into public.colorways
    (model_id, name_en, name_ar, swatch_hex, rack_location, ean13, colors)
select sm.id, c.name_en, c.name_ar, c.hex, c.rack, c.ean, array[c.color]
  from (values
    ('SF-RUN-204', 'Triple White', 'أبيض كامل', '#ffffff', 'A-04', '6221425002040', 'White'),
    ('SF-RUN-204', 'Core Black', 'أسود', '#0f172a', 'A-05', '6221425002057', 'Black'),
    ('SF-BOT-112', 'Chestnut Tan', 'بني كستنائي', '#8b5a2b', 'B-11', '6221425001128', 'Brown'),
    ('SF-CAS-309', 'Navy / Gum', 'كحلي / صمغي', '#1e3a8a', 'C-02', '6221425003092', 'Navy'),
    ('SF-TRL-401', 'Olive / Gum', 'زيتي / صمغي', '#556b2f', 'D-08', '6221425004013', 'Olive')
  ) as c (sku, name_en, name_ar, hex, rack, ean, color)
  join public.shoe_models sm on sm.sku = c.sku;

insert into public.finished_stock (colorway_id, size, pairs)
select c.id, s.size, s.pairs
  from public.colorways c
  cross join (values (39, 96), (40, 144), (41, 216), (42, 280), (43, 240), (44, 168), (45, 96))
    as s (size, pairs);

insert into public.size_templates (name_en, name_ar) values
    ('Men''s 12-pair carton', 'كرتونة رجالي 12 زوج'),
    ('Women''s 12-pair carton', 'كرتونة حريمي 12 زوج'),
    ('Athletic 18-pair run', 'سلسلة رياضية 18 زوج');

insert into public.size_template_items (template_id, size, ratio)
select t.id, i.size, i.ratio
  from (values
    ('Men''s 12-pair carton', 40, 1), ('Men''s 12-pair carton', 41, 2),
    ('Men''s 12-pair carton', 42, 3), ('Men''s 12-pair carton', 43, 3),
    ('Men''s 12-pair carton', 44, 2), ('Men''s 12-pair carton', 45, 1),
    ('Women''s 12-pair carton', 36, 1), ('Women''s 12-pair carton', 37, 2),
    ('Women''s 12-pair carton', 38, 3), ('Women''s 12-pair carton', 39, 3),
    ('Women''s 12-pair carton', 40, 2), ('Women''s 12-pair carton', 41, 1),
    ('Athletic 18-pair run', 38, 1), ('Athletic 18-pair run', 39, 2),
    ('Athletic 18-pair run', 40, 3), ('Athletic 18-pair run', 41, 3),
    ('Athletic 18-pair run', 42, 3), ('Athletic 18-pair run', 43, 3),
    ('Athletic 18-pair run', 44, 2), ('Athletic 18-pair run', 45, 1)
  ) as i (template, size, ratio)
  join public.size_templates t on t.name_en = i.template;

insert into public.customers (name, city, contact_name, phone, payment_terms) values
    ('Nile Footwear Group', 'Cairo', 'Mona Samir', '+20 100 000 0001', 'net_30'),
    ('Delta Outdoor Retail', 'Mansoura', 'Karim Fathy', '+20 100 000 0002', 'net_15'),
    ('Alex Urban Stores', 'Alexandria', 'Nour Gamal', '+20 100 000 0003', 'cash');

-- Production batches in different stages (inserted directly: no material issue for demo data).
insert into public.production_batches
    (colorway_id, line_id, lead_name, priority, stage, total_pairs, due_date,
     stage_entered_at, created_at)
select c.id, l.id, b.lead, b.priority::public.batch_priority,
       b.stage::public.production_stage, 240, current_date + b.due,
       now() - make_interval(hours => b.hours), now() - interval '6 days'
  from (values
    (1, 'Triple White', 'A', 'Elena R.', 'urgent', 'cutting', 2, 20),
    (2, 'Olive / Gum', 'C', 'David C.', 'normal', 'cutting', 3, 26),
    (3, 'Chestnut Tan', 'B', 'Mateo S.', 'urgent', 'stitching', 1, 60),
    (4, 'Navy / Gum', 'C', 'Priya N.', 'normal', 'stitching', 3, 30),
    (5, 'Core Black', 'A', 'Elena R.', 'urgent', 'lasting', 0, 50),
    (6, 'Olive / Gum', 'C', 'David C.', 'normal', 'sole_attaching', 1, 20),
    (7, 'Navy / Gum', 'C', 'Priya N.', 'normal', 'finishing', 1, 10)
  ) as b (ord, colorway, line, lead, priority, stage, due, hours)
  join public.colorways c on c.name_en = b.colorway
  join public.production_lines l on l.code = b.line
 order by b.ord;

insert into public.batch_sizes (batch_id, size, pairs)
select b.id, s.size, s.pairs
  from public.production_batches b
  cross join (values (40, 20), (41, 40), (42, 60), (43, 60), (44, 40), (45, 20)) as s (size, pairs);

-- Stage completions over the last six days.
insert into public.batch_stage_events (batch_id, stage, pairs, completed_at)
select b.id, s.stage, 90 + ((d * 17 + s.n * 11) % 60), now() - make_interval(days => d)
  from (select id from public.production_batches order by code limit 1) b
  cross join generate_series(0, 5) as d
  cross join (values
    ('cutting'::public.production_stage, 1), ('stitching', 2), ('lasting', 3),
    ('sole_attaching', 4), ('finishing', 5)) as s (stage, n);

insert into public.qc_inspections
    (batch_id, stage, inspector_name, inspected_pairs, defective_pairs, action, status)
select id, 'finishing', 'Tariq Mensah', 240, 4, 'rework', 'passed'
  from public.production_batches where stage = 'finishing';

insert into public.qc_defects (inspection_id, type, count)
select id, 'glue_stain', 4 from public.qc_inspections;

-- Orders
insert into public.sales_orders (customer_id, status, delivery_date, vat_rate)
select c.id, o.status::public.order_status, current_date + o.due, 14
  from (values
    (1, 'Nile Footwear Group', 'production', 10),
    (2, 'Delta Outdoor Retail', 'pending', 14),
    (3, 'Alex Urban Stores', 'ready', 4)
  ) as o (ord, customer, status, due)
  join public.customers c on c.name = o.customer
 order by o.ord;

insert into public.order_lines (order_id, colorway_id, unit_price)
select o.id, c.id, m.wholesale_price
  from public.sales_orders o
  join public.customers cu on cu.id = o.customer_id
  join (values
    ('Nile Footwear Group', 'Triple White'), ('Nile Footwear Group', 'Navy / Gum'),
    ('Delta Outdoor Retail', 'Olive / Gum'), ('Alex Urban Stores', 'Core Black')
  ) as l (customer, colorway) on l.customer = cu.name
  join public.colorways c on c.name_en = l.colorway
  join public.shoe_models m on m.id = c.model_id;

insert into public.order_line_sizes (line_id, size, pairs)
select l.id, s.size, s.pairs
  from public.order_lines l
  cross join (values (40, 12), (41, 24), (42, 36), (43, 36), (44, 24), (45, 12)) as s (size, pairs);

insert into public.employees (full_name, department, rate_per_pair) values
    ('Ahmed Mostafa', 'cutting', 9.5), ('Hany Adel', 'stitching', 13),
    ('Mahmoud Salah', 'stitching', 13), ('Youssef Nabil', 'lasting', 14.5),
    ('Mina George', 'finishing', 8.5), ('Khaled Ibrahim', 'sole_attaching', 12);

insert into public.production_logs (employee_id, work_date, pairs, rate_per_pair, deduction)
select e.id, current_date - d,
       110 + ((e.rate_per_pair::integer * 13 + d * 7) % 80), e.rate_per_pair,
       case when d = 1 and e.department = 'stitching' then 50 else 0 end
  from public.employees e cross join generate_series(0, 5) as d;
