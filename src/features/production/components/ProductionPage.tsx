'use client';

import { useState } from 'react';
import { Columns3, Table2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSettings } from '@/features/settings';
import { Card, PageHeader } from '@/shared/components/Card';
import { matches, SearchInput, SegmentedControl } from '@/shared/components/Controls';
import { Select } from '@/shared/components/Field';
import { ConfirmModal } from '@/shared/components/Modal';
import { QueryGate } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { useUrlSearch } from '@/shared/hooks/useUrlSearch';
import { useBatches } from '../hooks/useBatches';
import { cancelBatch } from '../services/production.service';
import {
    BATCH_STATUSES,
    PRIORITIES,
    type Batch,
    type BatchStatus,
    type Priority,
} from '../types/production.types';
import BatchDetailModal from './BatchDetailModal';
import BatchTable from './BatchTable';
import CompleteBatchModal from './CompleteBatchModal';
import KanbanBoard from './KanbanBoard';
import { BATCHES, MATERIAL_STOCK } from '@/shared/lib/queries';

export default function ProductionPage() {
    const t = useTranslations('production');
    const tc = useTranslations('common');
    const format = useFormat();
    const localized = useLocalized();
    const batches = useBatches();
    const settings = useSettings();
    const cancel = useAction(cancelBatch, t('cancelled'), [...BATCHES, ...MATERIAL_STOCK]);

    const [view, setView] = useState<'kanban' | 'table'>('kanban');
    const [search, setSearch] = useUrlSearch();
    const [lineId, setLineId] = useState('all');
    const [modelId, setModelId] = useState('all');
    const [priority, setPriority] = useState<'all' | Priority>('all');
    const [chosenStatus, setStatus] = useState<'all' | BatchStatus | null>(null);
    const [detailId, setDetailId] = useState('');
    const [completeId, setCompleteId] = useState('');
    const [cancelling, setCancelling] = useState<Batch | null>(null);

    // A search (e.g. from the header) also looks through closed batches.
    const status = chosenStatus ?? (search ? 'all' : 'active');
    const all = batches.data ?? [];
    const visible = all.filter(
        (batch) =>
            (status === 'all' || batch.status === status) &&
            (lineId === 'all' || batch.lineId === lineId) &&
            (modelId === 'all' || batch.modelId === modelId) &&
            (priority === 'all' || batch.priority === priority) &&
            matches(
                search,
                batch.code,
                batch.sku,
                batch.modelNameEn,
                batch.modelNameAr,
                batch.colorwayNameEn,
                batch.colorwayNameAr,
                batch.leadName,
            ),
    );
    const lines = [...new Map(all.map((b) => [b.lineId, b.lineName]))];
    const models = [
        ...new Map(
            all.map((b) => [
                b.modelId,
                { sku: b.sku, nameEn: b.modelNameEn, nameAr: b.modelNameAr },
            ]),
        ),
    ];
    const detail = all.find((batch) => batch.id === detailId);
    const completing = all.find((batch) => batch.id === completeId);
    const handlers = {
        onDetails: (batch: Batch) => setDetailId(batch.id),
        onComplete: (batch: Batch) => setCompleteId(batch.id),
    };
    const delayDays = settings.data?.stageDelayDays ?? 0;

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                <SegmentedControl
                    label={t('view')}
                    value={view}
                    onChange={setView}
                    options={[
                        {
                            value: 'kanban',
                            label: (
                                <>
                                    <Columns3 className="size-3.5" aria-hidden />
                                    {t('kanban')}
                                </>
                            ),
                        },
                        {
                            value: 'table',
                            label: (
                                <>
                                    <Table2 className="size-3.5" aria-hidden />
                                    {t('table')}
                                </>
                            ),
                        },
                    ]}
                />
            </PageHeader>

            <QueryGate queries={[batches, settings]}>
                <Card className="flex flex-wrap items-center gap-3 p-3">
                    <SearchInput value={search} onChange={setSearch} placeholder={t('search')} />
                    <Select
                        aria-label={t('fields.line')}
                        value={lineId}
                        onChange={(event) => setLineId(event.target.value)}
                        className="h-9 w-40"
                    >
                        <option value="all">{t('allLines')}</option>
                        {lines.map(([id, name]) => (
                            <option key={id} value={id}>
                                {name}
                            </option>
                        ))}
                    </Select>
                    <Select
                        aria-label={t('fields.model')}
                        value={modelId}
                        onChange={(event) => setModelId(event.target.value)}
                        className="h-9 w-52"
                    >
                        <option value="all">{t('allModels')}</option>
                        {models.map(([id, model]) => (
                            <option key={id} value={id}>
                                {model.sku} — {localized(model)}
                            </option>
                        ))}
                    </Select>
                    <SegmentedControl
                        label={t('fields.priority')}
                        value={priority}
                        onChange={setPriority}
                        options={[
                            { value: 'all', label: tc('all') },
                            ...PRIORITIES.map((value) => ({
                                value,
                                label: t(`priorities.${value}`),
                            })),
                        ]}
                    />
                    <SegmentedControl
                        label={t('fields.status')}
                        value={status}
                        onChange={setStatus}
                        options={[
                            ...BATCH_STATUSES.map((value) => ({
                                value,
                                label: t(`statuses.${value}`),
                            })),
                            { value: 'all', label: tc('all') },
                        ]}
                    />
                    <span className="ms-auto text-xs text-muted tabular-nums">
                        {t('summary', {
                            batches: format.number(visible.length),
                            pairs: format.number(visible.reduce((sum, b) => sum + b.totalPairs, 0)),
                        })}
                    </span>
                </Card>

                {view === 'kanban' ? (
                    <KanbanBoard batches={visible} delayDays={delayDays} {...handlers} />
                ) : (
                    <BatchTable batches={visible} delayDays={delayDays} {...handlers} />
                )}
            </QueryGate>

            {detail && (
                <BatchDetailModal
                    batch={detail}
                    onClose={() => setDetailId('')}
                    onCancelBatch={(batch) => {
                        setDetailId('');
                        setCancelling(batch);
                    }}
                />
            )}
            {completing && completing.status === 'active' && (
                <CompleteBatchModal batch={completing} onClose={() => setCompleteId('')} />
            )}
            <ConfirmModal
                open={Boolean(cancelling)}
                onClose={() => setCancelling(null)}
                onConfirm={() => {
                    if (cancelling) {
                        cancel.mutate(cancelling.id, { onSettled: () => setCancelling(null) });
                    }
                }}
                title={t('actions.cancelBatch')}
                message={t(cancelling?.stage === 'cutting' ? 'cancelAtCutting' : 'cancelLater', {
                    code: cancelling?.code ?? '',
                })}
                confirmLabel={t('actions.cancelBatch')}
                isLoading={cancel.isPending}
                danger
            />
        </>
    );
}
