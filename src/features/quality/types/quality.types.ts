import type { QcAction, QcStatus, Stage } from '@/features/production';

export const DEFECT_TYPES = [
    'stitching_error',
    'glue_stain',
    'sole_separation',
    'leather_scratch',
    'size_mismatch',
    'other',
] as const;
export type DefectType = (typeof DEFECT_TYPES)[number];

export type Defect = { type: DefectType; count: number };

export type Inspection = {
    id: string;
    createdAt: string;
    batchCode: string;
    modelNameEn: string;
    modelNameAr: string;
    stage: Stage;
    inspectorName: string;
    inspectedPairs: number;
    defectivePairs: number;
    action: QcAction;
    status: QcStatus;
    note: string;
    defects: Defect[];
};

export type InspectionInput = {
    batchId: string;
    stage: Stage;
    inspectorName: string;
    inspectedPairs: number;
    defects: Defect[];
    action: QcAction;
    note: string;
};

export type InspectionRow = {
    id: string;
    created_at: string;
    stage: Stage;
    inspector_name: string;
    inspected_pairs: number;
    defective_pairs: number;
    action: QcAction;
    status: QcStatus;
    note: string;
    qc_defects: Defect[];
    production_batches: {
        code: string;
        colorways: { shoe_models: { name_en: string; name_ar: string } };
    };
};
