import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { Defect, InspectionRow } from '../types/quality.types';

export const fetchInspections = (since: string | null) => {
    let query = supabase()
        .from('qc_inspections')
        .select(
            '*, qc_defects(type, count), production_batches(code, colorways(shoe_models(name_en, name_ar)))',
        )
        .order('created_at', { ascending: false })
        .limit(1000);
    if (since) query = query.gte('created_at', since);
    return unwrap<InspectionRow[]>(query);
};

export const recordInspectionRpc = (args: {
    p_batch_id: string;
    p_stage: string;
    p_inspector_name: string;
    p_inspected_pairs: number;
    p_defects: Defect[];
    p_action: string;
    p_note: string;
}) => unwrap<string>(supabase().rpc('record_inspection', args));
