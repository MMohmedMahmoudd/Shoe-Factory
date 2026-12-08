import type { SizeQuantity } from '@/shared/lib/sizes';

export const STAGES = ['cutting', 'stitching', 'lasting', 'sole_attaching', 'finishing'] as const;
export type Stage = (typeof STAGES)[number];

export const PRIORITIES = ['normal', 'urgent'] as const;
export type Priority = (typeof PRIORITIES)[number];

export const BATCH_STATUSES = ['active', 'completed', 'cancelled'] as const;
export type BatchStatus = (typeof BATCH_STATUSES)[number];

export type QcStatus = 'passed' | 'hold' | 'rejected';
export type QcAction = 'none' | 'rework' | 'scrap';

export type BatchInspection = {
    id: string;
    stage: Stage;
    status: QcStatus;
    action: QcAction;
    inspectedPairs: number;
    defectivePairs: number;
    inspectorName: string;
    createdAt: string;
};

export type Batch = {
    id: string;
    code: string;
    colorwayId: string;
    colorwayNameEn: string;
    colorwayNameAr: string;
    swatchHex: string;
    modelId: string;
    sku: string;
    modelNameEn: string;
    modelNameAr: string;
    imageUrl: string;
    lineId: string;
    lineName: string;
    leadName: string;
    priority: Priority;
    stage: Stage;
    status: BatchStatus;
    totalPairs: number;
    dueDate: string;
    daysInStage: number;
    isOverdue: boolean;
    createdAt: string;
    completedAt: string | null;
    sizes: SizeQuantity[];
    /** Newest first. */
    inspections: BatchInspection[];
    scrappedPairs: number;
    /** A batch can only be completed once its latest finishing inspection passed. */
    finalQcStatus: QcStatus | null;
};

export type NewBatchInput = {
    colorwayId: string;
    lineId: string;
    sizes: SizeQuantity[];
    dueDate: string;
    priority: Priority;
    leadName: string;
    issueMaterials: boolean;
};

export type BatchRow = {
    id: string;
    code: string;
    colorway_id: string;
    line_id: string;
    lead_name: string;
    priority: Priority;
    stage: Stage;
    status: BatchStatus;
    total_pairs: number;
    due_date: string;
    stage_entered_at: string;
    created_at: string;
    completed_at: string | null;
    colorways: {
        name_en: string;
        name_ar: string;
        swatch_hex: string;
        shoe_models: {
            id: string;
            sku: string;
            name_en: string;
            name_ar: string;
            image_url: string;
        };
    };
    production_lines: { name: string };
    batch_sizes: SizeQuantity[];
    qc_inspections: {
        id: string;
        stage: Stage;
        status: QcStatus;
        action: QcAction;
        inspected_pairs: number;
        defective_pairs: number;
        inspector_name: string;
        created_at: string;
    }[];
};
