import { ALL_SIZES, fromSizeMap, type SizeMap } from '@/shared/lib/sizes';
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
    ALL_SIZES.every((size) => (a[size] ?? 0) === (b[size] ?? 0));

/** Writes the non-zero cells of each colorway and removes the ones that are now empty. */
export async function savePlan(plan: Plan): Promise<void> {
    const entries = Object.entries(plan);
    const rows = entries.flatMap(([colorwayId, sizes]) =>
        fromSizeMap(sizes).map((cell) => ({ colorway_id: colorwayId, ...cell })),
    );
    if (rows.length) await api.upsertPlanCells(rows);

    await Promise.all(
        entries.map(([colorwayId, sizes]) => {
            const empty = ALL_SIZES.filter((size) => !sizes[size]);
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

export async function saveTemplate(input: {
    id?: string;
    nameEn: string;
    nameAr: string;
    ratios: SizeMap;
}): Promise<void> {
    const names = { name_en: input.nameEn, name_ar: input.nameAr };
    const id = input.id ?? (await api.insertTemplate(names)).id;
    const items = fromSizeMap(input.ratios).map((cell) => ({
        template_id: id,
        size: cell.size,
        ratio: cell.pairs,
    }));

    try {
        if (input.id) await api.updateTemplate(id, names);
        // Write the new sizes first, so a template is never left without any.
        await api.upsertTemplateItems(items);
        const unused = ALL_SIZES.filter((size) => !input.ratios[size]);
        await api.deleteTemplateItems(id, unused);
    } catch (error) {
        // Do not leave a new template without sizes behind.
        if (!input.id) await api.deleteTemplate(id);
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
