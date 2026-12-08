'use client';

import { AlertTriangle, Banknote, FileText, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { FinishedStock } from '@/features/finished-goods';
import { useSizeLabel } from '@/shared/hooks/useSizeLabel';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import ShoeImage from '@/shared/components/ShoeImage';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { isoDate } from '@/shared/lib/date';
import { cn } from '@/shared/lib/utils';
import {
    isOpen,
    lineShortage,
    NEXT_STATUSES,
    orderSizes,
    orderTotals,
    PAYMENT_TONES,
    paymentSummary,
    STATUS_TONES,
} from '../lib/order.rules';
import type { Order, OrderStatus, Payment } from '../types/order.types';

export default function OrderDetail({
    order,
    stock,
    payments,
    canSell,
    canMove,
    isMoving,
    onEdit,
    onStatus,
    onPay,
    onInvoice,
}: {
    order: Order;
    stock: FinishedStock;
    /** Null when the user is not allowed to see money received. */
    payments: Payment[] | null;
    canSell: boolean;
    canMove: boolean;
    isMoving: boolean;
    onEdit: () => void;
    onStatus: (status: OrderStatus) => void;
    onPay: () => void;
    onInvoice: () => void;
}) {
    const t = useTranslations('orders');
    const sizeLabel = useSizeLabel();
    const tc = useTranslations('common');
    const format = useFormat();
    const localized = useLocalized();
    const totals = orderTotals(order);
    const money = payments && paymentSummary(totals.total, payments);
    const sizes = orderSizes(order);
    const open = isOpen(order);
    const shortages = order.lines.map((line) => lineShortage(line, stock));
    const isShort = open && shortages.some((shortage) => shortage.pairs > 0);
    const overdue = open && order.deliveryDate < isoDate();

    const figure = (label: string, value: string) => (
        <div>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="text-sm font-semibold tabular-nums">{value}</dd>
        </div>
    );

    return (
        <Card className="w-full min-w-0 flex-1">
            <CardHeader
                title={`${order.code} — ${order.customer.name}`}
                description={[
                    order.customer.code,
                    order.customer.city,
                    t(`terms.${order.customer.paymentTerms}`),
                ]
                    .filter(Boolean)
                    .join(' • ')}
            >
                <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={STATUS_TONES[order.status]}>{t(`status.${order.status}`)}</Badge>
                    {money && order.status !== 'cancelled' && (
                        <Badge tone={PAYMENT_TONES[money.state]}>
                            {t(`paymentState.${money.state}`)}
                        </Badge>
                    )}
                    {overdue && <Badge tone="danger">{t('overdue')}</Badge>}
                </div>
            </CardHeader>

            <div className="flex flex-wrap items-center gap-2 border-b border-line px-5 py-3">
                {canMove &&
                    NEXT_STATUSES[order.status].map((status) => (
                        <Button
                            key={status}
                            size="sm"
                            variant={
                                status === 'cancelled'
                                    ? 'ghost'
                                    : status === 'dispatched'
                                      ? 'primary'
                                      : 'secondary'
                            }
                            disabled={isMoving || (status === 'dispatched' && isShort)}
                            onClick={() => onStatus(status)}
                        >
                            {t(`actions.${status}`)}
                        </Button>
                    ))}
                <span className="ms-auto" />
                {canSell && order.status === 'pending' && (
                    <Button size="sm" variant="secondary" onClick={onEdit}>
                        <Pencil className="size-4" />
                        {tc('edit')}
                    </Button>
                )}
                {canSell && money && order.status !== 'cancelled' && money.balance > 0 && (
                    <Button size="sm" variant="secondary" onClick={onPay}>
                        <Banknote className="size-4" />
                        {t('recordPayment')}
                    </Button>
                )}
                {order.status !== 'cancelled' && (
                    <Button size="sm" variant="secondary" onClick={onInvoice}>
                        <FileText className="size-4" />
                        {t('invoiceButton')}
                    </Button>
                )}
            </div>

            {isShort && (
                <p className="flex items-center gap-2 bg-warning-soft px-5 py-2 text-xs text-warning-fg">
                    <AlertTriangle className="size-4 shrink-0" aria-hidden />
                    {t('shortWarning')}
                </p>
            )}

            <dl className="grid grid-cols-2 gap-4 px-5 py-4 sm:grid-cols-4">
                {figure(t('fields.deliveryDate'), format.date(order.deliveryDate))}
                {figure(t('fields.pairs'), format.number(totals.pairs))}
                {figure(t('subtotal'), format.money(totals.subtotal))}
                {figure(
                    t('vat', { rate: format.percent(order.vatRate) }),
                    format.money(totals.vat),
                )}
                {figure(tc('total'), format.money(totals.total))}
                {money && figure(t('paid'), format.money(money.paid))}
                {money && figure(t('balance'), format.money(money.balance))}
                {order.dispatchedAt &&
                    figure(t('dispatchedAt'), format.dateTime(order.dispatchedAt))}
            </dl>

            <Table>
                <THead>
                    <Th>{t('fields.item')}</Th>
                    {sizes.map((size) => (
                        <Th key={size} className="px-1.5 text-center font-mono">
                            {sizeLabel(size)}
                        </Th>
                    ))}
                    <Th className="text-end">{t('fields.pairs')}</Th>
                    <Th className="text-end">{t('fields.unitPrice')}</Th>
                    <Th className="text-end">{t('fields.amount')}</Th>
                    {open && <Th>{t('fields.availability')}</Th>}
                </THead>
                <TBody>
                    {order.lines.map((line, index) => {
                        const shortage = shortages[index];
                        return (
                            <tr key={line.id}>
                                <Td>
                                    <div className="flex items-center gap-3">
                                        <ShoeImage
                                            src={line.imageUrl}
                                            alt={localized(line.model)}
                                        />
                                        <div>
                                            <p className="font-semibold whitespace-nowrap">
                                                {localized(line.model)}
                                            </p>
                                            <p className="text-xs whitespace-nowrap text-muted">
                                                <span
                                                    className="me-1.5 inline-block size-2.5 rounded-full border border-line"
                                                    style={{ backgroundColor: line.swatchHex }}
                                                />
                                                {localized(line.colorway)} •{' '}
                                                <span dir="ltr">{line.sku}</span>
                                            </p>
                                        </div>
                                    </div>
                                </Td>
                                {sizes.map((size) => {
                                    const missing = open ? shortage.bySize[size] : undefined;
                                    return (
                                        <Td
                                            key={size}
                                            title={
                                                missing ? t('short', { count: missing }) : undefined
                                            }
                                            className={cn(
                                                'px-1.5 text-center tabular-nums',
                                                missing &&
                                                    'bg-danger-soft font-bold text-danger-fg',
                                            )}
                                        >
                                            {line.sizes[size]
                                                ? format.number(line.sizes[size])
                                                : '—'}
                                        </Td>
                                    );
                                })}
                                <Td className="text-end tabular-nums">
                                    {format.number(line.pairs)}
                                </Td>
                                <Td className="text-end whitespace-nowrap tabular-nums">
                                    {format.money(line.unitPrice)}
                                </Td>
                                <Td className="text-end whitespace-nowrap tabular-nums">
                                    {format.money(line.unitPrice * line.pairs)}
                                </Td>
                                {open && (
                                    <Td>
                                        <Badge tone={shortage.pairs ? 'danger' : 'success'}>
                                            {shortage.pairs
                                                ? t('short', { count: shortage.pairs })
                                                : t('inStock')}
                                        </Badge>
                                    </Td>
                                )}
                            </tr>
                        );
                    })}
                </TBody>
            </Table>

            {order.notes && (
                <p className="border-t border-line px-5 py-3 text-xs text-muted">
                    <span className="font-semibold">{tc('notes')}: </span>
                    {order.notes}
                </p>
            )}

            {payments && payments.length > 0 && (
                <div className="border-t border-line px-5 py-3">
                    <h3 className="mb-2 text-xs font-semibold">{t('payments')}</h3>
                    <ul className="divide-y divide-line">
                        {payments.map((payment) => (
                            <li
                                key={payment.id}
                                className="flex justify-between gap-3 py-2 text-xs"
                            >
                                <span className="text-muted">
                                    {[
                                        format.date(payment.paidOn),
                                        t(`methods.${payment.method}`),
                                        payment.reference,
                                    ]
                                        .filter(Boolean)
                                        .join(' • ')}
                                </span>
                                <span className="font-semibold tabular-nums">
                                    {format.money(payment.amount)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </Card>
    );
}
