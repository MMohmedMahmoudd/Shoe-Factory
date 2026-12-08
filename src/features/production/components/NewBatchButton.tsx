'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import Button from '@/shared/components/Button';
import NewBatchModal from './NewBatchModal';

export default function NewBatchButton() {
    const t = useTranslations('production');
    const canCreate = useCan('production');
    const [open, setOpen] = useState(false);

    if (!canCreate) return null;

    return (
        <>
            <Button
                size="sm"
                className="h-9"
                onClick={() => setOpen(true)}
                aria-label={t('newBatch')}
            >
                <Plus className="size-4" aria-hidden />
                <span className="hidden md:inline">{t('newBatch')}</span>
            </Button>
            {open && <NewBatchModal onClose={() => setOpen(false)} />}
        </>
    );
}
