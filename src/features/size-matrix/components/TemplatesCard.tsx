'use client';

import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import { Input, Select } from '@/shared/components/Field';
import { ConfirmModal } from '@/shared/components/Modal';
import { EmptyState } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { fromSizeMap, toWholeNumber, totalPairs, type SizeMap } from '@/shared/lib/sizes';
import { removeTemplate } from '../services/sizeMatrix.service';
import type { SizeTemplate } from '../types/sizeMatrix.types';
import TemplateFormModal from './TemplateFormModal';

const ratioLabel = (ratios: SizeMap) =>
    fromSizeMap(ratios)
        .map((cell) => `${cell.size}:${cell.pairs}`)
        .join(' • ');

export default function TemplatesCard({
    templates,
    canEdit,
    colorways,
    onApply,
}: {
    templates: SizeTemplate[];
    canEdit: boolean;
    colorways: { id: string; label: string }[];
    onApply: (ratios: SizeMap, cartons: number, colorwayIds: string[], add: boolean) => void;
}) {
    const t = useTranslations('sizeMatrix');
    const tc = useTranslations('common');
    const localized = useLocalized();
    const remove = useAction(removeTemplate, tc('deleted'), ['sizeTemplates']);
    const [cartons, setCartons] = useState(10);
    const [deleting, setDeleting] = useState<SizeTemplate | null>(null);
    const [form, setForm] = useState<SizeTemplate | null>(); // undefined: closed, null: new
    const [target, setTarget] = useState(''); // '' is every colorway
    const [add, setAdd] = useState(false);
    // A target from another model falls back to every colorway.
    const chosen = colorways.some((item) => item.id === target) ? target : '';
    const targetIds = chosen ? [chosen] : colorways.map((item) => item.id);

    return (
        <Card>
            <CardHeader title={t('templates')} description={t('templatesDescription')}>
                {canEdit && (
                    <div className="flex flex-wrap items-center gap-3">
                        <label className="flex items-center gap-2 text-xs font-semibold">
                            {t('cartonsPerColorway')}
                            <Input
                                type="number"
                                min={1}
                                value={cartons || ''}
                                onChange={(event) => setCartons(toWholeNumber(event.target.value))}
                                className="h-8 w-20"
                            />
                        </label>
                        <Select
                            aria-label={t('applyTo')}
                            value={chosen}
                            onChange={(event) => setTarget(event.target.value)}
                            className="h-8 w-44 text-xs"
                        >
                            <option value="">{t('allColorways')}</option>
                            {colorways.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.label}
                                </option>
                            ))}
                        </Select>
                        <label className="flex items-center gap-2 text-xs">
                            <input
                                type="checkbox"
                                checked={add}
                                onChange={(event) => setAdd(event.target.checked)}
                            />
                            {t('addToExisting')}
                        </label>
                        <Button variant="secondary" size="sm" onClick={() => setForm(null)}>
                            <Plus className="size-4" />
                            {t('newTemplate')}
                        </Button>
                    </div>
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
                                    disabled={!targetIds.length || cartons < 1}
                                    onClick={() =>
                                        onApply(template.ratios, cartons, targetIds, add)
                                    }
                                >
                                    {t('apply')}
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="ms-auto"
                                    aria-label={`${tc('edit')} — ${localized(template)}`}
                                    onClick={() => setForm(template)}
                                >
                                    <Pencil className="size-4" />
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

            {form !== undefined && (
                <TemplateFormModal template={form} onClose={() => setForm(undefined)} />
            )}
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
