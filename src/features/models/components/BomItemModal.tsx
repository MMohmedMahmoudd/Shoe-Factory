'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, useWatch } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import type { Material } from '@/features/materials';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { bomItemSchema } from '../schemas/model.schema';
import { addBomItem } from '../services/model.service';
import { BOM_COMPONENTS, type BomItemInput, type ShoeModel } from '../types/model.types';

export default function BomItemModal({
    model,
    materials,
    onClose,
}: {
    model: ShoeModel;
    materials: Material[];
    onClose: () => void;
}) {
    const t = useTranslations('models');
    const tc = useTranslations('common');
    const tUnit = useTranslations('materials.units');
    const format = useFormat();
    const localized = useLocalized();
    const { register, handleSubmit, formState, control } = useForm({
        resolver: zodResolver(bomItemSchema),
        defaultValues: { materialId: '', component: BOM_COMPONENTS[0], qtyPerPair: 1 },
    });
    const add = useAction(
        (values: Omit<BomItemInput, 'modelId'>) => addBomItem({ ...values, modelId: model.id }),
        tc('saved'),
        ['models'],
    );
    const materialId = useWatch({ control, name: 'materialId' });
    const material = materials.find((item) => item.id === materialId);

    return (
        <Modal open onClose={onClose} title={t('addBomItem')} description={model.sku}>
            <form
                noValidate
                onSubmit={handleSubmit((values) => add.mutate(values, { onSuccess: onClose }))}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                        label={t('fields.material')}
                        className="sm:col-span-2"
                        error={formState.errors.materialId && tc('required')}
                        hint={
                            material && t('priceHint', { price: format.money(material.lastPrice) })
                        }
                    >
                        <Select {...register('materialId')}>
                            <option value="">{t('chooseMaterial')}</option>
                            {materials.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.code} — {localized(item)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field label={t('fields.component')}>
                        <Select {...register('component')}>
                            {BOM_COMPONENTS.map((component) => (
                                <option key={component} value={component}>
                                    {t(`components.${component}`)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field
                        label={`${t('fields.qtyPerPair')}${material ? ` (${tUnit(material.unit)})` : ''}`}
                        error={formState.errors.qtyPerPair && tc('invalidValue')}
                    >
                        <Input
                            type="number"
                            step="0.0001"
                            min={0.0001}
                            {...register('qtyPerPair')}
                        />
                    </Field>
                </div>
                <ModalActions
                    onCancel={onClose}
                    submitLabel={tc('add')}
                    isLoading={add.isPending}
                />
            </form>
        </Modal>
    );
}
