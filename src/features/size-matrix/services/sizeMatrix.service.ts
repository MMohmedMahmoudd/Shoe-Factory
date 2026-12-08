import { EU_SIZES, fromSizeMap, type SizeMap } from '@/shared/lib/sizes';
import * as api from './sizeMatrix.api';
import type {
    LaunchItem,
    LaunchOptions,
    LaunchResult,
    Plan,
    SizeTemplate,
} from '../types/sizeMatrix.types';

export async function getPlan(colorwayIds: string[]): Promise<Plan> {
    if (!colorwayIds.length) return {};
    const plan: Plan = {};
    for (const row of await api.fetchPlanCells(colorwayIds)) {
        (plan[row.colorway_id] ??= {})[row.size] = row.pairs;
    }
    return plan;
}

export const samePlanRow = (a: SizeMap = {}, b: SizeMap = {}) =>
    EU_SIZES.every((size) => (a[size] ?? 0) === (b[size] ?? 0));

/** Writes the non-zero cells of each colorway and removes the ones that are now empty. */
export async function savePlan(plan: Plan): Promise<void> {
    const entries = Object.entries(plan);
    const rows = entries.flatMap(([colorwayId, sizes]) =>
        fromSizeMap(sizes).map((cell) => ({ colorway_id: colorwayId, ...cell })),
    );
    if (rows.length) await api.upsertPlanCells(rows);

    await Promise.all(
        entries.map(([colorwayId, sizes]) => {
            const empty = EU_SIZES.filter((size) => !sizes[size]);
            return empty.length ? api.deletePlanCells(colorwayId, empty) : null;
        }),
    );
}

export async function getTemplates(): Promise<SizeTemplate[]> {
    const rows = await api.fetchTemplates();
    return rows.map((row) => ({
        id: row.id,
        nameEn: row.name_en,
        nameAr: row.name_ar,
        ratios: Object.fromEntries(
            row.size_template_items.map((item) => [item.size, item.ratio]),
        ),
    }));
}

/** Smallest whole-number ratio with the same proportions as the given totals per size. */
export function toRatio(totals: SizeMap): SizeMap {
    const cells = fromSizeMap(totals);
    const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
    const divisor = cells.reduce((result, cell) => gcd(result, cell.pairs), 0);
    return Object.fromEntries(cells.map((cell) => [cell.size, cell.pairs / divisor]));
}

export async function createTemplate(input: {
    nameEn: string;
    nameAr: string;
    ratios: SizeMap;
}): Promise<void> {
    const { id } = await api.insertTemplate({ name_en: input.nameEn, name_ar: input.nameAr });
    try {
        await api.insertTemplateItems(
            fromSizeMap(input.ratios).map((cell) => ({
                template_id: id,
                size: cell.size,
                ratio: cell.pairs,
            })),
        );
    } catch (error) {
        // Do not leave a template without sizes behind.
        await api.deleteTemplate(id);
        throw error;
    }
}

export async function removeTemplate(id: string): Promise<void> {
    await api.deleteTemplate(id);
}

/**
 * One batch per colorway, one after the other. Each is its own transaction, so a failure
 * (for example not enough material) does not undo the batches already created.
 */
export async function launchBatches(
    items: LaunchItem[],
    options: LaunchOptions,
): Promise<LaunchResult[]> {
    const results: LaunchResult[] = [];
    for (const item of items) {
        try {
            await api.createBatchRpc({
                p_colorway_id: item.colorwayId,
                p_line_id: options.lineId,
                p_sizes: item.sizes,
                p_due_date: options.dueDate,
                p_priority: options.priority,
                p_lead_name: options.leadName,
                p_issue_materials: options.issueMaterials,
            });
        } catch (error) {
            results.push({ colorwayId: item.colorwayId, error });
            continue;
        }
        results.push({ colorwayId: item.colorwayId, error: null });
        // Clear the launched plan so the same quantities cannot be launched twice. The batch
        // already exists, so a failure here must not be reported as a failed launch.
        await savePlan({ [item.colorwayId]: {} }).catch(() => undefined);
    }
    return results;
}
