import * as api from './audit.api';
import type { AuditRow } from '../types/audit.types';

const NOISE = new Set(['updated_at', 'created_at']);

export type Change = { key: string; before: unknown; after: unknown };

/** Fields that differ (all fields for an insert or delete), without timestamp noise. */
export function changesOf(row: AuditRow): Change[] {
    const before = row.old_data ?? {};
    const after = row.new_data ?? {};
    const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])];
    return keys
        .filter((key) => !NOISE.has(key))
        .filter((key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]))
        .map((key) => ({ key, before: before[key], after: after[key] }));
}

export const getActors = async () =>
    new Map((await api.fetchActors()).map((actor) => [actor.id, actor.full_name]));
