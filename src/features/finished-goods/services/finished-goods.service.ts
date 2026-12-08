import type { ShoeModel } from '@/features/models';
import { EU_SIZES, totalPairs, type SizeMap } from '@/shared/lib/sizes';
import * as api from './finished-goods.api';
import type { FinishedStock, StockItem } from '../types/finished-goods.types';

export async function getFinishedStock(): Promise<FinishedStock> {
    const stock: FinishedStock = {};
    for (const row of await api.fetchFinishedStock()) {
        (stock[row.colorway_id] ??= {})[row.size] = row.pairs;
    }
    return stock;
}

/** Every colorway of the catalog with its finished balance. */
export function toStockItems(models: ShoeModel[], stock: FinishedStock): StockItem[] {
    return models.flatMap((model) =>
        model.colorways.map((colorway) => {
            const sizes = stock[colorway.id] ?? {};
            return { model, colorway, sizes, pairs: totalPairs(sizes) };
        }),
    );
}

/** The standard size run, widened by any other size that has a balance. */
export function sizesWith(...maps: SizeMap[]): number[] {
    const extra = maps.flatMap((map) => Object.keys(map).map(Number));
    return [...new Set<number>([...EU_SIZES, ...extra])].sort((a, b) => a - b);
}

/** Writes the counted balances; a size that used to have stock and is now empty is sent as 0. */
export async function saveStockCount(input: {
    colorwayId: string;
    counted: SizeMap;
    previous: SizeMap;
}): Promise<void> {
    await api.setFinishedStockRpc({
        p_colorway_id: input.colorwayId,
        p_sizes: sizesWith(input.counted, input.previous)
            .filter((size) => input.counted[size] > 0 || size in input.previous)
            .map((size) => ({ size, pairs: input.counted[size] ?? 0 })),
    });
}
