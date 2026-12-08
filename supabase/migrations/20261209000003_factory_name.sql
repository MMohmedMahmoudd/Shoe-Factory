-- The factory's name on the dashboard and invoices. A name already changed in Settings is kept.

alter table public.factory_settings
    alter column factory_name_en set default 'Abdelrahman Factory',
    alter column factory_name_ar set default 'مصنع عبد الرحمن';

update public.factory_settings set factory_name_en = default
 where factory_name_en = 'SoleFlow Manufacturing';
update public.factory_settings set factory_name_ar = default
 where factory_name_ar = 'سول فلو للصناعة';
