import type { ProfileRow } from '@/features/auth';
import { supabase, unwrap } from '@/shared/lib/supabase/client';

export const fetchProfiles = () =>
    unwrap<ProfileRow[]>(supabase().from('profiles').select('*').order('created_at'));

export const updateProfile = (
    id: string,
    row: Pick<ProfileRow, 'full_name' | 'role' | 'is_active'>,
) => unwrap<null>(supabase().from('profiles').update(row).eq('id', id));
