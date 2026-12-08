'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useSettings } from '@/features/settings';
import Field, { Input } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import SizeInputs from '@/shared/components/SizeInputs';
import { useAction } from '@/shared/hooks/useAction';
import { totalPairs, type SizeMap } from '@/shared/lib/sizes';
import { saveTemplate } from '../services/sizeMatrix.service';
import type { SizeTemplate } from '../types/sizeMatrix.types';

/** Creates a template, or edits `template`. `initialRatios` prefills a new one. */
export default function TemplateFormModal({
    template,
    initialRatios = {},
    onClose,
}: {
    template: SizeTemplate | null;
    initialRatios?: SizeMap;
    onClose: () => void;
}) {
    const t = useTranslations('sizeMatrix');
    const tc = useTranslations('common');
    const cartonSize = useSettings().data?.cartonSize;
    const [ratios, setRatios] = useState<SizeMap>(template?.ratios ?? initialRatios);
    const save = useAction(saveTemplate, t('templateSaved'), ['sizeTemplates']);
    const total = totalPairs(ratios);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const nameEn = String(form.get('nameEn')).trim();
        const nameAr = String(form.get('nameAr')).trim();
        if (!nameEn || !nameAr || !total) return;
        save.mutate({ id: template?.id, nameEn, nameAr, ratios }, { onSuccess: onClose });
    };

    return (
        <Modal open onClose={onClose} title={t(template ? 'editTemplate' : 'newTemplate')}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={tc('nameEn')}>
                        <Input
                            name="nameEn"
                            required
                            pattern=".*\S.*"
                            dir="ltr"
                            defaultValue={template?.nameEn}
                        />
                    </Field>
                    <Field label={tc('nameAr')}>
                        <Input
                            name="nameAr"
                            required
                            pattern=".*\S.*"
                            dir="rtl"
                            defaultValue={template?.nameAr}
                        />
                    </Field>
                </div>
                <p className="text-xs font-semibold">{t('pairsInCarton')}</p>
                <SizeInputs value={ratios} onChange={setRatios} />
                <p className="text-xs text-muted">
                    {tc('pairs', { count: total })}
                    {cartonSize && total && total !== cartonSize ? (
                        <span className="text-warning">
                            {' '}
                            — {t('cartonMismatch', { cartonSize })}
                        </span>
                    ) : null}
                </p>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={tc('save')}
                    isLoading={save.isPending}
                    disabled={!total}
                />
            </form>
        </Modal>
    );
}
