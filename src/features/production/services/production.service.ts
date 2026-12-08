import { isoDate } from '@/shared/lib/date';
import type { SizeQuantity } from '@/shared/lib/sizes';
import * as api from './production.api';
import type { Batch, BatchRow, NewBatchInput } from '../types/production.types';

const DAY = 86_400_000;

function mapBatch(row: BatchRow, now: number, today: string): Batch {
    const model = row.colorways.shoe_models;
    const inspections = row.qc_inspections
        .map((item) => ({
            id: item.id,
            stage: item.stage,
            status: item.status,
            action: item.action,
            inspectedPairs: item.inspected_pairs,
            defectivePairs: item.defective_pairs,
            inspectorName: item.inspector_name,
            createdAt: item.created_at,
        }))
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));

    return {
        id: row.id,
        code: row.code,
        colorwayId: row.colorway_id,
        colorwayNameEn: row.colorways.name_en,
        colorwayNameAr: row.colorways.name_ar,
        swatchHex: row.colorways.swatch_hex,
        modelId: model.id,
        sku: model.sku,
        modelNameEn: model.name_en,
        modelNameAr: model.name_ar,
        imageUrl: model.image_url,
        lineId: row.line_id,
        lineName: row.production_lines.name,
        leadName: row.lead_name,
        priority: row.priority,
        stage: row.stage,
        status: row.status,
        totalPairs: row.total_pairs,
        dueDate: row.due_date,
        daysInStage: Math.max(0, (now - Date.parse(row.stage_entered_at)) / DAY),
        isOverdue: row.status === 'active' && row.due_date < today,
        createdAt: row.created_at,
        completedAt: row.completed_at,
        sizes: [...row.batch_sizes].sort((a, b) => a.size - b.size),
        inspections,
        scrappedPairs: inspections
            .filter((item) => item.action === 'scrap')
            .reduce((sum, item) => sum + item.defectivePairs, 0),
        finalQcStatus: inspections.find((item) => item.stage === 'finishing')?.status ?? null,
    };
}

export async function getBatches(): Promise<Batch[]> {
    const rows = await api.fetchBatches();
    const now = Date.now();
    const today = isoDate();
    return rows.map((row) => mapBatch(row, now, today));
}

export async function createBatch(input: NewBatchInput): Promise<void> {
    await api.createBatchRpc({
        p_colorway_id: input.colorwayId,
        p_line_id: input.lineId,
        p_sizes: input.sizes,
        p_due_date: input.dueDate,
        p_priority: input.priority,
        p_lead_name: input.leadName,
        p_issue_materials: input.issueMaterials,
    });
}

export async function advanceBatch(batchId: string): Promise<void> {
    await api.advanceBatchRpc(batchId);
}

export async function completeBatch(input: {
    batchId: string;
    goodSizes: SizeQuantity[];
}): Promise<void> {
    await api.completeBatchRpc(input.batchId, input.goodSizes);
}

export async function cancelBatch(batchId: string): Promise<void> {
    await api.cancelBatchRpc(batchId);
}
