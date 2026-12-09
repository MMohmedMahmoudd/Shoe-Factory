'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { isoDate } from '@/shared/lib/date';
import { BOOKS } from '@/shared/lib/queries';
import { transferSchema } from '../schemas/accounts.schema';
import { transferFunds } from '../services/accounts.service';
import type { Account } from '../types/accounts.types';

type Values = {
    fromId: string;
    toId: string;
    amount: number;
    date: string;
    description: string;
};

export default function TransferModal({
    accounts,
    onClose,
}: {
    accounts: Account[];
    onClose: () => void;
}) {
    const t = useTranslations('accounts');
    const tc = useTranslations('common');
    const active = accounts.filter((account) => account.isActive);
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(transferSchema),
        defaultValues: {
            fromId: active[0]?.id ?? '',
            toId: active[1]?.id ?? '',
            amount: 0,
            date: isoDate(),
            description: '',
        },
    });
    const save = useAction((values: Values) => transferFunds(values), tc('saved'), [
        ...BOOKS,
        'overview',
    ]);
    const error = (name: keyof Values) => (formState.errors[name] ? tc('invalidValue') : undefined);
    const choices = active.map((account) => (
        <option key={account.id} value={account.id}>
            {account.name}
        </option>
    ));

    return (
        <Modal open onClose={onClose} title={t('newTransfer')}>
            <form
                noValidate
                onSubmit={handleSubmit((values) => save.mutate(values, { onSuccess: onClose }))}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t('fields.from')} error={error('fromId')}>
                        <Select {...register('fromId')}>{choices}</Select>
                    </Field>
                    <Field label={t('fields.to')} error={error('toId')}>
                        <Select {...register('toId')}>{choices}</Select>
                    </Field>
                    <Field label={t('fields.amount')} error={error('amount')}>
                        <Input type="number" min={0} step="0.01" {...register('amount')} />
                    </Field>
                    <Field label={t('fields.date')} error={error('date')}>
                        <Input type="date" max={isoDate()} {...register('date')} />
                    </Field>
                    <Field label={t('fields.description')} className="sm:col-span-2">
                        <Input {...register('description')} />
                    </Field>
                </div>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={t('transfer')}
                    isLoading={save.isPending}
                />
            </form>
        </Modal>
    );
}
