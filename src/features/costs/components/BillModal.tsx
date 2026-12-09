'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import Field, { Input, Textarea } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { isoDate } from '@/shared/lib/date';
import { BOOKS } from '@/shared/lib/queries';
import { addSupplierBill } from '../services/costs.service';
import type { SupplierBalance } from '../types/costs.types';

export default function BillModal({
    supplier,
    onClose,
}: {
    supplier: SupplierBalance;
    onClose: () => void;
}) {
    const t = useTranslations('costs');
    const add = useAction(addSupplierBill, t('bill.saved'), BOOKS);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        add.mutate(
            {
                supplierId: supplier.supplierId,
                number: String(form.get('number')).trim(),
                amount: Number(form.get('amount')),
                billDate: String(form.get('billDate')),
                dueDate: String(form.get('dueDate')),
                note: String(form.get('note')).trim(),
            },
            { onSuccess: onClose },
        );
    };

    return (
        <Modal open onClose={onClose} title={t('bill.title')} description={supplier.name} size="sm">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Field label={t('bill.number')}>
                    <Input name="number" dir="ltr" />
                </Field>
                <Field label={t('bill.amount')}>
                    <Input name="amount" type="number" step="0.01" min={0.01} required />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                    <Field label={t('bill.billDate')}>
                        <Input
                            name="billDate"
                            type="date"
                            max={isoDate()}
                            defaultValue={isoDate()}
                            required
                        />
                    </Field>
                    <Field label={t('bill.dueDate')}>
                        <Input name="dueDate" type="date" />
                    </Field>
                </div>
                <Field label={t('bill.note')}>
                    <Textarea name="note" />
                </Field>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={t('bill.submit')}
                    isLoading={add.isPending}
                />
            </form>
        </Modal>
    );
}
