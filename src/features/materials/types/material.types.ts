export const MATERIAL_CATEGORIES = [
    'leather_synthetics',
    'soles_heels',
    'adhesives_chemicals',
    'accessories_packaging',
] as const;
export type MaterialCategory = (typeof MATERIAL_CATEGORIES)[number];

export const MATERIAL_UNITS = ['sqft', 'pair', 'piece', 'kg', 'meter', 'set', 'liter'] as const;
export type MaterialUnit = (typeof MATERIAL_UNITS)[number];

export type MovementType = 'receipt' | 'issue' | 'return' | 'adjustment';

export type Material = {
    id: string;
    code: string;
    nameEn: string;
    nameAr: string;
    variant: string;
    category: MaterialCategory;
    unit: MaterialUnit;
    supplierId: string;
    supplierName: string;
    stockQty: number;
    reorderLevel: number;
    lastPrice: number;
    isActive: boolean;
};

export type MaterialInput = Omit<Material, 'id' | 'supplierName' | 'stockQty'>;

export type Supplier = {
    id: string;
    name: string;
    contactName: string;
    phone: string;
    email: string;
    address: string;
    taxNumber: string;
    isActive: boolean;
};

export type SupplierInput = Omit<Supplier, 'id'>;

export type StockMovement = {
    id: string;
    type: MovementType;
    quantity: number;
    unitPrice: number | null;
    reference: string;
    note: string;
    createdAt: string;
};

export type MaterialRow = {
    id: string;
    code: string;
    name_en: string;
    name_ar: string;
    variant: string;
    category: MaterialCategory;
    unit: MaterialUnit;
    supplier_id: string | null;
    suppliers: { name: string } | null;
    stock_qty: number;
    reorder_level: number;
    last_price: number;
    is_active: boolean;
};

export type SupplierRow = {
    id: string;
    name: string;
    contact_name: string;
    phone: string;
    email: string;
    address: string;
    tax_number: string;
    is_active: boolean;
};

export type MovementRow = {
    id: string;
    type: MovementType;
    quantity: number;
    unit_price: number | null;
    reference: string;
    note: string;
    created_at: string;
};
