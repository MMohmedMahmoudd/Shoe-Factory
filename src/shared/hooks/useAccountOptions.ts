'use client';

import { useQuery } from '@tanstack/react-query';
import { useCan } from '@/features/auth';
import { supabase, unwrap } from '@/shared/lib/supabase/client';

export type AccountOption = { id: string; name: string; kind: 'cash' | 'bank' };

/**
 * Active accounts for pickers on other screens. Only people who can read the books fetch them;
 * for everyone else the list is empty and the database picks a default account.
 */
export function useAccountOptions() {
    const allowed = useCan('accountant');
    const query = useQuery({
        queryKey: ['accounts', 'options'],
        enabled: allowed,
        queryFn: () =>
            unwrap<AccountOption[]>(
                supabase()
                    .from('accounts')
                    .select('id, name, kind')
                    .eq('is_active', true)
                    .order('created_at'),
            ),
    });
    return { allowed, accounts: allowed ? (query.data ?? []) : [] };
}
