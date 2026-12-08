'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import Field, { Input } from '@/shared/components/Field';
import { useAction } from '@/shared/hooks/useAction';
import { factorySchema } from '../schemas/settings.schema';
import { saveSettings } from '../services/settings.service';
import type { FactorySettings } from '../types/settings.types';

type Name = keyof FactorySettings;

const PROFILE_FIELDS: { name: Name; dir?: 'ltr' | 'rtl' }[] = [
    { name: 'factoryNameEn', dir: 'ltr' },
    { name: 'factoryNameAr', dir: 'rtl' },
    { name: 'plantName' },
    { name: 'address' },
    { name: 'phone', dir: 'ltr' },
    { name: 'email', dir: 'ltr' },
    { name: 'taxNumber', dir: 'ltr' },
];

const RULE_FIELDS: { name: Name; step: string }[] = [
    { name: 'cartonSize', step: '1' },
    { name: 'dailyTargetPairs', step: '1' },
    { name: 'vatRate', step: '0.01' },
    { name: 'qcTargetPassRate', step: '0.01' },
    { name: 'qcHoldPercent', step: '0.01' },
    { name: 'qcRejectPercent', step: '0.01' },
    { name: 'stageDelayDays', step: '0.1' },
];

export default function FactoryForm({
    settings,
    canEdit,
}: {
    settings: FactorySettings;
    canEdit: boolean;
}) {
    const t = useTranslations('settings');
    const tc = useTranslations('common');
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(factorySchema),
        defaultValues: settings,
    });
    const save = useAction(saveSettings, tc('saved'), ['settings']);
    const error = (name: Name) => {
        const issue = formState.errors[name];
        if (!issue) return undefined;
        return issue.message === 'rejectBelowHold' ? t('rejectBelowHold') : tc('invalidValue');
    };

    return (
        <form noValidate onSubmit={handleSubmit((values) => save.mutate(values))}>
            <fieldset disabled={!canEdit} className="flex flex-col gap-4">
                <Card>
                    <CardHeader title={t('profileTitle')} description={t('profileDescription')} />
                    <div className="grid gap-4 p-5 sm:grid-cols-2">
                        {PROFILE_FIELDS.map(({ name, dir }) => (
                            <Field key={name} label={t(`fields.${name}`)} error={error(name)}>
                                <Input {...register(name)} dir={dir} />
                            </Field>
                        ))}
                    </div>
                </Card>
                <Card>
                    <CardHeader title={t('rulesTitle')} description={t('rulesDescription')} />
                    <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
                        {RULE_FIELDS.map(({ name, step }) => (
                            <Field key={name} label={t(`fields.${name}`)} error={error(name)}>
                                <Input type="number" step={step} min={0} {...register(name)} />
                            </Field>
                        ))}
                    </div>
                </Card>
            </fieldset>
            <div className="mt-4 flex justify-end">
                {canEdit ? (
                    <Button type="submit" isLoading={save.isPending}>
                        {tc('save')}
                    </Button>
                ) : (
                    <p className="text-xs text-muted">{t('readOnly')}</p>
                )}
            </div>
        </form>
    );
}
