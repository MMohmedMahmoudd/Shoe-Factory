import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { FactorySettingsRow, ProductionLineRow } from '../types/settings.types';

export const fetchSettings = () =>
    unwrap<FactorySettingsRow>(supabase().from('factory_settings').select('*').single());

export const updateSettings = (row: FactorySettingsRow) =>
    unwrap<null>(supabase().from('factory_settings').update(row).eq('id', true));

export const fetchLines = () =>
    unwrap<ProductionLineRow[]>(supabase().from('production_lines').select('*').order('code'));

export const upsertLine = (row: Omit<ProductionLineRow, 'id'>, id?: string) => {
    const table = supabase().from('production_lines');
    return unwrap<null>(id ? table.update(row).eq('id', id) : table.insert(row));
};

export const deleteLine = (id: string) =>
    unwrap<null>(supabase().from('production_lines').delete().eq('id', id));
