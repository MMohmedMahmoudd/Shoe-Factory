'use client';

import { Fragment, useState } from 'react';
import { Barcode as BarcodeIcon, ChevronDown, ClipboardList, Download, Pencil } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import { useModels } from '@/features/models';
import { useSettings } from '@/features/settings';
import { useSizeLabel } from '@/shared/hooks/useSizeLabel';
import { ONE_SIZE } from '@/shared/lib/sizes';
import Button from '@/shared/components/Button';
import { Card, PageHeader, StatCard } from '@/shared/components/Card';
import { matches, SearchInput } from '@/shared/components/Controls';
import { Select } from '@/shared/components/Field';
import ShoeImage from '@/shared/components/ShoeImage';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { useUrlSearch } from '@/shared/hooks/useUrlSearch';
import { downloadCsv } from '@/shared/lib/csv';
import { isoDate } from '@/shared/lib/date';
import { cn } from '@/shared/lib/utils';
import { useFinishedStock } from '../hooks/useFinishedStock';
import { sizesWith, toStockItems } from '../services/finished-goods.service';
import type { StockItem } from '../types/finished-goods.types';
import LabelsModal from './LabelsModal';
import StockCountModal from './StockCountModal';

export default function FinishedGoodsPage() {
    const t = useTranslations('finishedGoods');
    const sizeLabel = useSizeLabel();
    const tc = useTranslations('common');
    const format = useFormat();
    const localized = useLocalized();
    const canCount = useCan('warehouse');
    const models = useModels();
    const stock = useFinishedStock();
    const settings = useSettings();

    const [search, setSearch] = useUrlSearch();
    const [rack, setRack] = useState('all');
    const [expandedId, setExpandedId] = useState('');
    const [counting, setCounting] = useState<string | null>(null); // colorway id, '' = pick one
    const [showLabels, setShowLabels] = useState(false);

    const everything = toStockItems(models.data ?? [], stock.data ?? {});
    const listed = everything.filter((item) => item.pairs > 0 || item.colorway.ean13);
    const racks = [
        ...new Set(listed.map((item) => item.colorway.rackLocation).filter(Boolean)),
    ].sort();
    const visible = listed.filter(
        ({ model, colorway }) =>
            (rack === 'all' || colorway.rackLocation === rack) &&
            matches(
                search,
                model.sku,
                model.nameEn,
                model.nameAr,
                colorway.nameEn,
                colorway.nameAr,
                colorway.ean13,
            ),
    );

    const cartonSize = settings.data?.cartonSize ?? 1;
    const cartonsOf = (item: StockItem) => Math.floor(item.pairs / cartonSize);
    const totals = visible.reduce(
        (sum, item) => ({
            pairs: sum.pairs + item.pairs,
            cartons: sum.cartons + cartonsOf(item),
            value: sum.value + item.pairs * item.model.wholesalePrice,
        }),
        { pairs: 0, cartons: 0, value: 0 },
    );

    const exportCsv = () => {
        const sizes = sizesWith(...visible.map((item) => item.sizes));
        downloadCsv(`finished-goods-${isoDate()}.csv`, [
            [
                t('fields.sku'),
                t('fields.model'),
                t('fields.colorway'),
                t('fields.rack'),
                t('fields.barcode'),
                ...sizes.map((size) => (size === ONE_SIZE ? sizeLabel(size) : `EU ${size}`)),
                t('fields.pairs'),
                t('fields.cartons'),
                t('fields.price'),
                t('fields.value'),
            ],
            ...visible.map((item) => [
                item.model.sku,
                localized(item.model),
                localized(item.colorway),
                item.colorway.rackLocation,
                item.colorway.ean13,
                ...sizes.map((size) => item.sizes[size] ?? 0),
                item.pairs,
                cartonsOf(item),
                item.model.wholesalePrice,
                item.pairs * item.model.wholesalePrice,
            ]),
        ]);
    };

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                <Button variant="secondary" onClick={exportCsv} disabled={!visible.length}>
                    <Download className="size-4" />
                    {tc('export')}
                </Button>
                {canCount && (
                    <Button
                        variant="secondary"
                        onClick={() => setCounting('')}
                        disabled={!everything.length}
                    >
                        <ClipboardList className="size-4" />
                        {t('stockCount')}
                    </Button>
                )}
                <Button onClick={() => setShowLabels(true)} disabled={!visible.length}>
                    <BarcodeIcon className="size-4" />
                    {t('printLabels')}
                </Button>
            </PageHeader>

            <QueryGate queries={[models, stock, settings]}>
                <div className="grid gap-4 sm:grid-cols-3">
                    <StatCard label={t('totalPairs')} value={format.number(totals.pairs)} />
                    <StatCard
                        label={t('totalCartons')}
                        value={format.number(totals.cartons)}
                        hint={t('perCarton', { count: cartonSize })}
                    />
                    <StatCard label={t('stockValue')} value={format.money(totals.value)} />
                </div>

                <Card className="flex flex-wrap items-center gap-3 p-3">
                    <SearchInput value={search} onChange={setSearch} placeholder={t('search')} />
                    <Select
                        aria-label={t('fields.rack')}
                        value={rack}
                        onChange={(event) => setRack(event.target.value)}
                        className="h-9 w-48"
                    >
                        <option value="all">{t('allRacks')}</option>
                        {racks.map((location) => (
                            <option key={location} value={location}>
                                {location}
                            </option>
                        ))}
                    </Select>
                </Card>

                <Card>
                    <Table>
                        <THead>
                            <Th>{t('fields.model')}</Th>
                            <Th>{t('fields.colorway')}</Th>
                            <Th>{t('fields.rack')}</Th>
                            <Th>{t('fields.barcode')}</Th>
                            <Th className="text-end">{t('fields.pairs')}</Th>
                            <Th className="text-end">{t('fields.cartons')}</Th>
                            <Th className="text-end">{t('fields.price')}</Th>
                            <Th className="text-end">{t('fields.value')}</Th>
                            {canCount && <Th className="text-end">{tc('actions')}</Th>}
                        </THead>
                        <TBody>
                            {visible.map((item) => {
                                const { model, colorway } = item;
                                const expanded = expandedId === colorway.id;
                                return (
                                    <Fragment key={colorway.id}>
                                        <tr className="hover:bg-surface-2">
                                            <Td>
                                                <button
                                                    type="button"
                                                    aria-expanded={expanded}
                                                    onClick={() =>
                                                        setExpandedId(expanded ? '' : colorway.id)
                                                    }
                                                    className="flex cursor-pointer items-center gap-3 text-start"
                                                >
                                                    <ChevronDown
                                                        className={cn(
                                                            'size-4 shrink-0 text-subtle transition-transform',
                                                            !expanded && '-rotate-90 rtl:rotate-90',
                                                        )}
                                                        aria-hidden
                                                    />
                                                    <ShoeImage
                                                        src={model.imageUrl}
                                                        alt={localized(model)}
                                                    />
                                                    <span>
                                                        <span className="block font-semibold">
                                                            {localized(model)}
                                                        </span>
                                                        <span
                                                            className="block font-mono text-xs text-muted"
                                                            dir="ltr"
                                                        >
                                                            {model.sku}
                                                        </span>
                                                    </span>
                                                </button>
                                            </Td>
                                            <Td className="whitespace-nowrap">
                                                <span
                                                    className="me-2 inline-block size-3 rounded-full border border-line align-middle"
                                                    style={{ backgroundColor: colorway.swatchHex }}
                                                />
                                                {localized(colorway)}
                                            </Td>
                                            <Td className="font-mono text-xs">
                                                <span dir="ltr">
                                                    {colorway.rackLocation || '—'}
                                                </span>
                                            </Td>
                                            <Td className="font-mono text-xs">
                                                <span dir="ltr">{colorway.ean13 || '—'}</span>
                                            </Td>
                                            <Td className="text-end tabular-nums">
                                                {format.number(item.pairs)}
                                            </Td>
                                            <Td className="text-end tabular-nums">
                                                {format.number(cartonsOf(item))}
                                            </Td>
                                            <Td className="text-end whitespace-nowrap tabular-nums">
                                                {format.money(model.wholesalePrice)}
                                            </Td>
                                            <Td className="text-end whitespace-nowrap tabular-nums">
                                                {format.money(item.pairs * model.wholesalePrice)}
                                            </Td>
                                            {canCount && (
                                                <Td className="text-end">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        aria-label={t('stockCount')}
                                                        title={t('stockCount')}
                                                        onClick={() => setCounting(colorway.id)}
                                                    >
                                                        <Pencil className="size-4" />
                                                    </Button>
                                                </Td>
                                            )}
                                        </tr>
                                        {expanded && (
                                            <tr className="bg-surface-2">
                                                <td colSpan={canCount ? 9 : 8} className="p-4">
                                                    <dl dir="ltr" className="flex flex-wrap gap-2">
                                                        {(item.model.oneSize
                                                            ? [ONE_SIZE]
                                                            : sizesWith(item.sizes)
                                                        ).map((size) => (
                                                            <div
                                                                key={size}
                                                                className="min-w-16 rounded-md border border-line bg-surface p-2 text-center"
                                                            >
                                                                <dt className="font-mono text-[11px] text-muted">
                                                                    {sizeLabel(size)}
                                                                </dt>
                                                                <dd
                                                                    className={cn(
                                                                        'text-sm font-semibold tabular-nums',
                                                                        !item.sizes[size] &&
                                                                            'text-subtle',
                                                                    )}
                                                                >
                                                                    {format.number(
                                                                        item.sizes[size] ?? 0,
                                                                    )}
                                                                </dd>
                                                            </div>
                                                        ))}
                                                    </dl>
                                                </td>
                                            </tr>
                                        )}
                                    </Fragment>
                                );
                            })}
                        </TBody>
                    </Table>
                    {visible.length === 0 && <EmptyState />}
                </Card>
            </QueryGate>

            {counting !== null && (
                <StockCountModal
                    items={everything}
                    initialId={counting}
                    onClose={() => setCounting(null)}
                />
            )}
            {showLabels && (
                <LabelsModal
                    items={visible}
                    cartonSize={cartonSize}
                    onClose={() => setShowLabels(false)}
                />
            )}
        </>
    );
}
