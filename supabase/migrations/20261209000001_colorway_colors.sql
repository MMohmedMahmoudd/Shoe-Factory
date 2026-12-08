-- A colorway can combine several business colors (names from src/shared/constants/colors.ts).
-- swatch_hex stays as the single dot shown in lists.

alter table public.colorways add column colors text[] not null default '{}';

-- Demo colorways from seed.sql, when they were loaded before this migration.
update public.colorways set colors = case name_en
        when 'Triple White' then array['White']
        when 'Core Black' then array['Black']
        when 'Chestnut Tan' then array['Brown']
        when 'Navy / Gum' then array['Navy']
        when 'Olive / Gum' then array['Olive']
    end
 where name_en in ('Triple White', 'Core Black', 'Chestnut Tan', 'Navy / Gum', 'Olive / Gum');
