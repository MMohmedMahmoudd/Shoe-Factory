'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { isoDate } from '@/shared/lib/date';
import { BOOKS } from '@/shared/lib/queries';
import { entrySchema } from '../schemas/accounts.schema';
import { addExpense, addIncome } from '../services/accounts.service';
import type { Account, ExpenseCategory } from '../types/accounts.types';

type Values = {
    accountId: string;
    categoryId: string;
    amount: number;
    date: string;
    description: string;
};

/** One form for both an expense (money out) and other income (money in). */
export default function EntryModal({
    kind,
    accounts,
    categories,
    onClose,
}: {
    kind: 'expense' | 'income';
    accounts: Account[];
    categories: ExpenseCategory[];
    onClose: () => void;
}) {
    const t = useTranslations('accounts');
    const tc = useTranslations('common');
    const options = categories.filter(
        (category) => category.isActive && category.isIncome === (kind === 'income'),
    );
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(entrySchema),
        defaultValues: {
            accountId: accounts.find((account) => account.isActive)?.id ?? '',
            categoryId: options[0]?.id ?? '',
            amount: 0,
            date: isoDate(),
            description: '',
        },
    });
    const save = useAction(
        (values: Values) => (kind === 'expense' ? addExpense(values) : addIncome(values)),
        tc('saved'),
        [...BOOKS, 'overview'],
    );
    const error = (name: keyof Values) => (formState.errors[name] ? tc('invalidValue') : undefined);

    return (
        <Modal open onClose={onClose} title={t(kind === 'expense' ? 'newExpense' : 'newIncome')}>
            <form
                noValidate
                onSubmit={handleSubmit((values) => save.mutate(values, { onSuccess: onClose }))}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t('fields.account')} error={error('accountId')}>
                        <Select {...register('accountId')}>
                            {accounts
                                .filter((account) => account.isActive)
                                .map((account) => (
                                    <option key={account.id} value={account.id}>
                                        {account.name}
                                    </option>
                                ))}
                        </Select>
                    </Field>
                    <Field label={t('fields.category')} error={error('categoryId')}>
                        <Select {...register('categoryId')}>
                            {options.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </Select>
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
                    submitLabel={tc('save')}
                    isLoading={save.isPending}
                />
            </form>
        </Modal>
    );
}
