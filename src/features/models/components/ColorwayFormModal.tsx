'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Field, { Input } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { colorwaySchema } from '../schemas/model.schema';
import { saveColorway } from '../services/model.service';
import type { Colorway, ColorwayInput } from '../types/model.types';
import { CATALOG } from '@/shared/lib/queries';

type Values = Omit<ColorwayInput, 'modelId'>;

const EMPTY: Values = {
    nameEn: '',
    nameAr: '',
    swatchHex: '#0f172a',
    rackLocation: '',
    ean13: '',
    isActive: true,
};

export default function ColorwayFormModal({
    modelId,
    colorway,
    onClose,
}: {
    modelId: string;
    colorway: Colorway | null;
    onClose: () => void;
}) {
    const t = useTranslations('models');
    const tc = useTranslations('common');
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(colorwaySchema),
        defaultValues: colorway ?? EMPTY,
    });
    const save = useAction(
        (values: Values) => saveColorway({ ...values, modelId }, colorway?.id),
        tc('saved'),
        CATALOG,
    );
    const error = (name: keyof Values) => (formState.errors[name] ? tc('invalidValue') : undefined);

    return (
        <Modal open onClose={onClose} title={t(colorway ? 'editColorway' : 'newColorway')}>
            <form
                noValidate
                onSubmit={handleSubmit((values) => save.mutate(values, { onSuccess: onClose }))}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={tc('nameEn')} error={error('nameEn')}>
                        <Input {...register('nameEn')} dir="ltr" />
                    </Field>
                    <Field label={tc('nameAr')} error={error('nameAr')}>
                        <Input {...register('nameAr')} dir="rtl" />
                    </Field>
                    <Field label={t('fields.swatch')} error={error('swatchHex')}>
                        <Input type="color" className="p-1" {...register('swatchHex')} />
                    </Field>
                    <Field label={t('fields.rackLocation')}>
                        <Input {...register('rackLocation')} dir="ltr" />
                    </Field>
                    <Field
                        label={t('fields.ean13')}
                        error={formState.errors.ean13 && t('invalidEan')}
                        className="sm:col-span-2"
                    >
                        <Input
                            {...register('ean13')}
                            inputMode="numeric"
                            maxLength={13}
                            dir="ltr"
                        />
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
