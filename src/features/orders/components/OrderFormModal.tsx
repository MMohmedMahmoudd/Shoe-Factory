'use client';

import React, { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { ShoeModel } from '@/features/models';
import Button from '@/shared/components/Button';
import Field, { Input, Select, Textarea } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import SizeInputs from '@/shared/components/SizeInputs';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { addDays, isoDate } from '@/shared/lib/date';
import { fitSizes, totalPairs, type SizeMap } from '@/shared/lib/sizes';
import { saveOrder } from '../services/order.service';
import type { Customer, Order } from '../types/order.types';

type DraftLine = { key: number; colorwayId: string; unitPrice: string; sizes: SizeMap };

const emptyLine = (key: number): DraftLine => ({ key, colorwayId: '', unitPrice: '', sizes: {} });

export default function OrderFormModal({
    order,
    customers,
    models,
    onClose,
    onSaved,
}: {
    order: Order | null;
    customers: Customer[];
    models: ShoeModel[];
    onClose: () => void;
    onSaved: (id: string) => void;
}) {
    const t = useTranslations('orders');
    const tc = useTranslations('common');
    const format = useFormat();
    const localized = useLocalized();
    const save = useAction(saveOrder, tc('saved'), ['orders', 'payments', 'overview']);

    const [customerId, setCustomerId] = useState(order?.customer.id ?? '');
    const [deliveryDate, setDeliveryDate] = useState(
        () => order?.deliveryDate ?? isoDate(addDays(14)),
    );
    const [notes, setNotes] = useState(order?.notes ?? '');
    const [lines, setLines] = useState<DraftLine[]>(
        () =>
            order?.lines.map((line, index) => ({
                key: index,
                colorwayId: line.colorwayId,
                unitPrice: String(line.unitPrice),
                sizes: line.sizes,
            })) ?? [emptyLine(0)],
    );

    const update = (key: number, change: Partial<DraftLine>) =>
        setLines((current) =>
            current.map((line) => (line.key === key ? { ...line, ...change } : line)),
        );

    // A colorway can appear once per order.
    const used = new Set(lines.map((line) => line.colorwayId));
    const optionsFor = (colorwayId: string) =>
        models.flatMap((model) =>
            model.colorways
                .filter(
                    (colorway) =>
                        colorway.id === colorwayId ||
                        (model.isActive && colorway.isActive && !used.has(colorway.id)),
                )
                .map((colorway) => ({ model, colorway })),
        );

    const subtotal = lines.reduce(
        (sum, line) => sum + Number(line.unitPrice) * totalPairs(line.sizes),
        0,
    );
    const complete =
        Boolean(customerId) &&
        lines.length > 0 &&
        lines.every(
            (line) => line.colorwayId && line.unitPrice !== '' && totalPairs(line.sizes) > 0,
        );

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        save.mutate(
            {
                id: order?.id ?? null,
                customerId,
                deliveryDate,
                notes: notes.trim(),
                lines: lines.map((line) => ({
                    colorwayId: line.colorwayId,
                    unitPrice: Number(line.unitPrice),
                    sizes: line.sizes,
                })),
            },
            {
                onSuccess: (id) => {
                    onSaved(id);
                    onClose();
                },
            },
        );
    };

    return (
        <Modal
            open
            onClose={onClose}
            title={order ? t('editOrder', { code: order.code }) : t('newOrder')}
            size="lg"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t('fields.customer')}>
                        <Select
                            required
                            value={customerId}
                            onChange={(event) => setCustomerId(event.target.value)}
                        >
                            <option value="">{t('chooseCustomer')}</option>
                            {customers
                                .filter((c) => c.isActive || c.id === order?.customer.id)
                                .map((customer) => (
                                    <option key={customer.id} value={customer.id}>
                                        {customer.code} — {customer.name}
                                    </option>
                                ))}
                        </Select>
                    </Field>
                    <Field label={t('fields.deliveryDate')}>
                        <Input
                            type="date"
                            required
                            value={deliveryDate}
                            onChange={(event) => setDeliveryDate(event.target.value)}
                        />
                    </Field>
                </div>

                {lines.map((line) => (
                    <fieldset
                        key={line.key}
                        className="flex flex-col gap-3 rounded-md border border-line p-3"
                    >
                        <div className="flex items-end gap-3">
                            <Field label={t('fields.item')} className="flex-1">
                                <Select
                                    required
                                    value={line.colorwayId}
                                    onChange={(event) => {
                                        const colorwayId = event.target.value;
                                        const model = models.find((m) =>
                                            m.colorways.some((c) => c.id === colorwayId),
                                        );
                                        update(line.key, {
                                            colorwayId,
                                            sizes: fitSizes(line.sizes, Boolean(model?.oneSize)),
                                            unitPrice: String(model?.wholesalePrice ?? ''),
                                        });
                                    }}
                                >
                                    <option value="">{t('chooseItem')}</option>
                                    {optionsFor(line.colorwayId).map(({ model, colorway }) => (
                                        <option key={colorway.id} value={colorway.id}>
                                            {model.sku} — {localized(model)} / {localized(colorway)}
                                        </option>
                                    ))}
                                </Select>
                            </Field>
                            <Field label={t('fields.unitPrice')} className="w-32">
                                <Input
                                    type="number"
                                    min={0}
                                    step="0.01"
                                    required
                                    value={line.unitPrice}
                                    onChange={(event) =>
                                        update(line.key, { unitPrice: event.target.value })
                                    }
                                />
                            </Field>
                            <Button
                                variant="ghost"
                                aria-label={t('removeLine')}
                                title={t('removeLine')}
                                disabled={lines.length === 1}
                                onClick={() =>
                                    setLines((current) =>
                                        current.filter((other) => other.key !== line.key),
                                    )
                                }
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </div>
                        <SizeInputs
                            value={line.sizes}
                            onChange={(sizes) => update(line.key, { sizes })}
                            oneSize={models.some(
                                (m) =>
                                    m.oneSize && m.colorways.some((c) => c.id === line.colorwayId),
                            )}
                        />
                        <p className="text-end text-xs text-muted">
                            {tc('pairs', { count: totalPairs(line.sizes) })} •{' '}
                            {format.money(Number(line.unitPrice) * totalPairs(line.sizes))}
                        </p>
                    </fieldset>
                ))}

                <Button
                    variant="secondary"
                    size="sm"
                    className="self-start"
                    onClick={() =>
                        setLines((current) => [
                            ...current,
                            emptyLine(Math.max(-1, ...current.map((line) => line.key)) + 1),
                        ])
                    }
                >
                    <Plus className="size-4" />
                    {t('addLine')}
                </Button>

                <Field label={tc('notes')}>
                    <Textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
                </Field>

                <p className="text-end text-sm font-semibold">
                    {t('subtotalBeforeVat', { value: format.money(subtotal) })}
                </p>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={tc('save')}
                    isLoading={save.isPending}
                    disabled={!complete}
                />
            </form>
        </Modal>
    );
}
