'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { materialSchema } from '../schemas/material.schema';
import { saveMaterial } from '../services/material.service';
import {
    MATERIAL_CATEGORIES,
    MATERIAL_UNITS,
    type Material,
    type MaterialCategory,
    type MaterialUnit,
    type Supplier,
} from '../types/material.types';
import { MATERIAL_STOCK } from '@/shared/lib/queries';

const EMPTY = {
    code: '',
    nameEn: '',
    nameAr: '',
    variant: '',
    category: MATERIAL_CATEGORIES[0] as MaterialCategory,
    unit: MATERIAL_UNITS[0] as MaterialUnit,
    supplierId: '',
    reorderLevel: 0,
    lastPrice: 0,
    isActive: true,
};

/** Mounted only while open, so the form always starts from the given record. */
export default function MaterialFormModal({
    material,
    suppliers,
    onClose,
}: {
    material: Material | null;
    suppliers: Supplier[];
    onClose: () => void;
}) {
    const t = useTranslations('materials');
    const tc = useTranslations('common');
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(materialSchema),
        defaultValues: material ?? EMPTY,
    });
    const save = useAction(
        (values: Parameters<typeof saveMaterial>[0]) => saveMaterial(values, material?.id),
        tc('saved'),
        [...MATERIAL_STOCK, 'models'],
    );
    const error = (name: keyof typeof EMPTY) =>
        formState.errors[name] ? tc('invalidValue') : undefined;

    return (
        <Modal
            open
            onClose={onClose}
            title={t(material ? 'editMaterial' : 'newMaterial')}
            size="lg"
        >
            <form
                noValidate
                onSubmit={handleSubmit((values) => save.mutate(values, { onSuccess: onClose }))}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t('fields.code')} error={error('code')}>
                        <Input {...register('code')} dir="ltr" />
                    </Field>
                    <Field label={t('fields.variant')}>
                        <Input {...register('variant')} />
                    </Field>
                    <Field label={tc('nameEn')} error={error('nameEn')}>
                        <Input {...register('nameEn')} dir="ltr" />
                    </Field>
                    <Field label={tc('nameAr')} error={error('nameAr')}>
                        <Input {...register('nameAr')} dir="rtl" />
                    </Field>
                    <Field label={t('fields.category')}>
                        <Select {...register('category')}>
                            {MATERIAL_CATEGORIES.map((category) => (
                                <option key={category} value={category}>
                                    {t(`categories.${category}`)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field label={t('fields.unit')}>
                        <Select {...register('unit')}>
                            {MATERIAL_UNITS.map((unit) => (
                                <option key={unit} value={unit}>
                                    {t(`units.${unit}`)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field label={t('fields.supplier')} className="sm:col-span-2">
                        <Select {...register('supplierId')}>
                            <option value="">{t('noSupplier')}</option>
                            {suppliers
                                .filter((s) => s.isActive || s.id === material?.supplierId)
                                .map((supplier) => (
                                    <option key={supplier.id} value={supplier.id}>
                                        {supplier.name}
                                    </option>
                                ))}
                        </Select>
                    </Field>
                    <Field label={t('fields.reorderLevel')} error={error('reorderLevel')}>
                        <Input type="number" step="any" min={0} {...register('reorderLevel')} />
                    </Field>
                    <Field label={t('fields.unitPrice')} error={error('lastPrice')}>
                        <Input type="number" step="any" min={0} {...register('lastPrice')} />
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
