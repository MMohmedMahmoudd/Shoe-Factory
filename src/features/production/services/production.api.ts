import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { SizeQuantity } from '@/shared/lib/sizes';
import type { BatchRow, Priority } from '../types/production.types';

// `active` sorts first in the status enum, so the row limit only ever drops old closed batches.
export const fetchBatches = () =>
    unwrap<BatchRow[]>(
        supabase()
            .from('production_batches')
            .select(
                '*, colorways(name_en, name_ar, swatch_hex, shoe_models(id, sku, name_en, name_ar, image_url)), production_lines(name), batch_sizes(size, pairs), qc_inspections(id, stage, status, action, inspected_pairs, defective_pairs, inspector_name, created_at)',
            )
            .order('status')
            .order('created_at', { ascending: false })
            .limit(500),
    );

export const createBatchRpc = (args: {
    p_colorway_id: string;
    p_line_id: string;
    p_sizes: SizeQuantity[];
    p_due_date: string;
    p_priority: Priority;
    p_lead_name: string;
    p_issue_materials: boolean;
}) => unwrap<string>(supabase().rpc('create_batch', args));

export const advanceBatchRpc = (batchId: string) =>
    unwrap<null>(supabase().rpc('advance_batch', { p_batch_id: batchId }));

export const completeBatchRpc = (batchId: string, goodSizes: SizeQuantity[]) =>
    unwrap<null>(
        supabase().rpc('complete_batch', { p_batch_id: batchId, p_good_sizes: goodSizes }),
    );

export const cancelBatchRpc = (batchId: string) =>
    unwrap<null>(supabase().rpc('cancel_batch', { p_batch_id: batchId }));
