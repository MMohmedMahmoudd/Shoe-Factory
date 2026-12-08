import { orderTotals } from '@/features/orders';
import { addDays, isoDate } from '@/shared/lib/date';
import * as api from './overview.api';
import { STAGES, type DayOutput, type Overview, type Stage } from '../types/overview.types';

const CHART_DAYS = 6;
const DAY_MS = 86_400_000;

const emptyStages = () =>
    Object.fromEntries(STAGES.map((stage) => [stage, 0])) as Record<Stage, number>;

export async function getOverview(): Promise<Overview> {
    const now = new Date();
    const today = isoDate(now);
    const firstDay = addDays(1 - CHART_DAYS, now);
    firstDay.setHours(0, 0, 0, 0);

    const [batches, events, materials, orders] = await Promise.all([
        api.fetchActiveBatches(),
        api.fetchStageEvents(firstDay.toISOString()),
        api.fetchMaterialStock(),
        api.fetchOpenOrders(),
    ]);

    const days: DayOutput[] = Array.from({ length: CHART_DAYS }, (_, index) => ({
        date: isoDate(addDays(index, firstDay)),
        total: 0,
        stages: emptyStages(),
    }));
    for (const event of events) {
        const day = days.find((item) => item.date === isoDate(new Date(event.completed_at)));
        if (!day) continue;
        day.stages[event.stage] += event.pairs;
        day.total += event.pairs;
    }

    return {
        batches: batches.map((row) => ({
            id: row.id,
            code: row.code,
            stage: row.stage,
            isUrgent: row.priority === 'urgent',
            totalPairs: row.total_pairs,
            dueDate: row.due_date,
            isOverdue: row.due_date < today,
            daysInStage: (now.getTime() - new Date(row.stage_entered_at).getTime()) / DAY_MS,
            leadName: row.lead_name,
            lineName: row.production_lines.name,
            sku: row.colorways.shoe_models.sku,
            modelNameEn: row.colorways.shoe_models.name_en,
            modelNameAr: row.colorways.shoe_models.name_ar,
            colorwayNameEn: row.colorways.name_en,
            colorwayNameAr: row.colorways.name_ar,
            imageUrl: row.colorways.shoe_models.image_url,
        })),
        days,
        completedToday: days.find((day) => day.date === today)?.stages.finishing ?? 0,
        lowStock: materials
            .filter((row) => Number(row.stock_qty) < Number(row.reorder_level))
            .map((row) => ({
                code: row.code,
                nameEn: row.name_en,
                nameAr: row.name_ar,
                unit: row.unit,
                stock: Number(row.stock_qty),
                reorderLevel: Number(row.reorder_level),
            })),
        openOrderCount: orders.length,
        openOrderValue: orders.reduce(
            (sum, order) =>
                sum +
                orderTotals({
                    vatRate: Number(order.vat_rate),
                    lines: order.order_lines.map((line) => ({
                        unitPrice: Number(line.unit_price),
                        pairs: line.order_line_sizes.reduce((total, size) => total + size.pairs, 0),
                    })),
                }).total,
            0,
        ),
        lateOrders: orders
            .filter((order) => order.delivery_date < today)
            .map((order) => ({
                code: order.code,
                customer: order.customers.name,
                deliveryDate: order.delivery_date,
            })),
    };
}
