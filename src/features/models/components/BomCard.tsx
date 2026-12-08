'use client';

import React, { useState } from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useMaterials } from '@/features/materials';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import { controlClass } from '@/shared/components/Field';
import { EmptyState } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { downloadCsv } from '@/shared/lib/csv';
import { cn } from '@/shared/lib/utils';
import { removeBomItem, setBomQuantity } from '../services/model.service';
import type { BomItem, ShoeModel } from '../types/model.types';
import BomItemModal from './BomItemModal';

/** Saves on Enter or when focus leaves the box; an invalid entry is put back. */
function QuantityInput({ item, label }: { item: BomItem; label: string }) {
    const tc = useTranslations('common');
    const [value, setValue] = useState(String(item.qtyPerPair));
    const save = useAction((quantity: number) => setBomQuantity(item.id, quantity), tc('saved'), [
        'models',
    ]);

    const commit = () => {
        const quantity = Number(value);
        if (!(quantity >= 0.0001)) return setValue(String(item.qtyPerPair));
        if (quantity !== item.qtyPerPair) {
            save.mutate(quantity, { onError: () => setValue(String(item.qtyPerPair)) });
        }
    };

    return (
        <input
            type="number"
            step="0.0001"
            min={0.0001}
            aria-label={label}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onBlur={commit}
            onKeyDown={(event: React.KeyboardEvent<HTMLInputElement>) => {
                if (event.key === 'Enter') event.currentTarget.blur();
            }}
            className={cn(controlClass, 'h-8 w-24 text-end font-mono')}
        />
    );
}

export default function BomCard({ model, canEdit }: { model: ShoeModel; canEdit: boolean }) {
    const t = useTranslations('models');
    const tc = useTranslations('common');
    const tUnit = useTranslations('materials.units');
    const format = useFormat();
    const localized = useLocalized();
    const materials = useMaterials();
    const remove = useAction(removeBomItem, tc('deleted'), ['models']);
    const [adding, setAdding] = useState(false);

    const materialName = (item: BomItem) =>
        localized({ nameEn: item.materialNameEn, nameAr: item.materialNameAr });

    const exportCsv = () =>
        downloadCsv(`${model.sku}_BOM.csv`, [
            [
                t('fields.sku'),
                t('fields.model'),
                t('fields.materialCode'),
                t('fields.material'),
                t('fields.component'),
                t('fields.unit'),
                t('fields.qtyPerPair'),
                t('fields.unitPrice'),
                t('fields.costPerPair'),
            ],
            ...model.bom.map((item) => [
                model.sku,
                localized(model),
                item.materialCode,
                materialName(item),
                t(`components.${item.component}`),
                tUnit(item.unit),
                item.qtyPerPair,
                item.unitPrice,
                Number((item.qtyPerPair * item.unitPrice).toFixed(2)),
            ]),
            ['', '', '', t('totalCost'), '', '', '', '', Number(model.unitCost.toFixed(2))],
        ]);

    return (
        <Card>
            <CardHeader
                title={t('bom')}
                description={t('bomDescription', { revision: model.bomRevision })}
            >
                <div className="flex flex-wrap gap-2">
                    <Button
                        variant="secondary"
                        size="sm"
                        onClick={exportCsv}
                        disabled={!model.bom.length}
                    >
                        <Download className="size-4" />
                        {tc('export')}
                    </Button>
                    {canEdit && (
                        <Button
                            size="sm"
                            onClick={() => setAdding(true)}
                            disabled={!materials.data}
                        >
                            <Plus className="size-4" />
                            {t('addBomItem')}
                        </Button>
                    )}
                </div>
            </CardHeader>

            {model.bom.length === 0 ? (
                <EmptyState message={t('emptyBom')} />
            ) : (
                <Table>
                    <THead>
                        <Th>{t('fields.material')}</Th>
                        <Th>{t('fields.component')}</Th>
                        <Th>{t('fields.unit')}</Th>
                        <Th className="text-end">{t('fields.qtyPerPair')}</Th>
                        <Th className="text-end">{t('fields.unitPrice')}</Th>
                        <Th className="text-end">{t('fields.costPerPair')}</Th>
                        {canEdit && (
                            <Th>
                                <span className="sr-only">{tc('actions')}</span>
                            </Th>
                        )}
                    </THead>
                    <TBody>
                        {model.bom.map((item) => (
                            <tr key={item.id} className="hover:bg-surface-2">
                                <Td>
                                    <p className="font-semibold">{materialName(item)}</p>
                                    <p className="font-mono text-xs text-muted" dir="ltr">
                                        {item.materialCode}
                                    </p>
                                </Td>
                                <Td>
                                    <Badge>{t(`components.${item.component}`)}</Badge>
                                </Td>
                                <Td className="text-xs text-muted">{tUnit(item.unit)}</Td>
                                <Td className="text-end tabular-nums">
                                    {canEdit ? (
                                        <QuantityInput
                                            key={item.qtyPerPair}
                                            item={item}
                                            label={`${t('fields.qtyPerPair')} — ${materialName(item)}`}
                                        />
                                    ) : (
                                        format.number(item.qtyPerPair)
                                    )}
                                </Td>
                                <Td className="text-end whitespace-nowrap text-muted tabular-nums">
                                    {format.money(item.unitPrice)}
                                </Td>
                                <Td className="text-end whitespace-nowrap tabular-nums">
                                    {format.money(item.qtyPerPair * item.unitPrice)}
                                </Td>
                                {canEdit && (
                                    <Td className="text-end">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            aria-label={`${tc('delete')} — ${materialName(item)}`}
                                            onClick={() => remove.mutate(item.id)}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </Td>
                                )}
                            </tr>
                        ))}
                    </TBody>
                </Table>
            )}

            <footer className="flex flex-wrap items-baseline justify-between gap-2 border-t border-line bg-surface-2 px-5 py-4">
                <span className="text-xs font-semibold text-muted uppercase">{t('totalCost')}</span>
                <span className="text-2xl font-semibold tabular-nums">
                    {format.money(model.unitCost)}
                </span>
            </footer>

            {adding && (
                <BomItemModal
                    model={model}
                    materials={(materials.data ?? []).filter((material) => material.isActive)}
                    onClose={() => setAdding(false)}
                />
            )}
        </Card>
    );
}
