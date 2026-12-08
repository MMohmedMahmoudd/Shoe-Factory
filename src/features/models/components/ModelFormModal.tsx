'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { modelSchema } from '../schemas/model.schema';
import { saveModel } from '../services/model.service';
import { MODEL_CATEGORIES, type ModelInput, type ShoeModel } from '../types/model.types';
import { CATALOG } from '@/shared/lib/queries';

const EMPTY: ModelInput = {
    sku: '',
    nameEn: '',
    nameAr: '',
    category: 'sneaker',
    imageUrl: '',
    wholesalePrice: 0,
    bomRevision: '1.0',
    oneSize: false,
    isActive: true,
};

/** Mounted only while open, so the form always starts from the given record. */
export default function ModelFormModal({
    model,
    onClose,
    onSaved,
}: {
    model: ShoeModel | null;
    onClose: () => void;
    onSaved: (id: string) => void;
}) {
    const t = useTranslations('models');
    const tc = useTranslations('common');
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(modelSchema),
        defaultValues: model ?? EMPTY,
    });
    const save = useAction(
        (values: ModelInput) => saveModel(values, model?.id),
        tc('saved'),
        CATALOG,
    );
    const error = (name: keyof ModelInput) =>
        formState.errors[name] ? tc('invalidValue') : undefined;

    return (
        <Modal open onClose={onClose} title={t(model ? 'editModel' : 'newModel')} size="lg">
            <form
                noValidate
                onSubmit={handleSubmit((values) =>
                    save.mutate(values, {
                        onSuccess: (id) => {
                            onSaved(id);
                            onClose();
                        },
                    }),
                )}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t('fields.sku')} error={error('sku')}>
                        <Input {...register('sku')} dir="ltr" />
                    </Field>
                    <Field label={t('fields.category')}>
                        <Select {...register('category')}>
                            {MODEL_CATEGORIES.map((category) => (
                                <option key={category} value={category}>
                                    {t(`categories.${category}`)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field label={tc('nameEn')} error={error('nameEn')}>
                        <Input {...register('nameEn')} dir="ltr" />
                    </Field>
                    <Field label={tc('nameAr')} error={error('nameAr')}>
                        <Input {...register('nameAr')} dir="rtl" />
                    </Field>
                    <Field label={t('fields.wholesalePrice')} error={error('wholesalePrice')}>
                        <Input type="number" step="0.01" min={0} {...register('wholesalePrice')} />
                    </Field>
                    <Field label={t('fields.bomRevision')} error={error('bomRevision')}>
                        <Input {...register('bomRevision')} dir="ltr" />
                    </Field>
                    <Field
                        label={t('fields.imageUrl')}
                        error={error('imageUrl')}
                        className="sm:col-span-2"
                    >
                        <Input
                            {...register('imageUrl')}
                            type="url"
                            dir="ltr"
                            placeholder="https://"
                        />
                    </Field>
                    <label className="flex items-center gap-2 text-sm">
                        <input type="checkbox" {...register('oneSize')} />
                        {t('fields.oneSize')}
                    </label>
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
