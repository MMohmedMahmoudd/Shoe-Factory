'use client';

import { useState } from 'react';
import { AlertTriangle, Printer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Button from '@/shared/components/Button';
import { Input } from '@/shared/components/Field';
import Modal from '@/shared/components/Modal';
import { EmptyState } from '@/shared/components/States';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { toWholeNumber } from '@/shared/lib/sizes';
import { isValidEan13 } from '../lib/ean13';
import type { StockItem } from '../types/finished-goods.types';
import Barcode from './Barcode';

const MAX_COPIES = 500;

export default function LabelsModal({
    items,
    cartonSize,
    onClose,
}: {
    items: StockItem[];
    cartonSize: number;
    onClose: () => void;
}) {
    const t = useTranslations('finishedGoods.labels');
    const tc = useTranslations('common');
    const localized = useLocalized();
    const printable = items.filter((item) => isValidEan13(item.colorway.ean13));
    const skipped = items.filter((item) => !isValidEan13(item.colorway.ean13));
    // Copies per colorway id; 0 means not selected.
    const [copies, setCopies] = useState<Record<string, number>>(() =>
        Object.fromEntries(printable.map((item) => [item.colorway.id, 1])),
    );
    const setCount = (id: string, count: number) =>
        setCopies((current) => ({ ...current, [id]: Math.min(count, MAX_COPIES) }));

    const labels = printable.flatMap((item) =>
        Array.from({ length: copies[item.colorway.id] ?? 0 }, (_, index) => ({
            item,
            key: `${item.colorway.id}-${index}`,
        })),
    );

    return (
        <Modal open onClose={onClose} title={t('title')} description={t('description')} size="lg">
            <div className="no-print flex flex-col gap-3">
                {skipped.length > 0 && (
                    <p
                        role="alert"
                        className="flex items-start gap-2 rounded-md bg-warning-soft px-3 py-2 text-xs text-warning-fg"
                    >
                        <AlertTriangle className="size-4 shrink-0" aria-hidden />
                        <span>
                            {t('skipped')}{' '}
                            {skipped
                                .map((item) => `${item.model.sku} ${localized(item.colorway)}`)
                                .join('، ')}
                        </span>
                    </p>
                )}
                {printable.length === 0 && <EmptyState message={t('none')} />}
                <ul className="max-h-48 divide-y divide-line overflow-y-auto">
                    {printable.map((item) => {
                        const id = item.colorway.id;
                        const name = `${item.model.sku} — ${localized(item.model)} / ${localized(item.colorway)}`;
                        return (
                            <li key={id} className="flex items-center gap-3 py-2">
                                <label className="flex min-w-0 flex-1 items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={copies[id] > 0}
                                        onChange={(event) =>
                                            setCount(id, event.target.checked ? 1 : 0)
                                        }
                                    />
                                    <span className="truncate">{name}</span>
                                </label>
                                <Input
                                    type="number"
                                    min={0}
                                    max={MAX_COPIES}
                                    aria-label={`${t('copies')} — ${name}`}
                                    value={copies[id] ?? 0}
                                    onChange={(event) =>
                                        setCount(id, toWholeNumber(event.target.value))
                                    }
                                    className="h-8 w-20 text-center"
                                />
                            </li>
                        );
                    })}
                </ul>
                <div className="flex items-center justify-between gap-3 border-y border-line py-3">
                    <span className="text-xs text-muted">
                        {t('count', { count: labels.length })}
                    </span>
                    <Button onClick={() => window.print()} disabled={labels.length === 0}>
                        <Printer className="size-4" />
                        {tc('print')}
                    </Button>
                </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2 print:mt-0 print:grid-cols-2">
                {labels.map(({ item, key }) => (
                    <article
                        key={key}
                        className="flex break-inside-avoid flex-col items-center gap-1 rounded-md border-2 border-black bg-white p-3 text-center text-black"
                    >
                        <p className="font-mono text-sm font-bold" dir="ltr">
                            {item.model.sku}
                        </p>
                        <p className="text-sm font-semibold">{localized(item.model)}</p>
                        <p className="text-xs">
                            {localized(item.colorway)}
                            {item.colorway.rackLocation && (
                                <>
                                    {' • '}
                                    <span dir="ltr">{item.colorway.rackLocation}</span>
                                </>
                            )}
                        </p>
                        <p className="text-xs">{t('perCarton', { count: cartonSize })}</p>
                        <Barcode code={item.colorway.ean13} />
                    </article>
                ))}
            </div>
        </Modal>
    );
}
