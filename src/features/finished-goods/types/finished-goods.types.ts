import type { Colorway, ShoeModel } from '@/features/models';
import type { SizeMap } from '@/shared/lib/sizes';

/** Finished pairs per colorway id, per EU size. */
export type FinishedStock = Record<string, SizeMap>;

export type FinishedStockRow = { colorway_id: string; size: number; pairs: number };

export type StockItem = {
    model: ShoeModel;
    colorway: Colorway;
    sizes: SizeMap;
    pairs: number;
};
