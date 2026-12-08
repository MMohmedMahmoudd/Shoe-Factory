'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { isoDate } from '@/shared/lib/date';
import { recordPayment } from '../services/order.service';
import { PAYMENT_METHODS, type Order, type PaymentMethod } from '../types/order.types';

export default function PaymentModal({
    order,
    balance,
    onClose,
}: {
    order: Order;
    balance: number;
    onClose: () => void;
}) {
    const t = useTranslations('orders');
    const format = useFormat();
    const record = useAction(recordPayment, t('paymentRecorded'), ['payments']);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        record.mutate(
            {
                orderId: order.id,
                amount: Number(form.get('amount')),
                method: String(form.get('method')) as PaymentMethod,
                reference: String(form.get('reference')).trim(),
                paidOn: String(form.get('paidOn')),
            },
            { onSuccess: onClose },
        );
    };

    return (
        <Modal
            open
            onClose={onClose}
            title={t('recordPayment')}
            description={`${order.code} • ${t('balanceDue', { value: format.money(balance) })}`}
            size="sm"
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Field label={t('fields.amount')}>
                    <Input
                        name="amount"
                        type="number"
                        step="0.01"
                        min={0.01}
                        max={balance}
                        defaultValue={balance}
                        required
                    />
                </Field>
                <Field label={t('fields.method')}>
                    <Select name="method">
                        {PAYMENT_METHODS.map((method) => (
                            <option key={method} value={method}>
                                {t(`methods.${method}`)}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field label={t('fields.reference')}>
                    <Input name="reference" dir="ltr" />
                </Field>
                <Field label={t('fields.paidOn')}>
                    <Input name="paidOn" type="date" defaultValue={isoDate()} required />
                </Field>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={t('recordPayment')}
                    isLoading={record.isPending}
                />
            </form>
        </Modal>
    );
}
