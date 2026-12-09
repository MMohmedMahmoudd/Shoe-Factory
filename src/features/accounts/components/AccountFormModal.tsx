'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { BOOKS } from '@/shared/lib/queries';
import { accountSchema } from '../schemas/accounts.schema';
import { saveAccount } from '../services/accounts.service';
import { ACCOUNT_KINDS, type Account, type AccountInput } from '../types/accounts.types';

const EMPTY: AccountInput = { name: '', kind: 'cash', openingBalance: 0, isActive: true };

export default function AccountFormModal({
    account,
    onClose,
}: {
    account: Account | null;
    onClose: () => void;
}) {
    const t = useTranslations('accounts');
    const tc = useTranslations('common');
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(accountSchema),
        defaultValues: account ?? EMPTY,
    });
    const save = useAction(
        (values: AccountInput) => saveAccount(values, account?.id),
        tc('saved'),
        [...BOOKS, 'overview'],
    );
    const error = (name: keyof AccountInput) =>
        formState.errors[name] ? tc('invalidValue') : undefined;

    return (
        <Modal open onClose={onClose} title={t(account ? 'editAccount' : 'newAccount')}>
            <form
                noValidate
                onSubmit={handleSubmit((values) => save.mutate(values, { onSuccess: onClose }))}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t('fields.name')} error={error('name')}>
                        <Input {...register('name')} />
                    </Field>
                    <Field label={t('fields.kind')}>
                        <Select {...register('kind')}>
                            {ACCOUNT_KINDS.map((kind) => (
                                <option key={kind} value={kind}>
                                    {t(`kinds.${kind}`)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field
                        label={t('fields.openingBalance')}
                        error={error('openingBalance')}
                        hint={account ? t('openingLockedHint') : undefined}
                    >
                        <Input type="number" step="0.01" {...register('openingBalance')} />
                    </Field>
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" {...register('isActive')} />
                        {tc('active')}
                    </label>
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
