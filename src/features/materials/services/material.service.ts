import * as api from './material.api';
import type {
    Material,
    MaterialInput,
    StockMovement,
    Supplier,
    SupplierInput,
} from '../types/material.types';

export type StockStatus = 'ok' | 'low' | 'critical';

/** Below the reorder level is low; at half of it or less is critical. */
export function stockStatus(material: Pick<Material, 'stockQty' | 'reorderLevel'>): StockStatus {
    if (material.stockQty >= material.reorderLevel) return 'ok';
    return material.stockQty <= material.reorderLevel / 2 ? 'critical' : 'low';
}

export async function getMaterials(): Promise<Material[]> {
    const rows = await api.fetchMaterials();
    return rows.map((row) => ({
        id: row.id,
        code: row.code,
        nameEn: row.name_en,
        nameAr: row.name_ar,
        variant: row.variant,
        category: row.category,
        unit: row.unit,
        supplierId: row.supplier_id ?? '',
        supplierName: row.suppliers?.name ?? '',
        stockQty: Number(row.stock_qty),
        reorderLevel: Number(row.reorder_level),
        lastPrice: Number(row.last_price),
        isActive: row.is_active,
    }));
}

export async function saveMaterial(input: MaterialInput, id?: string): Promise<void> {
    await api.upsertMaterial(
        {
            code: input.code,
            name_en: input.nameEn,
            name_ar: input.nameAr,
            variant: input.variant,
            category: input.category,
            unit: input.unit,
            supplier_id: input.supplierId || null,
            reorder_level: input.reorderLevel,
            last_price: input.lastPrice,
            is_active: input.isActive,
        },
        id,
    );
}

export async function removeMaterial(id: string): Promise<void> {
    await api.deleteMaterial(id);
}

export async function getMovements(materialId: string): Promise<StockMovement[]> {
    const rows = await api.fetchMovements(materialId);
    return rows.map((row) => ({
        id: row.id,
        type: row.type,
        quantity: Number(row.quantity),
        unitPrice: row.unit_price === null ? null : Number(row.unit_price),
        reference: row.reference,
        note: row.note,
        createdAt: row.created_at,
    }));
}

export async function receiveStock(input: {
    materialId: string;
    quantity: number;
    unitPrice: number;
    reference: string;
    note: string;
    payAccountId?: string;
    onCredit?: boolean;
}): Promise<void> {
    await api.receiveMaterialRpc({
        p_pay_account: input.payAccountId || undefined,
        p_on_credit: input.onCredit || undefined,
        p_material_id: input.materialId,
        p_quantity: input.quantity,
        p_unit_price: input.unitPrice,
        p_reference: input.reference,
        p_note: input.note,
    });
}

export async function adjustStock(input: {
    materialId: string;
    type: 'issue' | 'return' | 'adjustment';
    quantity: number;
    reference: string;
    note: string;
}): Promise<void> {
    await api.adjustMaterialRpc({
        p_material_id: input.materialId,
        p_type: input.type,
        p_quantity: input.quantity,
        p_reference: input.reference,
        p_note: input.note,
    });
}

export async function getSuppliers(): Promise<Supplier[]> {
    const rows = await api.fetchSuppliers();
    return rows.map((row) => ({
        id: row.id,
        name: row.name,
        contactName: row.contact_name,
        phone: row.phone,
        email: row.email,
        address: row.address,
        taxNumber: row.tax_number,
        isActive: row.is_active,
    }));
}

export async function saveSupplier(input: SupplierInput, id?: string): Promise<void> {
    await api.upsertSupplier(
        {
            name: input.name,
            contact_name: input.contactName,
            phone: input.phone,
            email: input.email,
            address: input.address,
            tax_number: input.taxNumber,
            is_active: input.isActive,
        },
        id,
    );
}

export async function removeSupplier(id: string): Promise<void> {
    await api.deleteSupplier(id);
}
