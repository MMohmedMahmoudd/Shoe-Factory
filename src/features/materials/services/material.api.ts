import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { MaterialRow, MovementRow, SupplierRow } from '../types/material.types';

export const fetchMaterials = () =>
    unwrap<MaterialRow[]>(supabase().from('materials').select('*, suppliers(name)').order('code'));

export const upsertMaterial = (
    row: Omit<MaterialRow, 'id' | 'suppliers' | 'stock_qty'>,
    id?: string,
) => {
    const table = supabase().from('materials');
    return unwrap<null>(id ? table.update(row).eq('id', id) : table.insert(row));
};

export const deleteMaterial = (id: string) =>
    unwrap<null>(supabase().from('materials').delete().eq('id', id));

export const fetchMovements = (materialId: string) =>
    unwrap<MovementRow[]>(
        supabase()
            .from('stock_movements')
            .select('*')
            .eq('material_id', materialId)
            .order('created_at', { ascending: false })
            .limit(50),
    );

export const receiveMaterialRpc = (args: {
    p_material_id: string;
    p_quantity: number;
    p_unit_price: number;
    p_reference: string;
    p_note: string;
    p_pay_account?: string;
    p_on_credit?: boolean;
}) => unwrap<null>(supabase().rpc('receive_material', args));

export const adjustMaterialRpc = (args: {
    p_material_id: string;
    p_type: string;
    p_quantity: number;
    p_reference: string;
    p_note: string;
}) => unwrap<null>(supabase().rpc('adjust_material', args));

export const fetchSuppliers = () =>
    unwrap<SupplierRow[]>(supabase().from('suppliers').select('*').order('name'));

export const upsertSupplier = (row: Omit<SupplierRow, 'id'>, id?: string) => {
    const table = supabase().from('suppliers');
    return unwrap<null>(id ? table.update(row).eq('id', id) : table.insert(row));
};

export const deleteSupplier = (id: string) =>
    unwrap<null>(supabase().from('suppliers').delete().eq('id', id));
