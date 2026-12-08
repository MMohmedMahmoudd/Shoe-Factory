import type { SizeMap, SizeQuantity } from '@/shared/lib/sizes';

/** Planned pairs per size for each colorway id. */
export type Plan = Record<string, SizeMap>;

export type PlanCellRow = { colorway_id: string; size: number; pairs: number };

export type SizeTemplate = {
    id: string;
    nameEn: string;
    nameAr: string;
    /** Pairs of each size in one carton. */
    ratios: SizeMap;
};

export type TemplateRow = {
    id: string;
    name_en: string;
    name_ar: string;
    size_template_items: { size: number; ratio: number }[];
};

export type LaunchOptions = {
    lineId: string;
    dueDate: string;
    priority: 'normal' | 'urgent';
    leadName: string;
    issueMaterials: boolean;
};

export type LaunchItem = { colorwayId: string; sizes: SizeQuantity[] };

export type LaunchResult = { colorwayId: string; error: unknown };
