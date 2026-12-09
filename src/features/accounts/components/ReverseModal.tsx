'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import Field, { Input } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { BOOKS } from '@/shared/lib/queries';
import { reverseTransaction } from '../services/accounts.service';
import type { LedgerEntry } from '../types/accounts.types';

export default function ReverseModal({
    entry,
    onClose,
}: {
    entry: LedgerEntry;
    onClose: () => void;
}) {
    const t = useTranslations('accounts');
    const [reason, setReason] = useState('');
    const reverse = useAction(reverseTransaction, t('reversed'), [...BOOKS, 'overview']);

    return (
        <Modal
            open
            onClose={onClose}
            title={t('reverseTitle')}
            description={t('reverseHint')}
            size="sm"
        >
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    reverse.mutate({ id: entry.id, reason }, { onSuccess: onClose });
                }}
            >
                <Field label={t('fields.reason')}>
                    <Input value={reason} onChange={(event) => setReason(event.target.value)} />
                </Field>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={t('reverse')}
                    isLoading={reverse.isPending}
                />
            </form>
        </Modal>
    );
}
