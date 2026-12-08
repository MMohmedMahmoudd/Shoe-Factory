import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { ProfileRow } from '../types/auth.types';

export const signInRequest = (email: string, password: string) =>
    supabase().auth.signInWithPassword({ email, password });

export const signUpRequest = (email: string, password: string, fullName: string) =>
    supabase().auth.signUp({ email, password, options: { data: { full_name: fullName } } });

export const signOutRequest = () => supabase().auth.signOut();

export async function fetchOwnProfile(): Promise<ProfileRow | null> {
    const { data } = await supabase().auth.getUser();
    if (!data.user) return null;
    return unwrap(supabase().from('profiles').select('*').eq('id', data.user.id).maybeSingle());
}
