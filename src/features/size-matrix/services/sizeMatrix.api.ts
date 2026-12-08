import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { SizeQuantity } from '@/shared/lib/sizes';
import type { PlanCellRow, TemplateRow } from '../types/sizeMatrix.types';

export const fetchPlanCells = (colorwayIds: string[]) =>
    unwrap<PlanCellRow[]>(
        supabase().from('size_plan_cells').select('*').in('colorway_id', colorwayIds),
    );

export const upsertPlanCells = (rows: PlanCellRow[]) =>
    unwrap<null>(
        supabase().from('size_plan_cells').upsert(rows, { onConflict: 'colorway_id,size' }),
    );

export const deletePlanCells = (colorwayId: string, sizes: number[]) =>
    unwrap<null>(
        supabase()
            .from('size_plan_cells')
            .delete()
            .eq('colorway_id', colorwayId)
            .in('size', sizes),
    );

export const fetchTemplates = () =>
    unwrap<TemplateRow[]>(
        supabase()
            .from('size_templates')
            .select('*, size_template_items(size, ratio)')
            .order('name_en'),
    );

export const insertTemplate = (row: { name_en: string; name_ar: string }) =>
    unwrap<{ id: string }>(supabase().from('size_templates').insert(row).select('id').single());

export const updateTemplate = (id: string, row: { name_en: string; name_ar: string }) =>
    unwrap<null>(supabase().from('size_templates').update(row).eq('id', id));

export const upsertTemplateItems = (rows: { template_id: string; size: number; ratio: number }[]) =>
    unwrap<null>(
        supabase().from('size_template_items').upsert(rows, { onConflict: 'template_id,size' }),
    );

export const deleteTemplateItems = (templateId: string, sizes: number[]) =>
    unwrap<null>(
        supabase()
            .from('size_template_items')
            .delete()
            .eq('template_id', templateId)
            .in('size', sizes),
    );

export const deleteTemplate = (id: string) =>
    unwrap<null>(supabase().from('size_templates').delete().eq('id', id));

export const createBatchRpc = (args: {
    p_colorway_id: string;
    p_line_id: string;
    p_sizes: SizeQuantity[];
    p_due_date: string;
    p_priority: string;
    p_lead_name: string;
    p_issue_materials: boolean;
}) => unwrap<string>(supabase().rpc('create_batch', args));
