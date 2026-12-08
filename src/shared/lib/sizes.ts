/** EU sizes the factory produces (the database allows 35–48). */
export const EU_SIZES = [36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46] as const;

export type SizeQuantity = { size: number; pairs: number };
export type SizeMap = Record<number, number>;

export const toSizeMap = (rows: SizeQuantity[]): SizeMap =>
    Object.fromEntries(rows.map((row) => [row.size, row.pairs]));

export const fromSizeMap = (map: SizeMap): SizeQuantity[] =>
    Object.entries(map)
        .map(([size, pairs]) => ({ size: Number(size), pairs }))
        .filter((row) => row.pairs > 0);

export const totalPairs = (map: SizeMap) => Object.values(map).reduce((sum, n) => sum + n, 0);

export const toWholeNumber = (value: string) => Math.max(0, Math.floor(Number(value) || 0));
