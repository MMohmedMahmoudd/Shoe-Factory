'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import Field, { Input } from '@/shared/components/Field';
import Modal, { ConfirmModal, ModalActions } from '@/shared/components/Modal';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useAction } from '@/shared/hooks/useAction';
import { useLines } from '../hooks/useSettings';
import { lineSchema } from '../schemas/settings.schema';
import { removeLine, saveLine } from '../services/settings.service';
import type { ProductionLine } from '../types/settings.types';

function LineFormModal({ line, onClose }: { line: ProductionLine | null; onClose: () => void }) {
    const t = useTranslations('settings.lines');
    const tc = useTranslations('common');
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(lineSchema),
        defaultValues: line ?? { code: '', name: '', isActive: true },
    });
    const save = useAction(
        (values: Omit<ProductionLine, 'id'>) => saveLine(values, line?.id),
        tc('saved'),
        ['lines', 'batches', 'overview'],
    );

    return (
        <Modal open onClose={onClose} title={t(line ? 'edit' : 'new')} size="sm">
            <form
                noValidate
                onSubmit={handleSubmit((values) => save.mutate(values, { onSuccess: onClose }))}
            >
                <div className="flex flex-col gap-4">
                    <Field label={t('code')} error={formState.errors.code && tc('required')}>
                        <Input {...register('code')} dir="ltr" />
                    </Field>
                    <Field label={t('name')} error={formState.errors.name && tc('required')}>
                        <Input {...register('name')} />
                    </Field>
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" {...register('isActive')} />
                        {tc('active')}
                    </label>
                </div>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={tc('save')}
                    isLoading={save.isPending}
                />
            </form>
        </Modal>
    );
}

export default function LinesPanel() {
    const t = useTranslations('settings.lines');
    const tc = useTranslations('common');
    const canEdit = useCan('production');
    const lines = useLines();
    const remove = useAction(removeLine, tc('deleted'), ['lines', 'batches', 'overview']);
    const [form, setForm] = useState<ProductionLine | null>(); // undefined: closed, null: new
    const [deleting, setDeleting] = useState<ProductionLine | null>(null);

    return (
        <Card>
            <CardHeader title={t('title')} description={t('description')}>
                {canEdit && (
                    <Button size="sm" onClick={() => setForm(null)}>
                        <Plus className="size-4" />
                        {t('new')}
                    </Button>
                )}
            </CardHeader>
            <QueryGate queries={[lines]}>
                {lines.data?.length === 0 ? (
                    <EmptyState />
                ) : (
                    <Table>
                        <THead>
                            <Th>{t('code')}</Th>
                            <Th>{t('name')}</Th>
                            <Th>{tc('status')}</Th>
                            {canEdit && <Th className="text-end">{tc('actions')}</Th>}
                        </THead>
                        <TBody>
                            {lines.data?.map((line) => (
                                <tr key={line.id}>
                                    <Td className="font-mono">
                                        <span dir="ltr">{line.code}</span>
                                    </Td>
                                    <Td className="font-semibold">{line.name}</Td>
                                    <Td>
                                        <Badge tone={line.isActive ? 'success' : 'neutral'}>
                                            {tc(line.isActive ? 'active' : 'inactive')}
                                        </Badge>
                                    </Td>
                                    {canEdit && (
                                        <Td className="text-end whitespace-nowrap">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                aria-label={tc('edit')}
                                                title={tc('edit')}
                                                onClick={() => setForm(line)}
                                            >
                                                <Pencil className="size-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                aria-label={tc('delete')}
                                                title={tc('delete')}
                                                onClick={() => setDeleting(line)}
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
            </QueryGate>
            {form !== undefined && <LineFormModal line={form} onClose={() => setForm(undefined)} />}
            <ConfirmModal
                open={Boolean(deleting)}
                onClose={() => setDeleting(null)}
                onConfirm={() => {
                    if (deleting)
                        remove.mutate(deleting.id, { onSettled: () => setDeleting(null) });
                }}
                title={tc('delete')}
                message={t('deleteConfirm', { name: deleting?.name ?? '' })}
                confirmLabel={tc('delete')}
                isLoading={remove.isPending}
                danger
            />
        </Card>
    );
}
