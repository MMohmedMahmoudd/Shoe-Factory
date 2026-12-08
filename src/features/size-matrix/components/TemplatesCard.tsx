'use client';

import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import Field, { Input } from '@/shared/components/Field';
import Modal, { ConfirmModal, ModalActions } from '@/shared/components/Modal';
import { EmptyState } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { fromSizeMap, toWholeNumber, totalPairs, type SizeMap } from '@/shared/lib/sizes';
import { createTemplate, removeTemplate } from '../services/sizeMatrix.service';
import type { SizeTemplate } from '../types/sizeMatrix.types';

const ratioLabel = (ratios: SizeMap) =>
    fromSizeMap(ratios)
        .map((cell) => `${cell.size}:${cell.pairs}`)
        .join(' • ');

export function SaveTemplateModal({ ratios, onClose }: { ratios: SizeMap; onClose: () => void }) {
    const t = useTranslations('sizeMatrix');
    const tc = useTranslations('common');
    const save = useAction(createTemplate, t('templateSaved'), ['sizeTemplates']);

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const nameEn = String(form.get('nameEn')).trim();
        const nameAr = String(form.get('nameAr')).trim();
        if (nameEn && nameAr) save.mutate({ nameEn, nameAr, ratios }, { onSuccess: onClose });
    };

    return (
        <Modal open onClose={onClose} title={t('saveTemplate')} size="sm">
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <p dir="ltr" className="rounded-md bg-surface-2 p-3 font-mono text-xs">
                    {ratioLabel(ratios)}
                </p>
                <Field label={tc('nameEn')}>
                    <Input name="nameEn" required pattern=".*\S.*" dir="ltr" />
                </Field>
                <Field label={tc('nameAr')}>
                    <Input name="nameAr" required pattern=".*\S.*" dir="rtl" />
                </Field>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={tc('save')}
                    isLoading={save.isPending}
                />
            </form>
        </Modal>
    );
}

export default function TemplatesCard({
    templates,
    canEdit,
    canApply,
    onApply,
}: {
    templates: SizeTemplate[];
    canEdit: boolean;
    canApply: boolean;
    onApply: (ratios: SizeMap, cartons: number) => void;
}) {
    const t = useTranslations('sizeMatrix');
    const tc = useTranslations('common');
    const localized = useLocalized();
    const remove = useAction(removeTemplate, tc('deleted'), ['sizeTemplates']);
    const [cartons, setCartons] = useState(10);
    const [deleting, setDeleting] = useState<SizeTemplate | null>(null);

    return (
        <Card>
            <CardHeader title={t('templates')} description={t('templatesDescription')}>
                {canEdit && (
                    <label className="flex items-center gap-2 text-xs font-semibold">
                        {t('cartonsPerColorway')}
                        <Input
                            type="number"
                            min={1}
                            value={cartons || ''}
                            onChange={(event) => setCartons(toWholeNumber(event.target.value))}
                            className="h-8 w-24"
                        />
                    </label>
                )}
            </CardHeader>

            {templates.length === 0 && <EmptyState message={t('noTemplates')} />}
            <ul className="grid gap-3 p-4 md:grid-cols-2 xl:grid-cols-3">
                {templates.map((template) => (
                    <li
                        key={template.id}
                        className="flex flex-col gap-2 rounded-md border border-line p-3"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold">{localized(template)}</p>
                            <span className="shrink-0 text-xs text-muted">
                                {tc('pairs', { count: totalPairs(template.ratios) })}
                            </span>
                        </div>
                        <p dir="ltr" className="font-mono text-xs text-muted">
                            {ratioLabel(template.ratios)}
                        </p>
                        {canEdit && (
                            <div className="mt-auto flex justify-between gap-2 pt-1">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    disabled={!canApply || cartons < 1}
                                    onClick={() => onApply(template.ratios, cartons)}
                                >
                                    {t('apply')}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    aria-label={`${tc('delete')} — ${localized(template)}`}
                                    onClick={() => setDeleting(template)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        )}
                    </li>
                ))}
            </ul>

            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={() => {
                    if (deleting)
                        remove.mutate(deleting.id, { onSettled: () => setDeleting(null) });
                }}
                title={tc('delete')}
                message={t('deleteTemplateConfirm', {
                    name: deleting ? localized(deleting) : '',
                })}
                confirmLabel={tc('delete')}
                isLoading={remove.isPending}
                danger
            />
        </Card>
    );
}
