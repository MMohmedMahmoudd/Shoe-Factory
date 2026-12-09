-- Per-user appearance: the chosen theme and the user's own custom theme travel with the account.
alter table public.profiles
    add column if not exists theme text,
    add column if not exists custom_theme jsonb;

-- Users cannot update their own profile row directly (role/is_active are protected),
-- so the theme is saved through this function, which only ever touches the caller's row.
create or replace function public.save_my_theme(p_theme text, p_custom jsonb)
returns void
language plpgsql security definer set search_path = '' as $$
begin
    if auth.uid() is null then raise exception 'not_authenticated'; end if;
    if p_theme is not null
       and p_theme not in ('light', 'dark', 'gray', 'graphite', 'slate', 'forest', 'custom', 'system') then
        raise exception 'invalid_theme';
    end if;
    if p_custom is not null and pg_column_size(p_custom) > 2048 then
        raise exception 'invalid_theme';
    end if;
    update public.profiles set theme = p_theme, custom_theme = p_custom where id = auth.uid();
end $$;

revoke execute on function public.save_my_theme(text, jsonb) from public, anon;
grant execute on function public.save_my_theme(text, jsonb) to authenticated;
