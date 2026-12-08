const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, index) => from + index);

/** EU sizes by group, as in the cashier system. The database allows the same 16–48. */
export const SIZE_GROUPS = [
    { id: 'baby', sizes: range(16, 26) },
    { id: 'girls', sizes: range(27, 36) },
    { id: 'women', sizes: range(37, 42) },
    { id: 'men', sizes: range(43, 48) },
] as const;
export type SizeGroupId = (typeof SIZE_GROUPS)[number]['id'];

/** Shown when there are no quantities to take the groups from. */
export const DEFAULT_GROUPS: SizeGroupId[] = ['women', 'men'];

/** The stored size of a model sold without an EU number. */
export const ONE_SIZE = 0;

/** Every size the database can hold. */
export const ALL_SIZES: number[] = [ONE_SIZE, ...SIZE_GROUPS.flatMap((group) => group.sizes)];

export type SizeQuantity = { size: number; pairs: number };
export type SizeMap = Record<number, number>;

/** The groups in which any of these rows has pairs. */
export const groupsWithPairs = (maps: SizeMap[]): SizeGroupId[] =>
    SIZE_GROUPS.filter((group) =>
        group.sizes.some((size) => maps.some((map) => map[size] > 0)),
    ).map((group) => group.id);

export const sizesOfGroups = (ids: SizeGroupId[]): number[] =>
    SIZE_GROUPS.filter((group) => ids.includes(group.id)).flatMap((group) => group.sizes);

/** Drops quantities of the other kind, for when the chosen item changes. */
export const fitSizes = (map: SizeMap, oneSize: boolean): SizeMap =>
    Object.fromEntries(
        Object.entries(map).filter(([size]) => (Number(size) === ONE_SIZE) === oneSize),
    );

export const toSizeMap = (rows: SizeQuantity[]): SizeMap =>
    Object.fromEntries(rows.map((row) => [row.size, row.pairs]));

export const fromSizeMap = (map: SizeMap): SizeQuantity[] =>
    Object.entries(map)
        .map(([size, pairs]) => ({ size: Number(size), pairs }))
        .filter((row) => row.pairs > 0);

export const totalPairs = (map: SizeMap) => Object.values(map).reduce((sum, n) => sum + n, 0);

export const toWholeNumber = (value: string) => Math.max(0, Math.floor(Number(value) || 0));
