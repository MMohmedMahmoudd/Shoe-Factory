import { supabase, unwrap } from '@/shared/lib/supabase/client';
import type { SizeQuantity } from '@/shared/lib/sizes';
import type { FinishedStockRow } from '../types/finished-goods.types';

export const fetchFinishedStock = () =>
    unwrap<FinishedStockRow[]>(
        supabase()
            .from('finished_stock')
            .select('colorway_id, size, pairs')
            .order('colorway_id')
            .order('size'),
    );

export const setFinishedStockRpc = (args: { p_colorway_id: string; p_sizes: SizeQuantity[] }) =>
    unwrap<null>(supabase().rpc('set_finished_stock', args));
