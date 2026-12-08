import { createBrowserClient } from '@supabase/ssr';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './env';

let client: SupabaseClient | undefined;

export function supabase(): SupabaseClient {
    client ??= createBrowserClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return client;
}

/** Returns the data of a query or function call, throwing the database error if there is one. */
export async function unwrap<T>(
    request: PromiseLike<{ data: unknown; error: unknown }>,
): Promise<T> {
    const { data, error } = await request;
    if (error) throw error;
    return data as T;
}
