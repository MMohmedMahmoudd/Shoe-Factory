'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import Field, { Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import SizeInputs from '@/shared/components/SizeInputs';
import { useAction } from '@/shared/hooks/useAction';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { totalPairs, type SizeMap } from '@/shared/lib/sizes';
import { saveStockCount } from '../services/finished-goods.service';
import type { StockItem } from '../types/finished-goods.types';

/** Replaces the balances of one colorway with what was counted on the shelf. */
export default function StockCountModal({
    items,
    initialId,
    onClose,
}: {
    items: StockItem[];
    initialId: string;
    onClose: () => void;
}) {
    const t = useTranslations('finishedGoods');
    const tc = useTranslations('common');
    const localized = useLocalized();
    const find = (id: string) => items.find((item) => item.colorway.id === id);
    const [colorwayId, setColorwayId] = useState(initialId || items[0]?.colorway.id || '');
    const [counted, setCounted] = useState<SizeMap>(find(colorwayId)?.sizes ?? {});
    const save = useAction(saveStockCount, t('countSaved'), ['finished-stock']);
    const previous = find(colorwayId)?.sizes ?? {};

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        save.mutate({ colorwayId, counted, previous }, { onSuccess: onClose });
    };

    return (
        <Modal open onClose={onClose} title={t('stockCount')} description={t('countHint')}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <Field label={t('fields.item')}>
                    <Select
                        value={colorwayId}
                        onChange={(event) => {
                            setColorwayId(event.target.value);
                            setCounted(find(event.target.value)?.sizes ?? {});
                        }}
                    >
                        {items.map((item) => (
                            <option key={item.colorway.id} value={item.colorway.id}>
                                {item.model.sku} — {localized(item.model)} /{' '}
                                {localized(item.colorway)}
                            </option>
                        ))}
                    </Select>
                </Field>
                <SizeInputs
                    value={counted}
                    onChange={setCounted}
                    keep={previous}
                    oneSize={find(colorwayId)?.model.oneSize}
                />
                <p className="text-xs text-muted">
                    {t('countTotal', {
                        before: tc('pairs', { count: totalPairs(previous) }),
                        after: tc('pairs', { count: totalPairs(counted) }),
                    })}
                </p>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={tc('save')}
                    isLoading={save.isPending}
                    disabled={!colorwayId}
                />
            </form>
        </Modal>
    );
}
