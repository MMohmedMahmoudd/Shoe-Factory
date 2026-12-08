'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal, { ModalActions } from '@/shared/components/Modal';
import { useAction } from '@/shared/hooks/useAction';
import { employeeSchema } from '../schemas/employee.schema';
import { saveEmployee } from '../services/payroll.service';
import { DEPARTMENTS, type Employee, type EmployeeInput } from '../types/payroll.types';

const EMPTY: EmployeeInput = {
    code: '',
    fullName: '',
    department: DEPARTMENTS[0],
    ratePerPair: 0,
    phone: '',
    nationalId: '',
    hiredOn: '',
    isActive: true,
};

export default function EmployeeFormModal({
    employee,
    onClose,
}: {
    employee: Employee | null;
    onClose: () => void;
}) {
    const t = useTranslations('payroll');
    const tc = useTranslations('common');
    const { register, handleSubmit, formState } = useForm({
        resolver: zodResolver(employeeSchema),
        defaultValues: employee ?? EMPTY,
    });
    const save = useAction(
        (values: EmployeeInput) => saveEmployee(values, employee?.id),
        tc('saved'),
        ['employees'],
    );
    const error = (name: keyof EmployeeInput) =>
        formState.errors[name] ? tc('invalidValue') : undefined;

    return (
        <Modal
            open
            onClose={onClose}
            title={t(employee ? 'editEmployee' : 'newEmployee')}
            size="lg"
        >
            <form
                noValidate
                onSubmit={handleSubmit((values) => save.mutate(values, { onSuccess: onClose }))}
            >
                <div className="grid gap-4 sm:grid-cols-2">
                    <Field label={t('fields.fullName')} error={error('fullName')}>
                        <Input {...register('fullName')} />
                    </Field>
                    <Field label={t('fields.code')} hint={employee ? undefined : t('codeHint')}>
                        <Input {...register('code')} dir="ltr" />
                    </Field>
                    <Field label={t('fields.department')}>
                        <Select {...register('department')}>
                            {DEPARTMENTS.map((department) => (
                                <option key={department} value={department}>
                                    {t(`departments.${department}`)}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field
                        label={t('fields.ratePerPair')}
                        error={error('ratePerPair')}
                        hint={t('rateHint')}
                    >
                        <Input type="number" min={0} step="0.01" {...register('ratePerPair')} />
                    </Field>
                    <Field label={t('fields.phone')}>
                        <Input {...register('phone')} dir="ltr" />
                    </Field>
                    <Field label={t('fields.nationalId')} error={error('nationalId')}>
                        <Input {...register('nationalId')} dir="ltr" inputMode="numeric" />
                    </Field>
                    <Field label={t('fields.hiredOn')}>
                        <Input type="date" {...register('hiredOn')} />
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
