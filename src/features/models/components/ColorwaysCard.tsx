'use client';

import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import ColorSwatch from '@/shared/components/ColorSwatch';
import { ConfirmModal } from '@/shared/components/Modal';
import { EmptyState } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { removeColorway } from '../services/model.service';
import type { Colorway, ShoeModel } from '../types/model.types';
import ColorwayFormModal from './ColorwayFormModal';
import { CATALOG } from '@/shared/lib/queries';

export default function ColorwaysCard({ model, canEdit }: { model: ShoeModel; canEdit: boolean }) {
    const t = useTranslations('models');
    const tc = useTranslations('common');
    const localized = useLocalized();
    const remove = useAction(removeColorway, tc('deleted'), CATALOG);
    const [form, setForm] = useState<Colorway | null>(); // undefined: closed, null: new
    const [deleting, setDeleting] = useState<Colorway | null>(null);

    return (
        <Card>
            <CardHeader title={t('colorways')}>
                {canEdit && (
                    <Button variant="secondary" size="sm" onClick={() => setForm(null)}>
                        <Plus className="size-4" />
                        {t('newColorway')}
                    </Button>
                )}
            </CardHeader>

            {model.colorways.length === 0 && <EmptyState message={t('emptyColorways')} />}
            <ul className="divide-y divide-line">
                {model.colorways.map((colorway) => (
                    <li key={colorway.id} className="flex items-center gap-3 px-5 py-3">
                        {colorway.colors.length ? (
                            <span className="flex shrink-0 -space-x-1.5" dir="ltr">
                                {colorway.colors.map((name) => (
                                    <ColorSwatch key={name} name={name} className="size-5" />
                                ))}
                            </span>
                        ) : (
                            <span
                                className="size-5 shrink-0 rounded-full border border-subtle"
                                style={{ backgroundColor: colorway.swatchHex }}
                                aria-hidden
                            />
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold">
                                {localized(colorway)}{' '}
                                {!colorway.isActive && <Badge>{tc('inactive')}</Badge>}
                            </p>
                            <p className="text-xs text-muted">
                                {t('fields.rackLocation')}:{' '}
                                <span dir="ltr">{colorway.rackLocation || '—'}</span>
                                {' • '}
                                {t('fields.ean13')}:{' '}
                                <span dir="ltr" className="font-mono">
                                    {colorway.ean13 || '—'}
                                </span>
                            </p>
                        </div>
                        {canEdit && (
                            <>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    aria-label={`${tc('edit')} — ${localized(colorway)}`}
                                    onClick={() => setForm(colorway)}
                                >
                                    <Pencil className="size-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    aria-label={`${tc('delete')} — ${localized(colorway)}`}
                                    onClick={() => setDeleting(colorway)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </>
                        )}
                    </li>
                ))}
            </ul>

            {form !== undefined && (
                <ColorwayFormModal
                    modelId={model.id}
                    colorway={form}
                    onClose={() => setForm(undefined)}
                />
            )}
            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={() => {
                    if (deleting)
                        remove.mutate(deleting.id, { onSettled: () => setDeleting(null) });
                }}
                title={tc('delete')}
                message={t('deleteColorwayConfirm', {
                    name: deleting ? localized(deleting) : '',
                })}
                confirmLabel={tc('delete')}
                isLoading={remove.isPending}
                danger
            />
        </Card>
    );
}
