import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type {
    BatchRow,
    MaterialStockRow,
    OpenOrderRow,
    StageEventRow,
} from '../types/overview.types';

export const fetchActiveBatches = () =>
    unwrap<BatchRow[]>(
        supabase()
            .from('production_batches')
            .select(
                'id, code, stage, priority, total_pairs, due_date, stage_entered_at, lead_name, production_lines(name), colorways(name_en, name_ar, shoe_models(sku, name_en, name_ar, image_url))',
            )
            .eq('status', 'active')
            .order('due_date'),
    );

export const fetchStageEvents = (since: string) =>
    unwrap<StageEventRow[]>(
        supabase()
            .from('batch_stage_events')
            .select('stage, pairs, completed_at')
            .gte('completed_at', since)
            .order('completed_at', { ascending: false }),
    );

export const fetchMaterialStock = () =>
    unwrap<MaterialStockRow[]>(
        supabase()
            .from('materials')
            .select('code, name_en, name_ar, unit, stock_qty, reorder_level')
            .eq('is_active', true)
            .order('code'),
    );

export const fetchOpenOrders = () =>
    unwrap<OpenOrderRow[]>(
        supabase()
            .from('sales_orders')
            .select(
                'code, delivery_date, vat_rate, customers(name), order_lines(unit_price, order_line_sizes(pairs))',
            )
            .in('status', ['pending', 'production', 'ready'])
            .order('delivery_date'),
    );
