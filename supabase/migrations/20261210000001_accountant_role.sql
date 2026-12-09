-- New role for the person who keeps the books. Kept alone: a new enum value cannot be used
-- in the same transaction that adds it.
alter type public.user_role add value if not exists 'accountant';
