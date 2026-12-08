'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import Field, { Input } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { EmptyState } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { supplierSchema } from '../schemas/material.schema';
import { removeSupplier, saveSupplier } from '../services/material.service';
import type { Supplier, SupplierInput } from '../types/material.types';

const EMPTY: SupplierInput = {
    name: '',
    contactName: '',
    phone: '',
    email: '',
    address: '',
    taxNumber: '',
    isActive: true,
};

function SupplierForm({ supplier, onDone }: { supplier: Supplier | null; onDone: () => void }) {
    const t = useTranslations('materials.supplierFields');
    const tc = useTranslations('common');
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(supplierSchema),
        defaultValues: supplier ?? EMPTY,
    });
    const save = useAction(
        (values: SupplierInput) => saveSupplier(values, supplier?.id),
        tc('saved'),
        ['suppliers', 'materials'],
    );

    return (
        <form
            noValidate
            onSubmit={handleSubmit((values) => save.mutate(values, { onSuccess: onDone }))}
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('name')} error={formState.errors.name && tc('required')}>
                    <Input {...register('name')} />
                </Field>
                <Field label={t('contactName')}>
                    <Input {...register('contactName')} />
                </Field>
                <Field label={t('phone')}>
                    <Input {...register('phone')} dir="ltr" />
                </Field>
                <Field label={t('email')} error={formState.errors.email && tc('invalidValue')}>
                    <Input {...register('email')} type="email" dir="ltr" />
                </Field>
                <Field label={t('address')}>
                    <Input {...register('address')} />
                </Field>
                <Field label={t('taxNumber')}>
                    <Input {...register('taxNumber')} dir="ltr" />
                </Field>
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" {...register('isActive')} />
                    {tc('active')}
                </label>
            </div>
            <ModalActions onCancel={onDone} submitLabel={tc('save')} isLoading={save.isPending} />
        </form>
    );
}

export default function SuppliersModal({
    suppliers,
    canEdit,
    onClose,
}: {
    suppliers: Supplier[];
    canEdit: boolean;
    onClose: () => void;
}) {
    const t = useTranslations('materials');
    const tc = useTranslations('common');
    // undefined: showing the list; null: adding a new supplier.
    const [editing, setEditing] = useState<Supplier | null>();
    const remove = useAction(removeSupplier, tc('deleted'), ['suppliers', 'materials']);

    return (
        <Modal open onClose={onClose} title={t('suppliers')} size="lg">
            {editing !== undefined ? (
                <SupplierForm supplier={editing} onDone={() => setEditing(undefined)} />
            ) : (
                <div className="flex flex-col gap-3">
                    {canEdit && (
                        <Button size="sm" className="self-end" onClick={() => setEditing(null)}>
                            <Plus className="size-4" />
                            {t('newSupplier')}
                        </Button>
                    )}
                    {suppliers.length === 0 && <EmptyState />}
                    <ul className="divide-y divide-line">
                        {suppliers.map((supplier) => (
                            <li key={supplier.id} className="flex items-center gap-3 py-3">
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold">
                                        {supplier.name}{' '}
                                        {!supplier.isActive && <Badge>{tc('inactive')}</Badge>}
                                    </p>
                                    <p className="text-xs text-muted">
                                        {[supplier.contactName, supplier.phone, supplier.email]
                                            .filter(Boolean)
                                            .join(' • ')}
                                    </p>
                                </div>
                                {canEdit && (
                                    <>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            aria-label={tc('edit')}
                                            onClick={() => setEditing(supplier)}
                                        >
                                            <Pencil className="size-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            aria-label={tc('delete')}
                                            onClick={() => remove.mutate(supplier.id)}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </Modal>
    );
}
