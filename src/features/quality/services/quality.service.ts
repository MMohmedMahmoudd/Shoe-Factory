import type { QcStatus } from '@/features/production';
import { addDays } from '@/shared/lib/date';
import * as api from './quality.api';
import type { Inspection, InspectionInput } from '../types/quality.types';

export const PERIODS = ['today', 'week', 'month', 'all'] as const;
export type Period = (typeof PERIODS)[number];

const PERIOD_DAYS = { today: 0, week: 6, month: 29 };

/** Local midnight at the start of the period, as an ISO timestamp. */
function periodStart(period: Period): string | null {
    if (period === 'all') return null;
    const start = addDays(-PERIOD_DAYS[period]);
    start.setHours(0, 0, 0, 0);
    return start.toISOString();
}

export async function getInspections(period: Period): Promise<Inspection[]> {
    const rows = await api.fetchInspections(periodStart(period));
    return rows.map((row) => ({
        id: row.id,
        createdAt: row.created_at,
        batchCode: row.production_batches.code,
        modelNameEn: row.production_batches.colorways.shoe_models.name_en,
        modelNameAr: row.production_batches.colorways.shoe_models.name_ar,
        stage: row.stage,
        inspectorName: row.inspector_name,
        inspectedPairs: row.inspected_pairs,
        defectivePairs: row.defective_pairs,
        action: row.action,
        status: row.status,
        note: row.note,
        defects: row.qc_defects,
    }));
}

export function summarize(inspections: Inspection[]) {
    let inspected = 0;
    let defective = 0;
    let rework = 0;
    let scrapped = 0;

    for (const item of inspections) {
        inspected += item.inspectedPairs;
        defective += item.defectivePairs;
        if (item.action === 'rework') rework += item.defectivePairs;
        if (item.action === 'scrap') scrapped += item.defectivePairs;
    }

    return {
        inspected,
        rework,
        scrapped,
        passRate: inspected ? ((inspected - defective) / inspected) * 100 : null,
    };
}

/** The same rule `record_inspection` applies, to preview the result before saving. */
export function predictStatus(
    defective: number,
    inspected: number,
    holdPercent: number,
    rejectPercent: number,
): QcStatus {
    const percent = inspected > 0 ? (defective * 100) / inspected : 0;
    if (percent > rejectPercent) return 'rejected';
    return percent > holdPercent ? 'hold' : 'passed';
}

export async function recordInspection(input: InspectionInput): Promise<void> {
    await api.recordInspectionRpc({
        p_batch_id: input.batchId,
        p_stage: input.stage,
        p_inspector_name: input.inspectorName,
        p_inspected_pairs: input.inspectedPairs,
        p_defects: input.defects,
        p_action: input.action,
        p_note: input.note,
    });
}
