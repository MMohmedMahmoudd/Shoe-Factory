'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { useAccountOptions } from '@/shared/hooks/useAccountOptions';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { adjustStock, receiveStock } from '../services/material.service';
import type { Material } from '../types/material.types';
import { BOOKS, MATERIAL_STOCK } from '@/shared/lib/queries';
import { useFormat } from '@/shared/hooks/useFormat';

export type StockMode = 'receive' | 'adjust';

/** Receive a purchase order, or issue / return / correct stock by hand. */
export default function StockModal({
    mode,
    materials,
    initialId,
    onClose,
}: {
    mode: StockMode;
    materials: Material[];
    initialId: string;
    onClose: () => void;
}) {
    const t = useTranslations('materials');
    const localized = useLocalized();
    const find = (id: string) => materials.find((material) => material.id === id);
    const [materialId, setMaterialId] = useState(initialId || materials[0]?.id || '');
    const [type, setType] = useState<'issue' | 'return' | 'adjustment'>('issue');
    const [price, setPrice] = useState(String(find(materialId)?.lastPrice ?? ''));

    const receive = useAction(receiveStock, t('received'), [
        ...MATERIAL_STOCK,
        ...BOOKS,
        'models',
        'suppliers',
    ]);
    const format = useFormat();
    const { accounts } = useAccountOptions();
    const [payment, setPayment] = useState<'none' | 'paid' | 'credit'>('none');
    const [payAccount, setPayAccount] = useState('');
    const [quantity, setQuantity] = useState('');
    const adjust = useAction(adjustStock, t('adjusted'), MATERIAL_STOCK);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const common = {
            materialId,
            quantity: Number(form.get('quantity')),
            reference: String(form.get('reference')).trim(),
            note: String(form.get('note')).trim(),
        };

        if (mode === 'receive') {
            receive.mutate(
                {
                    ...common,
                    unitPrice: Number(price),
                    payAccountId:
                        payment === 'paid' ? payAccount || accounts[0]?.id : undefined,
                    onCredit: payment === 'credit',
                },
                { onSuccess: onClose },
            );
        } else {
            adjust.mutate({ ...common, type }, { onSuccess: onClose });
        }
    };

    const selected = find(materialId);
    const total = Number(quantity || 0) * Number(price || 0);
    const noSupplier = payment === 'credit' && !selected?.supplierId;

    return (
        <Modal
            open
            onClose={onClose}
            title={t(mode === 'receive' ? 'receiveStock' : 'adjustStock')}
        >
            <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
                <Field label={t('fields.material')} className="sm:col-span-2">
                    <Select
                        value={materialId}
                        onChange={(event) => {
                            setMaterialId(event.target.value);
                            setPrice(String(find(event.target.value)?.lastPrice ?? ''));
                        }}
                    >
                        {materials.map((material) => (
                            <option key={material.id} value={material.id}>
                                {material.code} — {localized(material)}
                            </option>
                        ))}
                    </Select>
                </Field>
                {mode === 'adjust' && (
                    <Field label={t('fields.movementType')}>
                        <Select
                            value={type}
                            onChange={(event) => setType(event.target.value as typeof type)}
                        >
                            <option value="issue">{t('movements.issue')}</option>
                            <option value="return">{t('movements.return')}</option>
                            <option value="adjustment">{t('movements.adjustment')}</option>
                        </Select>
                    </Field>
                )}
                <Field
                    label={`${t('fields.quantity')}${selected ? ` (${t(`units.${selected.unit}`)})` : ''}`}
                    hint={
                        mode === 'adjust' && type === 'adjustment' ? t('adjustmentHint') : undefined
                    }
                >
                    <Input
                        name="quantity"
                        type="number"
                        step="0.001"
                        min={mode === 'adjust' && type === 'adjustment' ? undefined : 0.001}
                        required
                        onChange={(event) => setQuantity(event.target.value)}
                    />
                </Field>
                {mode === 'receive' && (
                    <Field label={t('fields.unitPrice')}>
                        <Input
                            type="number"
                            step="0.0001"
                            min={0}
                            required
                            value={price}
                            onChange={(event) => setPrice(event.target.value)}
                        />
                    </Field>
                )}
                <Field label={t(mode === 'receive' ? 'fields.poNumber' : 'fields.reference')}>
                    <Input name="reference" required={mode === 'receive'} dir="ltr" />
                </Field>
                <Field label={t('fields.note')} className="sm:col-span-2">
                    <Input name="note" />
                </Field>
                {mode === 'receive' && accounts.length > 0 && (
                    <fieldset className="flex flex-col gap-2 sm:col-span-2">
                        <legend className="mb-1 text-xs font-semibold">
                            {t('payment.title')} — {format.money(total)}
                        </legend>
                        {(['none', 'paid', 'credit'] as const).map((value) => (
                            <label key={value} className="flex items-center gap-2 text-sm">
                                <input
                                    type="radio"
                                    name="payment"
                                    checked={payment === value}
                                    onChange={() => setPayment(value)}
                                />
                                {t(`payment.${value}`)}
                            </label>
                        ))}
                        {payment === 'paid' && (
                            <Select
                                aria-label={t('payment.account')}
                                value={payAccount || accounts[0]?.id}
                                onChange={(event) => setPayAccount(event.target.value)}
                            >
                                {accounts.map((account) => (
                                    <option key={account.id} value={account.id}>
                                        {account.name}
                                    </option>
                                ))}
                            </Select>
                        )}
                        {noSupplier && (
                            <p role="alert" className="text-xs text-danger">
                                {t('payment.noSupplier')}
                            </p>
                        )}
                    </fieldset>
                )}
                <div className="sm:col-span-2">
                    <ModalActions
                        onCancel={onClose}
                        submitLabel={t(mode === 'receive' ? 'confirmDelivery' : 'applyMovement')}
                        isLoading={receive.isPending || adjust.isPending}
                        disabled={!materialId || noSupplier}
                    />
                </div>
            </form>
        </Modal>
    );
}
