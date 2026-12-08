export const STAGES = [
    'cutting',
    'stitching',
    'lasting',
    'sole_attaching',
    'finishing',
] as const;
export type Stage = (typeof STAGES)[number];

export type ActiveBatch = {
    id: string;
    code: string;
    stage: Stage;
    isUrgent: boolean;
    totalPairs: number;
    dueDate: string;
    isOverdue: boolean;
    daysInStage: number;
    leadName: string;
    lineName: string;
    sku: string;
    modelNameEn: string;
    modelNameAr: string;
    colorwayNameEn: string;
    colorwayNameAr: string;
    imageUrl: string;
};

export type DayOutput = { date: string; total: number; stages: Record<Stage, number> };

export type LowStock = {
    code: string;
    nameEn: string;
    nameAr: string;
    unit: string;
    stock: number;
    reorderLevel: number;
};

export type LateOrder = { code: string; customer: string; deliveryDate: string };

export type Overview = {
    batches: ActiveBatch[];
    days: DayOutput[];
    completedToday: number;
    lowStock: LowStock[];
    openOrderCount: number;
    /** Including VAT, as on the orders page. */
    openOrderValue: number;
    lateOrders: LateOrder[];
};

export type BatchRow = {
    id: string;
    code: string;
    stage: Stage;
    priority: 'normal' | 'urgent';
    total_pairs: number;
    due_date: string;
    stage_entered_at: string;
    lead_name: string;
    production_lines: { name: string };
    colorways: {
        name_en: string;
        name_ar: string;
        shoe_models: { sku: string; name_en: string; name_ar: string; image_url: string };
    };
};

export type StageEventRow = { stage: Stage; pairs: number; completed_at: string };

export type MaterialStockRow = {
    code: string;
    name_en: string;
    name_ar: string;
    unit: string;
    stock_qty: number;
    reorder_level: number;
};

export type OpenOrderRow = {
    code: string;
    delivery_date: string;
    vat_rate: number;
    customers: { name: string };
    order_lines: { unit_price: number; order_line_sizes: { pairs: number }[] }[];
};
