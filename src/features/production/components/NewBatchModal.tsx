'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useMaterials } from '@/features/materials';
import { useModels, type ShoeModel } from '@/features/models';
import { useLines } from '@/features/settings';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import SizeInputs from '@/shared/components/SizeInputs';
import { QueryGate } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { BATCHES, MATERIAL_STOCK } from '@/shared/lib/queries';
import { addDays, isoDate } from '@/shared/lib/date';
import { fitSizes, fromSizeMap, totalPairs, type SizeMap } from '@/shared/lib/sizes';
import { cn } from '@/shared/lib/utils';
import { createBatch } from '../services/production.service';
import { PRIORITIES, type Priority } from '../types/production.types';

/** Material needed for the batch against what is in stock. */
function MaterialPreview({ model, pairs }: { model: ShoeModel; pairs: number }) {
    const t = useTranslations('production.form');
    const tUnit = useTranslations('materials.units');
    const format = useFormat();
    const localized = useLocalized();
    const materials = useMaterials();

    if (model.bom.length === 0) return <p className="text-xs text-warning-fg">{t('noBom')}</p>;

    const needed = new Map<string, { perPair: number; item: ShoeModel['bom'][number] }>();
    model.bom.forEach((item) => {
        const perPair = (needed.get(item.materialId)?.perPair ?? 0) + item.qtyPerPair;
        needed.set(item.materialId, { perPair, item });
    });

    return (
        <ul className="divide-y divide-line rounded-md border border-line text-xs">
            {[...needed].map(([materialId, { perPair, item }]) => {
                const required = Math.round(perPair * pairs * 1000) / 1000;
                const available = materials.data?.find((m) => m.id === materialId)?.stockQty;
                const short = available !== undefined && available < required;
                return (
                    <li key={materialId} className="flex justify-between gap-3 px-3 py-2">
                        <span className="min-w-0 truncate">
                            {localized({
                                nameEn: item.materialNameEn,
                                nameAr: item.materialNameAr,
                            })}
                        </span>
                        <span
                            className={cn(
                                'shrink-0 tabular-nums',
                                short ? 'font-semibold text-danger-fg' : 'text-muted',
                            )}
                        >
                            {t('requiredOfAvailable', {
                                required: format.number(required),
                                available: available === undefined ? '…' : format.number(available),
                                unit: tUnit(item.unit),
                            })}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}

export default function NewBatchModal({ onClose }: { onClose: () => void }) {
    const t = useTranslations('production');
    const format = useFormat();
    const localized = useLocalized();
    const models = useModels();
    const lines = useLines();
    const create = useAction(createBatch, t('created'), [...BATCHES, ...MATERIAL_STOCK]);

    const [modelId, setModelId] = useState('');
    const [colorwayId, setColorwayId] = useState('');
    const [lineId, setLineId] = useState('');
    const [sizes, setSizes] = useState<SizeMap>({});
    const [dueDate, setDueDate] = useState(() => isoDate(addDays(7)));
    const [priority, setPriority] = useState<Priority>('normal');
    const [leadName, setLeadName] = useState('');
    const [issueMaterials, setIssueMaterials] = useState(true);

    const activeModels = (models.data ?? []).filter(
        (model) => model.isActive && model.colorways.some((colorway) => colorway.isActive),
    );
    const model = activeModels.find((m) => m.id === modelId) ?? activeModels[0];
    const colorways = model?.colorways.filter((colorway) => colorway.isActive) ?? [];
    const colorway = colorways.find((c) => c.id === colorwayId) ?? colorways[0];
    const activeLines = (lines.data ?? []).filter((line) => line.isActive);
    const line = activeLines.find((l) => l.id === lineId) ?? activeLines[0];
    const oneSize = Boolean(model?.oneSize);
    const fitted = fitSizes(sizes, oneSize);
    const pairs = totalPairs(fitted);

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        if (!colorway || !line) return;
        create.mutate(
            {
                colorwayId: colorway.id,
                lineId: line.id,
                sizes: fromSizeMap(fitted),
                dueDate,
                priority,
                leadName: leadName.trim(),
                issueMaterials,
            },
            { onSuccess: onClose },
        );
    };

    return (
        <Modal
            open
            onClose={onClose}
            title={t('newBatch')}
            description={t('newBatchHint')}
            size="lg"
        >
            <QueryGate queries={[models, lines]}>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    {!model && <p className="text-sm text-warning-fg">{t('form.noModels')}</p>}
                    {!line && <p className="text-sm text-warning-fg">{t('form.noLines')}</p>}
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label={t('fields.model')}>
                            <Select
                                value={model?.id ?? ''}
                                onChange={(event) => {
                                    setModelId(event.target.value);
                                    setColorwayId('');
                                }}
                            >
                                {activeModels.map((m) => (
                                    <option key={m.id} value={m.id}>
                                        {m.sku} — {localized(m)}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <Field label={t('fields.colorway')}>
                            <Select
                                value={colorway?.id ?? ''}
                                onChange={(event) => setColorwayId(event.target.value)}
                            >
                                {colorways.map((c) => (
                                    <option key={c.id} value={c.id}>
                                        {localized(c)}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <Field label={t('fields.line')}>
                            <Select
                                value={line?.id ?? ''}
                                onChange={(event) => setLineId(event.target.value)}
                            >
                                {activeLines.map((l) => (
                                    <option key={l.id} value={l.id}>
                                        {l.name}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <Field label={t('fields.dueDate')}>
                            <Input
                                type="date"
                                required
                                min={isoDate()}
                                value={dueDate}
                                onChange={(event) => setDueDate(event.target.value)}
                            />
                        </Field>
                        <Field label={t('fields.priority')}>
                            <Select
                                value={priority}
                                onChange={(event) => setPriority(event.target.value as Priority)}
                            >
                                {PRIORITIES.map((value) => (
                                    <option key={value} value={value}>
                                        {t(`priorities.${value}`)}
                                    </option>
                                ))}
                            </Select>
                        </Field>
                        <Field label={t('fields.lead')}>
                            <Input
                                value={leadName}
                                onChange={(event) => setLeadName(event.target.value)}
                            />
                        </Field>
                    </div>

                    <fieldset className="flex flex-col gap-2">
                        <legend className="mb-2 text-xs font-semibold">
                            {t('form.pairsPerSize', { total: format.number(pairs) })}
                        </legend>
                        <SizeInputs value={fitted} onChange={setSizes} oneSize={oneSize} />
                    </fieldset>

                    <label className="flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            checked={issueMaterials}
                            onChange={(event) => setIssueMaterials(event.target.checked)}
                        />
                        {t('form.issueMaterials')}
                    </label>
                    {issueMaterials && model && pairs > 0 && (
                        <MaterialPreview model={model} pairs={pairs} />
                    )}

                    <ModalActions
                        onCancel={onClose}
                        submitLabel={t('form.submit')}
                        isLoading={create.isPending}
                        disabled={!colorway || !line || pairs === 0}
                    />
                </form>
            </QueryGate>
        </Modal>
    );
}
