import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { AuditFilters, AuditRow } from '../types/audit.types';

export const AUDIT_PAGE = 300;

export const fetchAuditPage = (filters: AuditFilters, before: number | null) => {
    let query = supabase()
        .from('audit_log')
        .select('id, table_name, record_id, action, actor, old_data, new_data, created_at')
        .order('id', { ascending: false })
        .limit(AUDIT_PAGE);
    if (before !== null) query = query.lt('id', before);
    if (filters.table !== 'all') query = query.eq('table_name', filters.table);
    if (filters.action !== 'all') query = query.eq('action', filters.action);
    if (filters.from) query = query.gte('created_at', `${filters.from}T00:00:00`);
    if (filters.to) query = query.lt('created_at', `${filters.to}T23:59:59.999`);
    return unwrap<AuditRow[]>(query);
};

export const fetchActors = () =>
    unwrap<{ id: string; full_name: string }[]>(
        supabase().from('profiles').select('id, full_name'),
    );
