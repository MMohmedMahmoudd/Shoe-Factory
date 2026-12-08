import type { ShoeModel } from '@/features/models';
import {
    DEFAULT_GROUPS,
    groupsWithPairs,
    ONE_SIZE,
    sizesOfGroups,
    totalPairs,
    type SizeMap,
} from '@/shared/lib/sizes';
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

/** The sizes of every group that has a balance, with "one size" first when any row uses it. */
export function sizesWith(...maps: SizeMap[]): number[] {
    const oneSize = maps.some((map) => map[ONE_SIZE] > 0);
    const groups = groupsWithPairs(maps);
    if (!groups.length) return oneSize ? [ONE_SIZE] : sizesOfGroups(DEFAULT_GROUPS);
    return oneSize ? [ONE_SIZE, ...sizesOfGroups(groups)] : sizesOfGroups(groups);
}

/** Writes the counted balances; a size that used to have stock and is now empty is sent as 0. */
export async function saveStockCount(input: {
    colorwayId: string;
    counted: SizeMap;
    previous: SizeMap;
}): Promise<void> {
    await api.setFinishedStockRpc({
        p_colorway_id: input.colorwayId,
        p_sizes: [...new Set(Object.keys({ ...input.previous, ...input.counted }).map(Number))]
            .filter((size) => input.counted[size] > 0 || size in input.previous)
            .map((size) => ({ size, pairs: input.counted[size] ?? 0 })),
    });
}
