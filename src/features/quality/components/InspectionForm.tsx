'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Minus, Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSession } from '@/features/auth';
import { STAGES, type Batch, type Stage } from '@/features/production';
import type { FactorySettings } from '@/features/settings';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import Field, { Input, Select } from '@/shared/components/Field';
import { EmptyState } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { BATCHES } from '@/shared/lib/queries';
import { toWholeNumber } from '@/shared/lib/sizes';
import { predictStatus, recordInspection } from '../services/quality.service';
import { DEFECT_TYPES, type DefectType } from '../types/quality.types';
import { QC_TONES } from './qcTones';

/** The entry fields for one batch; remounted (and so reset) when the batch changes. */
function InspectionFields({
    batch,
    settings,
    inspectorName,
    onSaved,
}: {
    batch: Batch;
    settings: FactorySettings;
    inspectorName: string;
    onSaved: () => void;
}) {
    const t = useTranslations('quality');
    const tStage = useTranslations('production.stages');
    const format = useFormat();
    const record = useAction(recordInspection, t('recorded'), [...BATCHES, 'inspections']);

    const [stage, setStage] = useState<Stage>(batch.stage);
    const [inspected, setInspected] = useState(batch.totalPairs);
    const [defects, setDefects] = useState<Partial<Record<DefectType, number>>>({});
    const [action, setAction] = useState<'' | 'rework' | 'scrap'>('');
    const [note, setNote] = useState('');

    const defective = DEFECT_TYPES.reduce((sum, type) => sum + (defects[type] ?? 0), 0);
    const invalid = inspected < 1 || inspected > batch.totalPairs || defective > inspected;
    const prediction = predictStatus(
        defective,
        inspected,
        settings.qcHoldPercent,
        settings.qcRejectPercent,
    );
    const setCount = (type: DefectType, count: number) =>
        setDefects((current) => ({ ...current, [type]: Math.max(0, count) }));

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        record.mutate(
            {
                batchId: batch.id,
                stage,
                inspectorName: inspectorName.trim(),
                inspectedPairs: inspected,
                defects: DEFECT_TYPES.map((type) => ({ type, count: defects[type] ?? 0 })).filter(
                    (row) => row.count > 0,
                ),
                action: defective > 0 && action ? action : 'none',
                note: note.trim(),
            },
            { onSuccess: onSaved },
        );
    };

    return (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t('fields.stage')}>
                    <Select
                        value={stage}
                        onChange={(event) => setStage(event.target.value as Stage)}
                    >
                        {STAGES.map((value) => (
                            <option key={value} value={value}>
                                {tStage(value)}
                            </option>
                        ))}
                    </Select>
                </Field>
                <Field
                    label={t('fields.inspected')}
                    hint={t('batchPairs', { count: format.number(batch.totalPairs) })}
                >
                    <Input
                        type="number"
                        min={1}
                        max={batch.totalPairs}
                        required
                        value={inspected || ''}
                        onChange={(event) => setInspected(toWholeNumber(event.target.value))}
                    />
                </Field>
            </div>

            <fieldset>
                <legend className="mb-2 flex w-full justify-between text-xs font-semibold">
                    <span>{t('defects')}</span>
                    <span className={defective ? 'text-danger' : 'text-muted'}>
                        {t('totalDefects', { count: format.number(defective) })}
                    </span>
                </legend>
                <div className="divide-y divide-line rounded-md border border-line">
                    {DEFECT_TYPES.map((type) => (
                        <div
                            key={type}
                            className="flex items-center justify-between gap-2 px-3 py-2"
                        >
                            <span className="text-sm">{t(`defectTypes.${type}`)}</span>
                            <div dir="ltr" className="flex items-center gap-1.5">
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    className="w-8 px-0"
                                    aria-label={t('decrease', { type: t(`defectTypes.${type}`) })}
                                    onClick={() => setCount(type, (defects[type] ?? 0) - 1)}
                                >
                                    <Minus className="size-3.5" />
                                </Button>
                                <Input
                                    type="number"
                                    min={0}
                                    aria-label={t(`defectTypes.${type}`)}
                                    className="h-8 w-16 px-1 text-center"
                                    value={defects[type] || ''}
                                    placeholder="0"
                                    onChange={(event) =>
                                        setCount(type, toWholeNumber(event.target.value))
                                    }
                                />
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    className="w-8 px-0"
                                    aria-label={t('increase', { type: t(`defectTypes.${type}`) })}
                                    onClick={() => setCount(type, (defects[type] ?? 0) + 1)}
                                >
                                    <Plus className="size-3.5" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </fieldset>

            {defective > 0 && (
                <Field label={t('fields.action')}>
                    <Select
                        required
                        value={action}
                        onChange={(event) => setAction(event.target.value as typeof action)}
                    >
                        <option value="">{t('chooseAction')}</option>
                        <option value="rework">{t('actions.rework')}</option>
                        <option value="scrap">{t('actions.scrap')}</option>
                    </Select>
                </Field>
            )}
            <Field label={t('fields.note')}>
                <Input value={note} onChange={(event) => setNote(event.target.value)} />
            </Field>

            <p className="flex items-center justify-between gap-2 text-xs text-muted">
                <span>{invalid ? t('invalidCounts') : t('expectedResult')}</span>
                {!invalid && (
                    <Badge tone={QC_TONES[prediction]}>{t(`statuses.${prediction}`)}</Badge>
                )}
            </p>

            <Button
                type="submit"
                isLoading={record.isPending}
                disabled={invalid || !inspectorName.trim() || (defective > 0 && !action)}
            >
                {t('submit')}
            </Button>
        </form>
    );
}

export default function InspectionForm({
    batches,
    settings,
}: {
    batches: Batch[];
    settings: FactorySettings;
}) {
    const t = useTranslations('quality');
    const localized = useLocalized();
    const { data: profile } = useSession();
    const fromUrl = useSearchParams().get('batch') ?? '';

    const [chosenId, setChosenId] = useState('');
    const [typedName, setTypedName] = useState<string | null>(null);
    const [formVersion, setFormVersion] = useState(0);

    const batch =
        batches.find((b) => b.id === chosenId) ??
        batches.find((b) => b.id === fromUrl) ??
        batches[0];
    const inspectorName = typedName ?? (profile?.fullName || profile?.email || '');

    return (
        <Card>
            <CardHeader title={t('formTitle')} description={t('formHint')} />
            {!batch ? (
                <EmptyState message={t('noActiveBatches')} />
            ) : (
                <div className="flex flex-col gap-4 p-5">
                    <Field label={t('fields.batch')}>
                        <Select
                            value={batch.id}
                            onChange={(event) => setChosenId(event.target.value)}
                        >
                            {batches.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.code} —{' '}
                                    {localized({ nameEn: b.modelNameEn, nameAr: b.modelNameAr })}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field label={t('fields.inspector')}>
                        <Input
                            value={inspectorName}
                            onChange={(event) => setTypedName(event.target.value)}
                        />
                    </Field>
                    <InspectionFields
                        key={`${batch.id}-${formVersion}`}
                        batch={batch}
                        settings={settings}
                        inspectorName={inspectorName}
                        onSaved={() => {
                            setChosenId(batch.id);
                            setFormVersion((version) => version + 1);
                        }}
                    />
                </div>
            )}
        </Card>
    );
}
