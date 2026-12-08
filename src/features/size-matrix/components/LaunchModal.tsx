'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import type { Colorway } from '@/features/models';
import { useLines } from '@/features/settings';
import { buttonClass } from '@/shared/components/Button';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { QueryGate } from '@/shared/components/States';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { addDays, isoDate } from '@/shared/lib/date';
import { toErrorKey } from '@/shared/lib/errors';
import { BATCHES, MATERIAL_STOCK, type QueryName } from '@/shared/lib/queries';
import { fromSizeMap, totalPairs } from '@/shared/lib/sizes';
import { launchBatches } from '../services/sizeMatrix.service';
import type { LaunchItem, LaunchOptions, LaunchResult, Plan } from '../types/sizeMatrix.types';

export default function LaunchModal({
    colorways,
    plan,
    onLaunched,
    onClose,
}: {
    colorways: Colorway[];
    plan: Plan;
    onLaunched: (colorwayIds: string[]) => void;
    onClose: () => void;
}) {
    const t = useTranslations('sizeMatrix');
    const tc = useTranslations('common');
    const tError = useTranslations('errors');
    const localized = useLocalized();
    const router = useRouter();
    const queryClient = useQueryClient();
    const lines = useLines();
    const [results, setResults] = useState<LaunchResult[]>([]);

    // Taken once: launched rows are cleared from the grid while this dialog is still open.
    const [snapshot] = useState(() => ({
        plan,
        planned: colorways.filter((colorway) => totalPairs(plan[colorway.id] ?? {}) > 0),
    }));
    const { planned } = snapshot;
    const resultOf = (id: string) => results.find((result) => result.colorwayId === id);
    // After a partial failure, only the colorways that are not yet launched are sent again.
    const remaining = planned.filter((colorway) => {
        const result = resultOf(colorway.id);
        return !result || result.error !== null;
    });

    const launch = useMutation({
        mutationFn: ({ items, options }: { items: LaunchItem[]; options: LaunchOptions }) =>
            launchBatches(items, options),
        onSuccess: async (next) => {
            setResults((previous) => [
                ...previous.filter((old) => !next.some((r) => r.colorwayId === old.colorwayId)),
                ...next,
            ]);
            onLaunched(next.filter((r) => r.error === null).map((r) => r.colorwayId));
            const affected: QueryName[] = [...BATCHES, ...MATERIAL_STOCK, 'sizePlan'];
            await Promise.all(
                affected.map((name) => queryClient.invalidateQueries({ queryKey: [name] })),
            );
            if (next.every((result) => result.error === null)) {
                toast.success(t('launched'));
                router.push('/production');
            }
        },
    });

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        launch.mutate({
            items: remaining.map((colorway) => ({
                colorwayId: colorway.id,
                sizes: fromSizeMap(snapshot.plan[colorway.id]),
            })),
            options: {
                lineId: String(form.get('lineId')),
                dueDate: String(form.get('dueDate')),
                priority: form.get('priority') === 'urgent' ? 'urgent' : 'normal',
                leadName: String(form.get('leadName')).trim(),
                issueMaterials: form.get('issueMaterials') !== null,
            },
        });
    };

    return (
        <Modal open onClose={onClose} title={t('launch')} description={t('launchDescription')}>
            <QueryGate queries={[lines]}>
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <ul className="divide-y divide-line rounded-md border border-line">
                        {planned.map((colorway) => {
                            const result = resultOf(colorway.id);
                            const failure = result?.error ? toErrorKey(result.error) : null;
                            return (
                                <li key={colorway.id} className="px-3 py-2 text-sm">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="flex items-center gap-2 font-semibold">
                                            {result && !failure && (
                                                <CheckCircle2
                                                    className="size-4 text-success"
                                                    aria-label={t('batchCreated')}
                                                />
                                            )}
                                            {failure && (
                                                <XCircle
                                                    className="size-4 text-danger"
                                                    aria-hidden
                                                />
                                            )}
                                            {localized(colorway)}
                                        </span>
                                        <span className="text-muted">
                                            {tc('pairs', {
                                                count: totalPairs(snapshot.plan[colorway.id]),
                                            })}
                                        </span>
                                    </div>
                                    {failure && (
                                        <p role="alert" className="mt-1 text-xs text-danger">
                                            {tError(failure.key, { detail: failure.detail })}
                                        </p>
                                    )}
                                </li>
                            );
                        })}
                    </ul>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field label={t('fields.line')}>
                            <Select name="lineId" required>
                                {lines.data
                                    ?.filter((line) => line.isActive)
                                    .map((line) => (
                                        <option key={line.id} value={line.id}>
                                            {line.name}
                                        </option>
                                    ))}
                            </Select>
                        </Field>
                        <Field label={t('fields.dueDate')}>
                            <Input
                                name="dueDate"
                                type="date"
                                required
                                min={isoDate()}
                                defaultValue={isoDate(addDays(7))}
                            />
                        </Field>
                        <Field label={t('fields.priority')}>
                            <Select name="priority" defaultValue="normal">
                                <option value="normal">{t('priority.normal')}</option>
                                <option value="urgent">{t('priority.urgent')}</option>
                            </Select>
                        </Field>
                        <Field label={t('fields.leadName')}>
                            <Input name="leadName" />
                        </Field>
                        <label className="flex items-center gap-2 text-sm sm:col-span-2">
                            <input type="checkbox" name="issueMaterials" defaultChecked />
                            {t('fields.issueMaterials')}
                        </label>
                    </div>

                    {results.some((result) => result.error === null) && (
                        <Link href="/production" className={buttonClass('secondary', 'sm')}>
                            {t('openProduction')}
                        </Link>
                    )}
                    <ModalActions
                        onCancel={onClose}
                        submitLabel={t(results.length ? 'retry' : 'launch')}
                        isLoading={launch.isPending}
                        disabled={remaining.length === 0}
                    />
                </form>
            </QueryGate>
        </Modal>
    );
}
