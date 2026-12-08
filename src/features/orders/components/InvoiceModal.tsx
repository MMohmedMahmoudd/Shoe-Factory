'use client';

import { Printer } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { FactorySettings } from '@/features/settings';
import { useSizeLabel } from '@/shared/hooks/useSizeLabel';
import Button from '@/shared/components/Button';
import Modal from '@/shared/components/Modal';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { orderSizes, orderTotals, paymentSummary } from '../lib/order.rules';
import type { Order, Payment } from '../types/order.types';

/** Commercial invoice followed by the packing list. `payments` is null when not visible. */
export default function InvoiceModal({
    order,
    settings,
    payments,
    onClose,
}: {
    order: Order;
    settings: FactorySettings;
    payments: Payment[] | null;
    onClose: () => void;
}) {
    const t = useTranslations('orders');
    const sizeLabel = useSizeLabel();
    const tc = useTranslations('common');
    const locale = useLocale();
    const format = useFormat();
    const localized = useLocalized();
    const totals = orderTotals(order);
    const money = payments && paymentSummary(totals.total, payments);
    const sizes = orderSizes(order);
    // Colorways are not mixed in a carton, so a part-filled carton counts as one.
    const cartonsOf = (pairs: number) => Math.ceil(pairs / settings.cartonSize);
    const cartons = order.lines.reduce((sum, line) => sum + cartonsOf(line.pairs), 0);
    const { customer } = order;

    const summary = (label: string, value: string, strong = false) => (
        <div className={`flex justify-between gap-6 ${strong ? 'text-base font-bold' : ''}`}>
            <dt>{label}</dt>
            <dd className="tabular-nums">{value}</dd>
        </div>
    );

    return (
        <Modal open onClose={onClose} title={t('invoiceTitle', { code: order.code })} size="xl">
            <div className="no-print mb-4 flex justify-end">
                <Button onClick={() => window.print()}>
                    <Printer className="size-4" />
                    {tc('print')}
                </Button>
            </div>

            <div className="flex flex-col gap-5 text-fg">
                <header className="flex flex-wrap justify-between gap-4 border-b border-line pb-4">
                    <div className="text-xs">
                        <p className="text-lg font-bold">
                            {locale === 'ar' ? settings.factoryNameAr : settings.factoryNameEn}
                        </p>
                        <p>{[settings.plantName, settings.address].filter(Boolean).join(' • ')}</p>
                        <p dir="ltr" className="text-start">
                            {[settings.phone, settings.email].filter(Boolean).join(' • ')}
                        </p>
                        {settings.taxNumber && (
                            <p>{t('invoice.taxNumber', { value: settings.taxNumber })}</p>
                        )}
                    </div>
                    <div className="text-end text-xs">
                        <p className="text-lg font-bold">{t('invoice.heading')}</p>
                        <p className="font-mono" dir="ltr">
                            {order.code}
                        </p>
                        <p>
                            {t('invoice.date', {
                                value: format.date(order.dispatchedAt ?? order.createdAt),
                            })}
                        </p>
                        <p>{t('invoice.delivery', { value: format.date(order.deliveryDate) })}</p>
                    </div>
                </header>

                <section className="text-xs">
                    <h3 className="font-semibold text-muted">{t('invoice.billTo')}</h3>
                    <p className="text-sm font-bold">
                        {customer.name} <span className="font-mono">({customer.code})</span>
                    </p>
                    <p>{[customer.address, customer.city].filter(Boolean).join('، ')}</p>
                    <p>{[customer.contactName, customer.phone].filter(Boolean).join(' • ')}</p>
                    {customer.taxNumber && (
                        <p>{t('invoice.taxNumber', { value: customer.taxNumber })}</p>
                    )}
                    <p>
                        {t('customer.paymentTerms')}: {t(`terms.${customer.paymentTerms}`)}
                    </p>
                </section>

                <Table>
                    <THead>
                        <Th>{t('fields.item')}</Th>
                        <Th className="text-end">{t('fields.pairs')}</Th>
                        <Th className="text-end">{t('fields.unitPrice')}</Th>
                        <Th className="text-end">{t('fields.amount')}</Th>
                    </THead>
                    <TBody>
                        {order.lines.map((line) => (
                            <tr key={line.id}>
                                <Td>
                                    <span className="font-mono text-xs">{line.sku}</span>{' '}
                                    {localized(line.model)} / {localized(line.colorway)}
                                </Td>
                                <Td className="text-end tabular-nums">
                                    {format.number(line.pairs)}
                                </Td>
                                <Td className="text-end tabular-nums">
                                    {format.money(line.unitPrice)}
                                </Td>
                                <Td className="text-end tabular-nums">
                                    {format.money(line.unitPrice * line.pairs)}
                                </Td>
                            </tr>
                        ))}
                    </TBody>
                </Table>

                <dl className="ms-auto flex w-full max-w-xs flex-col gap-1 text-sm">
                    {summary(t('subtotal'), format.money(totals.subtotal))}
                    {summary(
                        t('vat', { rate: format.percent(order.vatRate) }),
                        format.money(totals.vat),
                    )}
                    {summary(tc('total'), format.money(totals.total), true)}
                    {money && summary(t('paid'), format.money(money.paid))}
                    {money && summary(t('balance'), format.money(money.balance))}
                </dl>

                <section className="break-inside-avoid">
                    <h3 className="mb-2 text-sm font-bold">{t('invoice.packingList')}</h3>
                    <Table>
                        <THead>
                            <Th>{t('fields.item')}</Th>
                            {sizes.map((size) => (
                                <Th key={size} className="px-1.5 text-center font-mono">
                                    {sizeLabel(size)}
                                </Th>
                            ))}
                            <Th className="text-end">{t('fields.pairs')}</Th>
                            <Th className="text-end">{t('fields.cartons')}</Th>
                        </THead>
                        <TBody>
                            {order.lines.map((line) => (
                                <tr key={line.id}>
                                    <Td className="text-xs">
                                        <span className="font-mono">{line.sku}</span> /{' '}
                                        {localized(line.colorway)}
                                    </Td>
                                    {sizes.map((size) => (
                                        <Td key={size} className="px-1.5 text-center tabular-nums">
                                            {line.sizes[size]
                                                ? format.number(line.sizes[size])
                                                : '—'}
                                        </Td>
                                    ))}
                                    <Td className="text-end tabular-nums">
                                        {format.number(line.pairs)}
                                    </Td>
                                    <Td className="text-end tabular-nums">
                                        {format.number(cartonsOf(line.pairs))}
                                    </Td>
                                </tr>
                            ))}
                            <tr className="font-bold">
                                <Td colSpan={sizes.length + 1}>{tc('total')}</Td>
                                <Td className="text-end tabular-nums">
                                    {format.number(totals.pairs)}
                                </Td>
                                <Td className="text-end tabular-nums">{format.number(cartons)}</Td>
                            </tr>
                        </TBody>
                    </Table>
                    <p className="mt-1 text-xs text-muted">
                        {t('invoice.perCarton', { count: settings.cartonSize })}
                    </p>
                </section>

                {order.notes && (
                    <p className="text-xs">
                        <span className="font-semibold">{tc('notes')}: </span>
                        {order.notes}
                    </p>
                )}
            </div>
        </Modal>
    );
}
