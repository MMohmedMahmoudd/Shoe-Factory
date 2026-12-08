'use client';

import { useState } from 'react';
import { Plus, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import { useFinishedStock } from '@/features/finished-goods';
import { useModels } from '@/features/models';
import { useSettings } from '@/features/settings';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, PageHeader, StatCard } from '@/shared/components/Card';
import { matches, SearchInput, SegmentedControl } from '@/shared/components/Controls';
import { ConfirmModal } from '@/shared/components/Modal';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { useUrlSearch } from '@/shared/hooks/useUrlSearch';
import { cn } from '@/shared/lib/utils';
import { useCustomers, useOrders, usePayments } from '../hooks/useOrders';
import { isOpen, orderTotals, paymentSummary, STATUS_TONES } from '../lib/order.rules';
import { setOrderStatus } from '../services/order.service';
import { ORDER_STATUSES, type Order, type OrderStatus } from '../types/order.types';
import CustomersModal from './CustomersModal';
import InvoiceModal from './InvoiceModal';
import OrderDetail from './OrderDetail';
import OrderFormModal from './OrderFormModal';
import PaymentModal from './PaymentModal';

type Dialog = 'new' | 'edit' | 'pay' | 'invoice' | 'customers' | 'dispatched' | 'cancelled';

export default function OrdersPage() {
    const t = useTranslations('orders');
    const tc = useTranslations('common');
    const format = useFormat();
    const canSell = useCan('sales');
    const canMove = useCan('sales', 'warehouse');

    const orders = useOrders();
    const customers = useCustomers();
    const models = useModels();
    const stock = useFinishedStock();
    const settings = useSettings();
    // Payments are readable by exactly the roles that can sell.
    const payments = usePayments(canSell);
    const move = useAction(setOrderStatus, t('statusChanged'), [
        'orders',
        'payments',
        'overview',
        'finished-stock',
    ]);

    const [search, setSearch] = useUrlSearch();
    const [tab, setTab] = useState<'all' | OrderStatus>('all');
    const [selectedId, setSelectedId] = useState('');
    const [dialog, setDialog] = useState<Dialog | null>(null);

    const all = orders.data ?? [];
    const visible = all.filter(
        (order) =>
            (tab === 'all' || order.status === tab) &&
            matches(
                search,
                order.code,
                order.customer.name,
                order.customer.code,
                order.customer.city,
            ),
    );
    const selected = visible.find((order) => order.id === selectedId) ?? visible[0];

    const paymentsOf = (order: Order) =>
        canSell ? (payments.data ?? []).filter((payment) => payment.orderId === order.id) : null;

    const open = all.filter(isOpen);
    const openValue = open.reduce((sum, order) => sum + orderTotals(order).total, 0);
    const openPairs = open.reduce((sum, order) => sum + orderTotals(order).pairs, 0);
    // Money still to collect: dispatched orders count too, cancelled ones never.
    const receivable = canSell
        ? all
              .filter((order) => order.status !== 'cancelled')
              .reduce(
                  (sum, order) =>
                      sum +
                      paymentSummary(orderTotals(order).total, paymentsOf(order) ?? []).balance,
                  0,
              )
        : 0;

    const handleStatus = (order: Order, status: OrderStatus) => {
        // Dispatching moves stock and cancelling is final, so both ask first.
        if (status === 'dispatched' || status === 'cancelled') setDialog(status);
        else move.mutate({ orderId: order.id, status });
    };

    const confirming = dialog === 'dispatched' || dialog === 'cancelled' ? dialog : null;

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                <Button variant="secondary" onClick={() => setDialog('customers')}>
                    <Users className="size-4" />
                    {t('customers')}
                </Button>
                {canSell && (
                    <Button onClick={() => setDialog('new')}>
                        <Plus className="size-4" />
                        {t('newOrder')}
                    </Button>
                )}
            </PageHeader>

            <QueryGate
                queries={[
                    orders,
                    customers,
                    models,
                    stock,
                    settings,
                    ...(canSell ? [payments] : []),
                ]}
            >
                <div className={cn('grid gap-4 sm:grid-cols-3', canSell && 'lg:grid-cols-4')}>
                    <StatCard label={t('openOrders')} value={format.number(open.length)} />
                    <StatCard label={t('openPairs')} value={format.number(openPairs)} />
                    <StatCard
                        label={t('openValue')}
                        value={format.money(openValue)}
                        hint={t('inclVat')}
                    />
                    {canSell && (
                        <StatCard label={t('receivable')} value={format.money(receivable)} />
                    )}
                </div>

                <Card className="flex flex-wrap items-center gap-3 p-3">
                    <SearchInput value={search} onChange={setSearch} placeholder={t('search')} />
                    <SegmentedControl
                        label={tc('status')}
                        value={tab}
                        onChange={setTab}
                        options={(['all', ...ORDER_STATUSES] as const).map((value) => ({
                            value,
                            label: `${value === 'all' ? tc('all') : t(`status.${value}`)} (${format.number(
                                value === 'all'
                                    ? all.length
                                    : all.filter((order) => order.status === value).length,
                            )})`,
                        }))}
                    />
                </Card>

                {!selected ? (
                    <Card>
                        <EmptyState />
                    </Card>
                ) : (
                    <div className="flex flex-col items-start gap-4 xl:flex-row">
                        <Card className="w-full shrink-0 xl:w-80">
                            <ul className="max-h-80 divide-y divide-line overflow-y-auto xl:max-h-[40rem]">
                                {visible.map((order) => (
                                    <li key={order.id}>
                                        <button
                                            type="button"
                                            aria-current={order.id === selected.id}
                                            onClick={() => setSelectedId(order.id)}
                                            className={cn(
                                                'flex w-full cursor-pointer flex-col gap-1 p-4 text-start hover:bg-surface-2',
                                                order.id === selected.id && 'bg-surface-2',
                                            )}
                                        >
                                            <span className="flex w-full items-center justify-between gap-2">
                                                <span
                                                    className="font-mono text-xs font-semibold text-accent"
                                                    dir="ltr"
                                                >
                                                    {order.code}
                                                </span>
                                                <Badge tone={STATUS_TONES[order.status]}>
                                                    {t(`status.${order.status}`)}
                                                </Badge>
                                            </span>
                                            <span className="text-sm font-semibold">
                                                {order.customer.name}
                                            </span>
                                            <span className="flex w-full justify-between gap-2 text-xs text-muted">
                                                <span>{format.date(order.deliveryDate)}</span>
                                                <span className="tabular-nums">
                                                    {format.money(orderTotals(order).total)}
                                                </span>
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </Card>

                        <OrderDetail
                            order={selected}
                            stock={stock.data ?? {}}
                            payments={paymentsOf(selected)}
                            canSell={canSell}
                            canMove={canMove}
                            isMoving={move.isPending}
                            onEdit={() => setDialog('edit')}
                            onStatus={(status) => handleStatus(selected, status)}
                            onPay={() => setDialog('pay')}
                            onInvoice={() => setDialog('invoice')}
                        />
                    </div>
                )}
            </QueryGate>

            {(dialog === 'new' || (dialog === 'edit' && selected)) && (
                <OrderFormModal
                    order={dialog === 'edit' ? selected : null}
                    customers={customers.data ?? []}
                    models={models.data ?? []}
                    onClose={() => setDialog(null)}
                    onSaved={(id) => {
                        setSelectedId(id);
                        // Make sure the saved order is visible.
                        setTab('all');
                        setSearch('');
                    }}
                />
            )}
            {dialog === 'customers' && (
                <CustomersModal
                    customers={customers.data ?? []}
                    canEdit={canSell}
                    onClose={() => setDialog(null)}
                />
            )}
            {dialog === 'pay' && selected && (
                <PaymentModal
                    order={selected}
                    balance={
                        paymentSummary(orderTotals(selected).total, paymentsOf(selected) ?? [])
                            .balance
                    }
                    onClose={() => setDialog(null)}
                />
            )}
            {dialog === 'invoice' && selected && settings.data && (
                <InvoiceModal
                    order={selected}
                    settings={settings.data}
                    payments={paymentsOf(selected)}
                    onClose={() => setDialog(null)}
                />
            )}
            {confirming && selected && (
                <ConfirmModal
                    open
                    onClose={() => setDialog(null)}
                    onConfirm={() =>
                        move.mutate(
                            { orderId: selected.id, status: confirming },
                            { onSettled: () => setDialog(null) },
                        )
                    }
                    title={t(`actions.${confirming}`)}
                    message={t(`confirm.${confirming}`, { code: selected.code })}
                    confirmLabel={t(`actions.${confirming}`)}
                    danger={confirming === 'cancelled'}
                    isLoading={move.isPending}
                />
            )}
        </>
    );
}
