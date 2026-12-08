'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import Modal, { ModalActions } from '@/shared/components/Modal';
import SizeInputs from '@/shared/components/SizeInputs';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { BATCHES } from '@/shared/lib/queries';
import { fromSizeMap, toSizeMap, totalPairs, type SizeMap } from '@/shared/lib/sizes';
import { completeBatch } from '../services/production.service';
import type { Batch } from '../types/production.types';

/** Moves the good pairs of a finished batch into finished goods stock. */
export default function CompleteBatchModal({
    batch,
    onClose,
}: {
    batch: Batch;
    onClose: () => void;
}) {
    const t = useTranslations('production.completeForm');
    const format = useFormat();
    const complete = useAction(completeBatch, t('done'), [...BATCHES, 'finished-stock']);
    const planned = toSizeMap(batch.sizes);
    const [good, setGood] = useState<SizeMap>(planned);

    const total = totalPairs(good);
    const maxGood = batch.totalPairs - batch.scrappedPairs;
    const passed = batch.finalQcStatus === 'passed';

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();
        complete.mutate(
            { batchId: batch.id, goodSizes: fromSizeMap(good) },
            { onSuccess: onClose },
        );
    };

    return (
        <Modal
            open
            onClose={onClose}
            title={t('title', { code: batch.code })}
            description={t('hint')}
        >
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {!passed && (
                    <p
                        role="alert"
                        className="rounded-md bg-warning-soft p-3 text-xs text-warning-fg"
                    >
                        {t('qcRequired')}{' '}
                        <Link
                            href={`/quality-control?batch=${batch.id}`}
                            className="font-semibold underline"
                        >
                            {t('goToQc')}
                        </Link>
                    </p>
                )}
                {batch.scrappedPairs > 0 && (
                    <p className="rounded-md bg-danger-soft p-3 text-xs text-danger-fg">
                        {t('scrapped', {
                            scrapped: format.number(batch.scrappedPairs),
                            max: format.number(maxGood),
                        })}
                    </p>
                )}
                <SizeInputs
                    sizes={batch.sizes.map((row) => row.size)}
                    value={good}
                    max={planned}
                    onChange={(next) =>
                        setGood(
                            Object.fromEntries(
                                Object.entries(next).map(([size, pairs]) => [
                                    size,
                                    Math.min(pairs, planned[Number(size)] ?? 0),
                                ]),
                            ),
                        )
                    }
                />
                <p
                    className={
                        total > maxGood ? 'text-xs font-semibold text-danger' : 'text-xs text-muted'
                    }
                >
                    {t('goodTotal', { total: format.number(total), max: format.number(maxGood) })}
                </p>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={t('submit')}
                    isLoading={complete.isPending}
                    disabled={!passed || total > maxGood}
                />
            </form>
        </Modal>
    );
}
