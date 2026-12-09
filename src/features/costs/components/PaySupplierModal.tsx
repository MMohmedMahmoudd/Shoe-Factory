'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { QueryGate } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { isoDate } from '@/shared/lib/date';
import { BOOKS } from '@/shared/lib/queries';
import { useActiveAccounts } from '../hooks/useCosts';
import { paySupplier } from '../services/costs.service';
import type { SupplierBalance } from '../types/costs.types';

export default function PaySupplierModal({
    supplier,
    onClose,
}: {
    supplier: SupplierBalance;
    onClose: () => void;
}) {
    const t = useTranslations('costs');
    const format = useFormat();
    const accounts = useActiveAccounts();
    const pay = useAction(paySupplier, t('pay.saved'), BOOKS);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        pay.mutate(
            {
                supplierId: supplier.supplierId,
                accountId: String(form.get('account')),
                amount: Number(form.get('amount')),
                description: String(form.get('description')).trim(),
                date: String(form.get('date')),
            },
            { onSuccess: onClose },
        );
    };

    return (
        <Modal
            open
            onClose={onClose}
            title={t('pay.title')}
            description={`${supplier.name} • ${t('pay.owed', { value: format.money(supplier.owed) })}`}
            size="sm"
        >
            <QueryGate queries={[accounts]}>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <Field label={t('pay.account')}>
                        <Select name="account" required defaultValue="">
                            <option value="" disabled>
                                {t('pay.chooseAccount')}
                            </option>
                            {(accounts.data ?? []).map((account) => (
                                <option key={account.id} value={account.id}>
                                    {account.name}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field label={t('pay.amount')}>
                        <Input
                            name="amount"
                            type="number"
                            step="0.01"
                            min={0.01}
                            max={supplier.owed}
                            defaultValue={supplier.owed}
                            required
                        />
                    </Field>
                    <Field label={t('pay.date')}>
                        <Input
                            name="date"
                            type="date"
                            max={isoDate()}
                            defaultValue={isoDate()}
                            required
                        />
                    </Field>
                    <Field label={t('pay.description')}>
                        <Input name="description" />
                    </Field>
                    <ModalActions
                        onCancel={onClose}
                        submitLabel={t('pay.submit')}
                        isLoading={pay.isPending}
                    />
                </form>
            </QueryGate>
        </Modal>
    );
}
