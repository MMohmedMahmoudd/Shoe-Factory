'use client';

import { ArrowDownLeft, ArrowUpRight, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { cn } from '@/shared/lib/utils';
import { useMovements } from '../hooks/useMaterials';
import type { Material } from '../types/material.types';

export default function MovementLog({
    material,
    onClose,
}: {
    material: Material;
    onClose: () => void;
}) {
    const t = useTranslations('materials');
    const tc = useTranslations('common');
    const format = useFormat();
    const localized = useLocalized();
    const movements = useMovements(material.id);

    return (
        <Card className="w-full shrink-0 lg:w-96">
            <CardHeader
                title={t('movementLog')}
                description={`${material.code} • ${localized(material)}`}
            >
                <Button variant="ghost" size="sm" onClick={onClose} aria-label={tc('close')}>
                    <X className="size-4" />
                </Button>
            </CardHeader>
            <QueryGate queries={[movements]}>
                {movements.data?.length === 0 && <EmptyState />}
                <ul className="max-h-[32rem] divide-y divide-line overflow-y-auto">
                    {movements.data?.map((movement) => {
                        const incoming = movement.quantity > 0;
                        const Icon = incoming ? ArrowDownLeft : ArrowUpRight;
                        return (
                            <li key={movement.id} className="flex flex-col gap-1 p-4">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                    <span
                                        className={cn(
                                            'inline-flex items-center gap-1 font-semibold',
                                            incoming ? 'text-success-fg' : 'text-danger-fg',
                                        )}
                                    >
                                        <Icon className="size-3.5" aria-hidden />
                                        {t(`movements.${movement.type}`)}
                                    </span>
                                    <span className="text-muted">
                                        {format.dateTime(movement.createdAt)}
                                    </span>
                                </div>
                                <div className="flex items-baseline justify-between gap-2">
                                    <span className="truncate text-sm font-semibold">
                                        {movement.reference || '—'}
                                    </span>
                                    <span className="font-mono text-sm" dir="ltr">
                                        {incoming ? '+' : ''}
                                        {format.number(movement.quantity)}
                                    </span>
                                </div>
                                <p className="text-xs text-muted">
                                    {[
                                        movement.unitPrice !== null &&
                                            format.money(movement.unitPrice),
                                        movement.note,
                                    ]
                                        .filter(Boolean)
                                        .join(' • ')}
                                </p>
                            </li>
                        );
                    })}
                </ul>
            </QueryGate>
        </Card>
    );
}
