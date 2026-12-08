'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Plus, Rocket, Save } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import { ColorwayFormModal, useModels } from '@/features/models';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader, PageHeader } from '@/shared/components/Card';
import { controlClass, Select } from '@/shared/components/Field';
import SizeGroupToggle from '@/shared/components/SizeGroupToggle';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { useSizeLabel } from '@/shared/hooks/useSizeLabel';
import { useSizeGroups } from '@/shared/hooks/useSizeGroups';
import { ALL_SIZES, ONE_SIZE, toWholeNumber, totalPairs, type SizeMap } from '@/shared/lib/sizes';
import { cn } from '@/shared/lib/utils';
import { usePlan, useTemplates } from '../hooks/useSizeMatrix';
import { samePlanRow, savePlan, toRatio } from '../services/sizeMatrix.service';
import type { Plan } from '../types/sizeMatrix.types';
import LaunchModal from './LaunchModal';
import TemplateFormModal from './TemplateFormModal';
import TemplatesCard from './TemplatesCard';

export default function SizeMatrixPage() {
    const t = useTranslations('sizeMatrix');
    const tc = useTranslations('common');
    const format = useFormat();
    const localized = useLocalized();
    const router = useRouter();
    const requestedId = useSearchParams().get('model');
    const canEdit = useCan('production');

    const models = useModels();
    const selectable = (models.data ?? []).filter(
        (model) => model.isActive || model.id === requestedId,
    );
    const model = selectable.find((item) => item.id === requestedId) ?? selectable[0];
    const colorways = model?.colorways.filter((colorway) => colorway.isActive) ?? [];
    const saved = usePlan(
        colorways.map((colorway) => colorway.id),
        Boolean(models.data),
    );
    const templates = useTemplates();

    // Unsaved rows by colorway id; kept while switching between models.
    const [draft, setDraft] = useState<Plan>({});
    const [savingTemplate, setSavingTemplate] = useState(false);
    const [addingColorway, setAddingColorway] = useState(false);
    const [launching, setLaunching] = useState(false);

    const plan: Plan = Object.fromEntries(
        colorways.map((colorway) => [
            colorway.id,
            draft[colorway.id] ?? saved.data?.[colorway.id] ?? {},
        ]),
    );
    const dirtyIds = colorways
        .map((colorway) => colorway.id)
        .filter((id) => draft[id] && !samePlanRow(draft[id], saved.data?.[id]));
    const hasUnsaved = Object.keys(draft).length > 0;

    useEffect(() => {
        if (!hasUnsaved) return;
        const warn = (event: BeforeUnloadEvent) => event.preventDefault();
        window.addEventListener('beforeunload', warn);
        return () => window.removeEventListener('beforeunload', warn);
    }, [hasUnsaved]);

    const save = useAction(savePlan, t('planSaved'), ['sizePlan']);
    const handleSave = () => {
        const changes: Plan = Object.fromEntries(dirtyIds.map((id) => [id, draft[id]]));
        save.mutate(changes, {
            onSuccess: () =>
                // Rows edited again while saving stay in the draft.
                setDraft((current) =>
                    Object.fromEntries(
                        Object.entries(current).filter(([id, row]) => changes[id] !== row),
                    ),
                ),
        });
    };

    const groups = useSizeGroups(Object.values(plan));
    const sizeLabel = useSizeLabel();
    const oneSize = Boolean(model?.oneSize);
    const columns = oneSize ? [ONE_SIZE] : groups.sizes;
    const columnTotals: SizeMap = Object.fromEntries(
        ALL_SIZES.map((size) => [
            size,
            colorways.reduce((sum, colorway) => sum + (plan[colorway.id][size] ?? 0), 0),
        ]),
    );
    const grandTotal = totalPairs(columnTotals);

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                {canEdit && (
                    <>
                        {dirtyIds.length > 0 && <Badge tone="warning">{t('unsaved')}</Badge>}
                        <Button
                            variant="secondary"
                            onClick={handleSave}
                            disabled={!dirtyIds.length}
                            isLoading={save.isPending}
                        >
                            <Save className="size-4" />
                            {t('savePlan')}
                        </Button>
                        <Button onClick={() => setLaunching(true)} disabled={!grandTotal}>
                            <Rocket className="size-4" />
                            {t('launch')}
                        </Button>
                    </>
                )}
            </PageHeader>

            <QueryGate queries={[models, saved, templates]}>
                {!model ? (
                    <Card>
                        <EmptyState message={t('noModels')} />
                    </Card>
                ) : (
                    <>
                        {!oneSize && (
                            <TemplatesCard
                                templates={templates.data ?? []}
                                canEdit={canEdit}
                                colorways={colorways.map((colorway) => ({
                                    id: colorway.id,
                                    label: localized(colorway),
                                }))}
                                onApply={(ratios, cartons, colorwayIds, add) =>
                                    setDraft((current) => ({
                                        ...current,
                                        ...Object.fromEntries(
                                            colorwayIds.map((id) => {
                                                const row: SizeMap = add
                                                    ? { ...(current[id] ?? saved.data?.[id]) }
                                                    : {};
                                                for (const [size, ratio] of Object.entries(
                                                    ratios,
                                                )) {
                                                    row[Number(size)] =
                                                        (row[Number(size)] ?? 0) + ratio * cartons;
                                                }
                                                return [id, row];
                                            }),
                                        ),
                                    }))
                                }
                            />
                        )}

                        <Card>
                            <CardHeader title={t('grid')} description={t('gridDescription')}>
                                <div className="flex flex-wrap items-center gap-2">
                                    <Select
                                        aria-label={t('fields.model')}
                                        value={model.id}
                                        onChange={(event) =>
                                            router.replace(
                                                `/size-matrix?model=${event.target.value}`,
                                                { scroll: false },
                                            )
                                        }
                                        className="h-9 w-64"
                                    >
                                        {selectable.map((item) => (
                                            <option key={item.id} value={item.id}>
                                                {item.sku} — {localized(item)}
                                            </option>
                                        ))}
                                    </Select>
                                    {canEdit && (
                                        <>
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => setAddingColorway(true)}
                                            >
                                                <Plus className="size-4" />
                                                {t('addColorway')}
                                            </Button>
                                            {!oneSize && (
                                                <Button
                                                    variant="secondary"
                                                    size="sm"
                                                    onClick={() => setSavingTemplate(true)}
                                                    disabled={!grandTotal}
                                                >
                                                    {t('saveTemplate')}
                                                </Button>
                                            )}
                                        </>
                                    )}
                                </div>
                            </CardHeader>

                            {!oneSize && (
                                <div className="border-b border-line px-5 py-3">
                                    <SizeGroupToggle
                                        selected={groups.selected}
                                        filled={groups.filled}
                                        onToggle={groups.toggle}
                                    />
                                </div>
                            )}

                            {colorways.length === 0 ? (
                                <EmptyState message={t('noColorways')} />
                            ) : (
                                <div dir="ltr">
                                    <Table>
                                        <THead>
                                            <Th>{t('fields.colorway')}</Th>
                                            {columns.map((size) => (
                                                <Th
                                                    key={size}
                                                    className="px-1 text-center font-mono"
                                                >
                                                    {sizeLabel(size)}
                                                </Th>
                                            ))}
                                            <Th className="text-end">{tc('total')}</Th>
                                        </THead>
                                        <TBody>
                                            {colorways.map((colorway) => (
                                                <tr key={colorway.id}>
                                                    <Td className="whitespace-nowrap">
                                                        <span className="flex items-center gap-2 font-semibold">
                                                            <span
                                                                className="size-4 shrink-0 rounded-full border border-subtle"
                                                                style={{
                                                                    backgroundColor:
                                                                        colorway.swatchHex,
                                                                }}
                                                                aria-hidden
                                                            />
                                                            <bdi>{localized(colorway)}</bdi>
                                                        </span>
                                                    </Td>
                                                    {columns.map((size) => (
                                                        <Td key={size} className="px-1 text-center">
                                                            <input
                                                                type="number"
                                                                inputMode="numeric"
                                                                min={0}
                                                                disabled={!canEdit}
                                                                aria-label={`${localized(colorway)} ${sizeLabel(size)}`}
                                                                value={
                                                                    plan[colorway.id][size] || ''
                                                                }
                                                                placeholder="0"
                                                                onChange={(event) => {
                                                                    const pairs = toWholeNumber(
                                                                        event.target.value,
                                                                    );
                                                                    setDraft((current) => ({
                                                                        ...current,
                                                                        [colorway.id]: {
                                                                            ...plan[colorway.id],
                                                                            [size]: pairs,
                                                                        },
                                                                    }));
                                                                }}
                                                                className={cn(
                                                                    controlClass,
                                                                    'h-8 w-14 px-1 text-center font-mono',
                                                                )}
                                                            />
                                                        </Td>
                                                    ))}
                                                    <Td className="bg-surface-2 text-end font-semibold tabular-nums">
                                                        {format.number(
                                                            totalPairs(plan[colorway.id]),
                                                        )}
                                                    </Td>
                                                </tr>
                                            ))}
                                        </TBody>
                                        <tfoot>
                                            <tr className="border-t border-line bg-surface-2">
                                                <Th scope="row">{tc('total')}</Th>
                                                {columns.map((size) => (
                                                    <Td
                                                        key={size}
                                                        className="px-1 text-center font-semibold tabular-nums"
                                                    >
                                                        {format.number(columnTotals[size])}
                                                    </Td>
                                                ))}
                                                <Td className="text-end font-bold tabular-nums">
                                                    {format.number(grandTotal)}
                                                </Td>
                                            </tr>
                                        </tfoot>
                                    </Table>
                                </div>
                            )}
                        </Card>
                    </>
                )}
            </QueryGate>

            {savingTemplate && (
                <TemplateFormModal
                    template={null}
                    initialRatios={toRatio(columnTotals)}
                    onClose={() => setSavingTemplate(false)}
                />
            )}
            {addingColorway && model && (
                <ColorwayFormModal
                    modelId={model.id}
                    colorway={null}
                    onClose={() => setAddingColorway(false)}
                />
            )}
            {launching && (
                <LaunchModal
                    colorways={colorways}
                    plan={plan}
                    onLaunched={(ids) =>
                        setDraft((current) =>
                            Object.fromEntries(
                                Object.entries(current).filter(([id]) => !ids.includes(id)),
                            ),
                        )
                    }
                    onClose={() => setLaunching(false)}
                />
            )}
        </>
    );
}
