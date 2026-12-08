import type { FinishedStock } from '@/features/finished-goods';
import type { Tone } from '@/shared/components/Badge';
import type { SizeMap } from '@/shared/lib/sizes';
import type { Order, OrderLine, OrderStatus, Payment } from '../types/order.types';

export const STATUS_TONES: Record<OrderStatus, Tone> = {
    pending: 'warning',
    production: 'info',
    ready: 'success',
    dispatched: 'neutral',
    cancelled: 'danger',
};

/** The moves the database accepts (set_order_status). */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
    pending: ['production', 'ready', 'cancelled'],
    production: ['ready', 'cancelled'],
    ready: ['dispatched', 'production', 'cancelled'],
    dispatched: [],
    cancelled: [],
};

export const isOpen = (order: Order) => NEXT_STATUSES[order.status].length > 0;

/** Same arithmetic as the database: VAT on the subtotal, rounded to piastres. */
export function orderTotals(order: {
    vatRate: number;
    lines: Pick<OrderLine, 'unitPrice' | 'pairs'>[];
}) {
    const subtotalCents = order.lines.reduce(
        (sum, line) => sum + Math.round(line.unitPrice * 100) * line.pairs,
        0,
    );
    const totalCents = Math.round(
        (subtotalCents * (10_000 + Math.round(order.vatRate * 100))) / 10_000,
    );

    return {
        pairs: order.lines.reduce((sum, line) => sum + line.pairs, 0),
        subtotal: subtotalCents / 100,
        vat: (totalCents - subtotalCents) / 100,
        total: totalCents / 100,
    };
}

export type PaymentState = 'unpaid' | 'partial' | 'paid';

export const PAYMENT_TONES: Record<PaymentState, Tone> = {
    unpaid: 'warning',
    partial: 'info',
    paid: 'success',
};

export function paymentSummary(total: number, payments: Payment[]) {
    const paidCents = payments.reduce((sum, payment) => sum + Math.round(payment.amount * 100), 0);
    const dueCents = Math.max(0, Math.round(total * 100) - paidCents);
    const state: PaymentState = paidCents === 0 ? 'unpaid' : dueCents === 0 ? 'paid' : 'partial';

    return { paid: paidCents / 100, balance: dueCents / 100, state };
}

/** Pairs missing per size to ship this line from the current finished stock. */
export function lineShortage(line: OrderLine, stock: FinishedStock) {
    const available = stock[line.colorwayId] ?? {};
    const bySize: SizeMap = {};
    let pairs = 0;

    for (const [size, wanted] of Object.entries(line.sizes)) {
        const missing = wanted - (available[Number(size)] ?? 0);
        if (missing > 0) {
            bySize[Number(size)] = missing;
            pairs += missing;
        }
    }
    return { bySize, pairs };
}

export const orderSizes = (order: Order) =>
    [...new Set(order.lines.flatMap((line) => Object.keys(line.sizes).map(Number)))].sort(
        (a, b) => a - b,
    );
