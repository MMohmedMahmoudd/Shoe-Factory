import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { ColorwayRow, ModelRow } from '../types/model.types';

export const fetchModels = () =>
    unwrap<ModelRow[]>(
        supabase()
            .from('shoe_models')
            .select(
                '*, colorways(*), bom_items(id, material_id, component, qty_per_pair, materials(code, name_en, name_ar, unit, last_price))',
            )
            .order('sku'),
    );

export const upsertModel = (
    row: Omit<ModelRow, 'id' | 'colorways' | 'bom_items'>,
    id?: string,
) => {
    const table = supabase().from('shoe_models');
    return unwrap<{ id: string }>(
        (id ? table.update(row).eq('id', id) : table.insert(row)).select('id').single(),
    );
};

export const deleteModel = (id: string) =>
    unwrap<null>(supabase().from('shoe_models').delete().eq('id', id));

export const insertBomItem = (row: {
    model_id: string;
    material_id: string;
    component: string;
    qty_per_pair: number;
}) => unwrap<null>(supabase().from('bom_items').insert(row));

export const updateBomQuantity = (id: string, qtyPerPair: number) =>
    unwrap<null>(supabase().from('bom_items').update({ qty_per_pair: qtyPerPair }).eq('id', id));

export const deleteBomItem = (id: string) =>
    unwrap<null>(supabase().from('bom_items').delete().eq('id', id));

export const upsertColorway = (row: Omit<ColorwayRow, 'id'>, id?: string) => {
    const table = supabase().from('colorways');
    return unwrap<null>(id ? table.update(row).eq('id', id) : table.insert(row));
};

export const deleteColorway = (id: string) =>
    unwrap<null>(supabase().from('colorways').delete().eq('id', id));
