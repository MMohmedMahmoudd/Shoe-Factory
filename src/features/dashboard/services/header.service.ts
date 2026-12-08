import { supabase, unwrap } from '@/shared/lib/supabase/client';
import { isoDate } from '@/shared/lib/date';

export type StockAlert = {
    code: string;
    nameEn: string;
    nameAr: string;
    unit: string;
    stock: number;
    reorderLevel: number;
};

export async function getAlerts() {
    const [materials, overdue] = await Promise.all([
        unwrap<
            {
                code: string;
                name_en: string;
                name_ar: string;
                unit: string;
                stock_qty: number;
                reorder_level: number;
            }[]
        >(
            supabase()
                .from('materials')
                .select('code, name_en, name_ar, unit, stock_qty, reorder_level')
                .eq('is_active', true)
                .order('code'),
        ),
        unwrap<{ code: string; due_date: string }[]>(
            supabase()
                .from('production_batches')
                .select('code, due_date')
                .eq('status', 'active')
                .lt('due_date', isoDate())
                .order('due_date'),
        ),
    ]);

    const lowStock: StockAlert[] = materials
        .filter((row) => Number(row.stock_qty) < Number(row.reorder_level))
        .map((row) => ({
            code: row.code,
            nameEn: row.name_en,
            nameAr: row.name_ar,
            unit: row.unit,
            stock: Number(row.stock_qty),
            reorderLevel: Number(row.reorder_level),
        }));

    return { lowStock, overdue: overdue.map((row) => ({ code: row.code, dueDate: row.due_date })) };
}

export type SearchHit = {
    kind: 'models' | 'production' | 'materials' | 'orders';
    code: string;
    label: string;
    href: string;
};

export async function search(query: string, locale: string): Promise<SearchHit[]> {
    // Characters that would change the meaning of a PostgREST filter are dropped.
    const term = query.replace(/[%,()*\\"]/g, ' ').trim();
    if (term.length < 2) return [];
    const like = `%${term}%`;
    const name = locale === 'ar' ? 'name_ar' : 'name_en';
    const byName = (code: string) =>
        `${code}.ilike.${like},name_en.ilike.${like},name_ar.ilike.${like}`;

    const [models, materials, batches, orders] = await Promise.all([
        unwrap<Record<string, string>[]>(
            supabase()
                .from('shoe_models')
                .select('sku, name_en, name_ar')
                .or(byName('sku'))
                .limit(4),
        ),
        unwrap<Record<string, string>[]>(
            supabase()
                .from('materials')
                .select('code, name_en, name_ar')
                .or(byName('code'))
                .limit(4),
        ),
        unwrap<{ code: string }[]>(
            supabase().from('production_batches').select('code').ilike('code', like).limit(4),
        ),
        unwrap<{ code: string; customers: { name: string } }[]>(
            supabase()
                .from('sales_orders')
                .select('code, customers(name)')
                .ilike('code', like)
                .limit(4),
        ),
    ]);

    const hit = (
        kind: SearchHit['kind'],
        path: string,
        code: string,
        label: string,
    ): SearchHit => ({
        kind,
        code,
        label,
        href: `${path}?q=${encodeURIComponent(code)}`,
    });

    return [
        ...models.map((row) => hit('models', '/models', row.sku, row[name])),
        ...batches.map((row) => hit('production', '/production', row.code, row.code)),
        ...materials.map((row) => hit('materials', '/materials', row.code, row[name])),
        ...orders.map((row) => hit('orders', '/wholesale-orders', row.code, row.customers.name)),
    ];
}
