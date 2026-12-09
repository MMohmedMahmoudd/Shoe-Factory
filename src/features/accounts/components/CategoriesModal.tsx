'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { categorySchema } from '../schemas/accounts.schema';
import { saveCategory } from '../services/accounts.service';
import type { ExpenseCategory } from '../types/accounts.types';

export default function CategoriesModal({
    categories,
    onClose,
}: {
    categories: ExpenseCategory[];
    onClose: () => void;
}) {
    const t = useTranslations('accounts');
    const tc = useTranslations('common');
    const { register, handleSubmit, reset, formState } = useForm({
        resolver: zodResolver(categorySchema),
        defaultValues: { name: '', isIncome: 'false' as 'true' | 'false' },
    });
    const add = useAction(
        (values: { name: string; isIncome: boolean }) =>
            saveCategory({ ...values, isActive: true }),
        tc('saved'),
        ['expense-categories'],
    );
    const toggle = useAction(
        (category: ExpenseCategory) =>
            saveCategory({ ...category, isActive: !category.isActive }, category.id),
        tc('saved'),
        ['expense-categories'],
    );

    return (
        <Modal open onClose={onClose} title={t('categories')} description={t('categoriesHint')}>
            <form
                noValidate
                className="mb-4 flex flex-wrap items-end gap-3"
                onSubmit={handleSubmit((values) =>
                    add.mutate(
                        { name: values.name, isIncome: values.isIncome === 'true' },
                        { onSuccess: () => reset() },
                    ),
                )}
            >
                <Field
                    label={t('fields.name')}
                    error={formState.errors.name ? tc('invalidValue') : undefined}
                    className="min-w-48 flex-1"
                >
                    <Input {...register('name')} />
                </Field>
                <Field label={t('fields.type')}>
                    <Select {...register('isIncome')}>
                        <option value="false">{t('types.expense')}</option>
                        <option value="true">{t('types.income')}</option>
                    </Select>
                </Field>
                <Button type="submit" isLoading={add.isPending}>
                    {tc('add')}
                </Button>
            </form>
            <ul className="divide-y divide-line rounded-md border border-line">
                {categories.map((category) => (
                    <li
                        key={category.id}
                        className="flex items-center justify-between gap-3 px-3 py-2"
                    >
                        <span className={category.isActive ? 'text-sm' : 'text-sm text-subtle'}>
                            {category.name}
                        </span>
                        <span className="flex items-center gap-2">
                            <Badge tone={category.isIncome ? 'success' : 'warning'}>
                                {t(category.isIncome ? 'types.income' : 'types.expense')}
                            </Badge>
                            <Button
                                variant="ghost"
                                size="sm"
                                disabled={toggle.isPending}
                                onClick={() => toggle.mutate(category)}
                            >
                                {t(category.isActive ? 'deactivate' : 'activate')}
                            </Button>
                        </span>
                    </li>
                ))}
            </ul>
        </Modal>
    );
}
