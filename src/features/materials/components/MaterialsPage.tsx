'use client';

import { useState } from 'react';
import { ArrowLeftRight, PackagePlus, Pencil, Plus, Trash2, Truck } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import Badge, { type Tone } from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, PageHeader } from '@/shared/components/Card';
import { matches, SearchInput, SegmentedControl } from '@/shared/components/Controls';
import { Select } from '@/shared/components/Field';
import { ConfirmModal } from '@/shared/components/Modal';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { useUrlSearch } from '@/shared/hooks/useUrlSearch';
import { MATERIAL_STOCK } from '@/shared/lib/queries';
import { cn } from '@/shared/lib/utils';
import { useMaterials, useSuppliers } from '../hooks/useMaterials';
import { removeMaterial, stockStatus, type StockStatus } from '../services/material.service';
import { MATERIAL_CATEGORIES, type Material, type MaterialCategory } from '../types/material.types';
import MaterialFormModal from './MaterialFormModal';
import MovementLog from './MovementLog';
import StockModal, { type StockMode } from './StockModal';
import SuppliersModal from './SuppliersModal';

const TONES: Record<StockStatus, Tone> = { ok: 'success', low: 'warning', critical: 'danger' };

export default function MaterialsPage() {
    const t = useTranslations('materials');
    const tc = useTranslations('common');
    const format = useFormat();
    const localized = useLocalized();
    const canEdit = useCan('warehouse');
    const materials = useMaterials();
    const suppliers = useSuppliers();
    const remove = useAction(removeMaterial, tc('deleted'), [...MATERIAL_STOCK, 'models']);

    const [search, setSearch] = useUrlSearch();
    const [category, setCategory] = useState<'all' | MaterialCategory>('all');
    const [supplierId, setSupplierId] = useState('all');
    const [lowOnly, setLowOnly] = useState(false);
    const [selectedId, setSelectedId] = useState('');
    const [form, setForm] = useState<Material | null>(); // undefined: closed, null: new
    const [stock, setStock] = useState<StockMode | null>(null);
    const [showSuppliers, setShowSuppliers] = useState(false);
    const [deleting, setDeleting] = useState<Material | null>(null);

    const all = materials.data ?? [];
    const visible = all.filter(
        (material) =>
            (category === 'all' || material.category === category) &&
            (supplierId === 'all' || material.supplierId === supplierId) &&
            (!lowOnly || stockStatus(material) !== 'ok') &&
            matches(search, material.code, material.nameEn, material.nameAr, material.supplierName),
    );
    const selected = all.find((material) => material.id === selectedId);
    const stockValue = visible.reduce((sum, m) => sum + m.stockQty * m.lastPrice, 0);

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                <Button variant="secondary" onClick={() => setShowSuppliers(true)}>
                    <Truck className="size-4" />
                    {t('suppliers')}
                </Button>
                {canEdit && (
                    <>
                        <Button variant="secondary" onClick={() => setForm(null)}>
                            <Plus className="size-4" />
                            {t('newMaterial')}
                        </Button>
                        <Button onClick={() => setStock('receive')} disabled={!all.length}>
                            <PackagePlus className="size-4" />
                            {t('receiveStock')}
                        </Button>
                    </>
                )}
            </PageHeader>

            <QueryGate queries={[materials, suppliers]}>
                <Card className="flex flex-wrap items-center gap-3 p-3">
                    <SearchInput value={search} onChange={setSearch} placeholder={t('search')} />
                    <SegmentedControl
                        label={t('fields.category')}
                        value={category}
                        onChange={setCategory}
                        options={[
                            { value: 'all', label: tc('all') },
                            ...MATERIAL_CATEGORIES.map((value) => ({
                                value,
                                label: t(`categories.${value}`),
                            })),
                        ]}
                    />
                    <Select
                        aria-label={t('fields.supplier')}
                        value={supplierId}
                        onChange={(event) => setSupplierId(event.target.value)}
                        className="h-9 w-48"
                    >
                        <option value="all">{t('allSuppliers')}</option>
                        {suppliers.data?.map((supplier) => (
                            <option key={supplier.id} value={supplier.id}>
                                {supplier.name}
                            </option>
                        ))}
                    </Select>
                    <label className="flex items-center gap-2 text-xs font-semibold">
                        <input
                            type="checkbox"
                            checked={lowOnly}
                            onChange={(event) => setLowOnly(event.target.checked)}
                        />
                        {t('lowOnly')}
                    </label>
                    <span className="ms-auto text-xs text-muted">
                        {t('stockValue', { value: format.money(stockValue) })}
                    </span>
                </Card>

                <div className="flex flex-col items-start gap-4 lg:flex-row">
                    <Card className="w-full min-w-0 flex-1">
                        <Table>
                            <THead>
                                <Th>{t('fields.code')}</Th>
                                <Th>{t('fields.material')}</Th>
                                <Th>{t('fields.supplier')}</Th>
                                <Th className="text-end">{t('fields.stock')}</Th>
                                <Th className="text-end">{t('fields.reorderLevel')}</Th>
                                <Th>{tc('status')}</Th>
                                <Th className="text-end">{t('fields.unitPrice')}</Th>
                                {canEdit && <Th className="text-end">{tc('actions')}</Th>}
                            </THead>
                            <TBody>
                                {visible.map((material) => {
                                    const status = stockStatus(material);
                                    const unit = t(`units.${material.unit}`);
                                    return (
                                        <tr
                                            key={material.id}
                                            onClick={() => setSelectedId(material.id)}
                                            className={cn(
                                                'cursor-pointer hover:bg-surface-2',
                                                material.id === selectedId && 'bg-surface-2',
                                            )}
                                        >
                                            <Td>
                                                <button
                                                    type="button"
                                                    dir="ltr"
                                                    className="cursor-pointer font-mono text-xs font-semibold text-accent"
                                                >
                                                    {material.code}
                                                </button>
                                            </Td>
                                            <Td>
                                                <p className="font-semibold">
                                                    {localized(material)}
                                                </p>
                                                <p className="text-xs text-muted">
                                                    {material.variant}{' '}
                                                    {!material.isActive && (
                                                        <Badge>{tc('inactive')}</Badge>
                                                    )}
                                                </p>
                                            </Td>
                                            <Td className="text-xs">
                                                {material.supplierName || '—'}
                                            </Td>
                                            <Td className="text-end whitespace-nowrap tabular-nums">
                                                {format.number(material.stockQty)} {unit}
                                            </Td>
                                            <Td className="text-end whitespace-nowrap text-muted tabular-nums">
                                                {format.number(material.reorderLevel)} {unit}
                                            </Td>
                                            <Td>
                                                <Badge tone={TONES[status]}>
                                                    {t(`stockStatus.${status}`)}
                                                </Badge>
                                            </Td>
                                            <Td className="text-end whitespace-nowrap tabular-nums">
                                                {format.money(material.lastPrice)}
                                            </Td>
                                            {canEdit && (
                                                <Td
                                                    className="text-end whitespace-nowrap"
                                                    onClick={(event) => event.stopPropagation()}
                                                >
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        aria-label={t('adjustStock')}
                                                        title={t('adjustStock')}
                                                        onClick={() => {
                                                            setSelectedId(material.id);
                                                            setStock('adjust');
                                                        }}
                                                    >
                                                        <ArrowLeftRight className="size-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        aria-label={tc('edit')}
                                                        title={tc('edit')}
                                                        onClick={() => setForm(material)}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        aria-label={tc('delete')}
                                                        title={tc('delete')}
                                                        onClick={() => setDeleting(material)}
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </Button>
                                                </Td>
                                            )}
                                        </tr>
                                    );
                                })}
                            </TBody>
                        </Table>
                        {visible.length === 0 && <EmptyState />}
                    </Card>
                    {selected && (
                        <MovementLog material={selected} onClose={() => setSelectedId('')} />
                    )}
                </div>
            </QueryGate>

            {form !== undefined && (
                <MaterialFormModal
                    material={form}
                    suppliers={suppliers.data ?? []}
                    onClose={() => setForm(undefined)}
                />
            )}
            {stock && (
                <StockModal
                    mode={stock}
                    materials={all.filter((material) => material.isActive)}
                    initialId={selectedId}
                    onClose={() => setStock(null)}
                />
            )}
            {showSuppliers && (
                <SuppliersModal
                    suppliers={suppliers.data ?? []}
                    canEdit={canEdit}
                    onClose={() => setShowSuppliers(false)}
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
