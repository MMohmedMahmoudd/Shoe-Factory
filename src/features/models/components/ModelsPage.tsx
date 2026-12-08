'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Grid3X3, Pencil, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import Badge from '@/shared/components/Badge';
import Button, { buttonClass } from '@/shared/components/Button';
import { Card, PageHeader } from '@/shared/components/Card';
import { matches, SearchInput, SegmentedControl } from '@/shared/components/Controls';
import { ConfirmModal } from '@/shared/components/Modal';
import ShoeImage from '@/shared/components/ShoeImage';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { useUrlSearch } from '@/shared/hooks/useUrlSearch';
import { CATALOG } from '@/shared/lib/queries';
import { cn } from '@/shared/lib/utils';
import { useModels } from '../hooks/useModels';
import { removeModel } from '../services/model.service';
import { MODEL_CATEGORIES, type ModelCategory, type ShoeModel } from '../types/model.types';
import BomCard from './BomCard';
import ColorwaysCard from './ColorwaysCard';
import ModelFormModal from './ModelFormModal';

export default function ModelsPage() {
    const t = useTranslations('models');
    const tc = useTranslations('common');
    const format = useFormat();
    const localized = useLocalized();
    const canEdit = useCan('production');
    const models = useModels();
    const remove = useAction(removeModel, tc('deleted'), CATALOG);

    const [search, setSearch] = useUrlSearch();
    const [category, setCategory] = useState<'all' | ModelCategory>('all');
    const [selectedId, setSelectedId] = useState('');
    const [form, setForm] = useState<ShoeModel | null>(); // undefined: closed, null: new
    const [deleting, setDeleting] = useState<ShoeModel | null>(null);

    const visible = (models.data ?? []).filter(
        (model) =>
            (category === 'all' || model.category === category) &&
            matches(search, model.sku, model.nameEn, model.nameAr),
    );
    const selected = visible.find((model) => model.id === selectedId) ?? visible[0];
    const margin =
        selected && selected.wholesalePrice > 0
            ? ((selected.wholesalePrice - selected.unitCost) / selected.wholesalePrice) * 100
            : null;

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                {canEdit && (
                    <Button onClick={() => setForm(null)}>
                        <Plus className="size-4" />
                        {t('newModel')}
                    </Button>
                )}
            </PageHeader>

            <QueryGate queries={[models]}>
                <div className="flex flex-col items-start gap-4 lg:flex-row">
                    <Card className="w-full shrink-0 lg:w-80">
                        <div className="flex flex-col gap-2.5 border-b border-line p-3">
                            <SearchInput
                                value={search}
                                onChange={setSearch}
                                placeholder={t('search')}
                                className="max-w-none"
                            />
                            <SegmentedControl
                                label={t('fields.category')}
                                value={category}
                                onChange={setCategory}
                                options={[
                                    { value: 'all', label: tc('all') },
                                    ...MODEL_CATEGORIES.map((value) => ({
                                        value,
                                        label: t(`categories.${value}`),
                                    })),
                                ]}
                            />
                        </div>
                        {visible.length === 0 && <EmptyState />}
                        <ul className="flex max-h-[70vh] flex-col gap-1.5 overflow-y-auto p-2">
                            {visible.map((model) => (
                                <li key={model.id}>
                                    <button
                                        type="button"
                                        aria-pressed={model.id === selected?.id}
                                        onClick={() => setSelectedId(model.id)}
                                        className={cn(
                                            'flex w-full cursor-pointer items-center gap-3 rounded-md border p-2.5 text-start hover:bg-surface-2',
                                            model.id === selected?.id
                                                ? 'border-primary ring-1 ring-primary'
                                                : 'border-line',
                                        )}
                                    >
                                        <ShoeImage
                                            src={model.imageUrl}
                                            alt={localized(model)}
                                            className="size-12"
                                        />
                                        <span className="min-w-0 flex-1">
                                            <span className="flex justify-between gap-2 text-xs">
                                                <span dir="ltr" className="font-mono text-accent">
                                                    {model.sku}
                                                </span>
                                                <span className="tabular-nums">
                                                    {format.money(model.unitCost)}
                                                </span>
                                            </span>
                                            <span className="block truncate text-sm font-semibold">
                                                {localized(model)}
                                            </span>
                                            <span className="text-xs text-muted">
                                                {t(`categories.${model.category}`)}{' '}
                                                {!model.isActive && <Badge>{tc('inactive')}</Badge>}
                                            </span>
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </Card>

                    {selected && (
                        <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
                            <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
                                <div className="flex min-w-0 items-center gap-4">
                                    <ShoeImage
                                        src={selected.imageUrl}
                                        alt={localized(selected)}
                                        className="size-16"
                                    />
                                    <div className="min-w-0">
                                        <h2 className="text-xl font-semibold">
                                            {localized(selected)}
                                        </h2>
                                        <p className="flex flex-wrap items-center gap-2 text-xs text-muted">
                                            <span dir="ltr" className="font-mono">
                                                {selected.sku}
                                            </span>
                                            <Badge tone="info">
                                                {t(`categories.${selected.category}`)}
                                            </Badge>
                                            {!selected.isActive && <Badge>{tc('inactive')}</Badge>}
                                        </p>
                                    </div>
                                </div>

                                <dl className="flex flex-wrap gap-6">
                                    <div>
                                        <dt className="text-[11px] font-semibold text-muted uppercase">
                                            {t('fields.wholesalePrice')}
                                        </dt>
                                        <dd className="text-lg font-semibold tabular-nums">
                                            {format.money(selected.wholesalePrice)}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-[11px] font-semibold text-muted uppercase">
                                            {t('materialCost')}
                                        </dt>
                                        <dd className="text-lg font-semibold tabular-nums">
                                            {format.money(selected.unitCost)}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-[11px] font-semibold text-muted uppercase">
                                            {t('grossMargin')}
                                        </dt>
                                        <dd
                                            className={cn(
                                                'text-lg font-semibold tabular-nums',
                                                margin !== null && margin < 0
                                                    ? 'text-danger'
                                                    : 'text-success-fg',
                                            )}
                                        >
                                            {margin === null ? '—' : format.percent(margin)}
                                        </dd>
                                    </div>
                                </dl>

                                <div className="flex w-full flex-wrap gap-2 border-t border-line pt-4">
                                    <Link
                                        href={`/size-matrix?model=${selected.id}`}
                                        className={buttonClass('secondary', 'sm')}
                                    >
                                        <Grid3X3 className="size-4" />
                                        {t('openMatrix')}
                                    </Link>
                                    {canEdit && (
                                        <>
                                            <Button
                                                variant="secondary"
                                                size="sm"
                                                onClick={() => setForm(selected)}
                                            >
                                                <Pencil className="size-4" />
                                                {t('editModel')}
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => setDeleting(selected)}
                                            >
                                                <Trash2 className="size-4" />
                                                {tc('delete')}
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </Card>

                            <BomCard key={selected.id} model={selected} canEdit={canEdit} />
                            <ColorwaysCard
                                key={`colorways-${selected.id}`}
                                model={selected}
                                canEdit={canEdit}
                            />
                        </div>
                    )}
                </div>
            </QueryGate>

            {form !== undefined && (
                <ModelFormModal
                    model={form}
                    onClose={() => setForm(undefined)}
                    onSaved={setSelectedId}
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
                message={t('deleteConfirm', { name: deleting ? localized(deleting) : '' })}
                confirmLabel={tc('delete')}
                isLoading={remove.isPending}
                danger
            />
        </>
    );
}
