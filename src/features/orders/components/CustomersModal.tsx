'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { EmptyState } from '@/shared/components/States';
import { useAction } from '@/shared/hooks/useAction';
import { customerSchema } from '../schemas/customer.schema';
import { removeCustomer, saveCustomer } from '../services/order.service';
import { PAYMENT_TERMS, type Customer, type CustomerInput } from '../types/order.types';

const EMPTY: CustomerInput = {
    name: '',
    city: '',
    address: '',
    contactName: '',
    phone: '',
    email: '',
    taxNumber: '',
    paymentTerms: 'cash',
    isActive: true,
};

function CustomerForm({ customer, onDone }: { customer: Customer | null; onDone: () => void }) {
    const t = useTranslations('orders');
    const tc = useTranslations('common');
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(customerSchema),
        defaultValues: customer ?? EMPTY,
    });
    const save = useAction(
        (values: CustomerInput) => saveCustomer(values, customer?.id),
        tc('saved'),
        ['customers', 'orders', 'overview'],
    );

    return (
        <form
            noValidate
            onSubmit={handleSubmit((values) => save.mutate(values, { onSuccess: onDone }))}
        >
            <div className="grid gap-4 sm:grid-cols-2">
                <Field label={t('customer.name')} error={formState.errors.name && tc('required')}>
                    <Input {...register('name')} />
                </Field>
                <Field label={t('customer.contactName')}>
                    <Input {...register('contactName')} />
                </Field>
                <Field label={t('customer.phone')}>
                    <Input {...register('phone')} dir="ltr" />
                </Field>
                <Field
                    label={t('customer.email')}
                    error={formState.errors.email && tc('invalidValue')}
                >
                    <Input {...register('email')} type="email" dir="ltr" />
                </Field>
                <Field label={t('customer.city')}>
                    <Input {...register('city')} />
                </Field>
                <Field label={t('customer.address')}>
                    <Input {...register('address')} />
                </Field>
                <Field label={t('customer.taxNumber')}>
                    <Input {...register('taxNumber')} dir="ltr" />
                </Field>
                <Field label={t('customer.paymentTerms')}>
                    <Select {...register('paymentTerms')}>
                        {PAYMENT_TERMS.map((terms) => (
                            <option key={terms} value={terms}>
                                {t(`terms.${terms}`)}
                            </option>
                        ))}
                    </Select>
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

export default function CustomersModal({
    customers,
    canEdit,
    onClose,
}: {
    customers: Customer[];
    canEdit: boolean;
    onClose: () => void;
}) {
    const t = useTranslations('orders');
    const tc = useTranslations('common');
    // undefined: showing the list; null: adding a new customer.
    const [editing, setEditing] = useState<Customer | null>();
    const remove = useAction(removeCustomer, tc('deleted'), ['customers', 'orders', 'overview']);

    return (
        <Modal open onClose={onClose} title={t('customers')} size="lg">
            {editing !== undefined ? (
                <CustomerForm customer={editing} onDone={() => setEditing(undefined)} />
            ) : (
                <div className="flex flex-col gap-3">
                    {canEdit && (
                        <Button size="sm" className="self-end" onClick={() => setEditing(null)}>
                            <Plus className="size-4" />
                            {t('newCustomer')}
                        </Button>
                    )}
                    {customers.length === 0 && <EmptyState />}
                    <ul className="divide-y divide-line">
                        {customers.map((customer) => (
                            <li key={customer.id} className="flex items-center gap-3 py-3">
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold">
                                        {customer.name}{' '}
                                        {!customer.isActive && <Badge>{tc('inactive')}</Badge>}
                                    </p>
                                    <p className="text-xs text-muted">
                                        {[
                                            customer.code,
                                            customer.city,
                                            customer.contactName,
                                            customer.phone,
                                            t(`terms.${customer.paymentTerms}`),
                                        ]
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
                                            onClick={() => setEditing(customer)}
                                        >
                                            <Pencil className="size-4" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            aria-label={tc('delete')}
                                            onClick={() => remove.mutate(customer.id)}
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
