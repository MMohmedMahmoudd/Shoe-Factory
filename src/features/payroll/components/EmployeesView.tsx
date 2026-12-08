'use client';

import { useState } from 'react';
import { Pencil, Plus, UserCheck, UserX } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import { EmptyState } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { saveEmployee } from '../services/payroll.service';
import type { Employee } from '../types/payroll.types';
import EmployeeFormModal from './EmployeeFormModal';

export default function EmployeesView({
    employees,
    matchesFilters,
}: {
    employees: Employee[];
    matchesFilters: (employee: Employee) => boolean;
}) {
    const t = useTranslations('payroll');
    const tc = useTranslations('common');
    const format = useFormat();
    const [form, setForm] = useState<Employee | null>(); // undefined: closed, null: new
    const toggle = useAction(
        (employee: Employee) =>
            saveEmployee({ ...employee, isActive: !employee.isActive }, employee.id),
        tc('saved'),
        ['employees'],
    );
    const visible = employees.filter(matchesFilters);

    return (
        <Card>
            <CardHeader title={t('views.employees')}>
                <Button size="sm" onClick={() => setForm(null)}>
                    <Plus className="size-4" />
                    {t('newEmployee')}
                </Button>
            </CardHeader>
            {visible.length === 0 ? (
                <EmptyState message={t('noEmployees')} />
            ) : (
                <Table>
                    <THead>
                        <Th>{t('fields.code')}</Th>
                        <Th>{t('fields.fullName')}</Th>
                        <Th>{t('fields.department')}</Th>
                        <Th className="text-end">{t('fields.ratePerPair')}</Th>
                        <Th>{t('fields.phone')}</Th>
                        <Th>{t('fields.nationalId')}</Th>
                        <Th>{t('fields.hiredOn')}</Th>
                        <Th>{tc('status')}</Th>
                        <Th className="text-end">{tc('actions')}</Th>
                    </THead>
                    <TBody>
                        {visible.map((employee) => (
                            <tr key={employee.id}>
                                <Td className="font-mono text-xs whitespace-nowrap">
                                    <span dir="ltr">{employee.code}</span>
                                </Td>
                                <Td className="font-semibold">{employee.fullName}</Td>
                                <Td>{t(`departments.${employee.department}`)}</Td>
                                <Td className="text-end whitespace-nowrap tabular-nums">
                                    {format.money(employee.ratePerPair)}
                                </Td>
                                <Td className="text-xs">
                                    <span dir="ltr">{employee.phone || '—'}</span>
                                </Td>
                                <Td className="font-mono text-xs">{employee.nationalId || '—'}</Td>
                                <Td className="text-xs whitespace-nowrap">
                                    {format.date(employee.hiredOn || null)}
                                </Td>
                                <Td>
                                    <Badge tone={employee.isActive ? 'success' : 'neutral'}>
                                        {tc(employee.isActive ? 'active' : 'inactive')}
                                    </Badge>
                                </Td>
                                <Td className="text-end whitespace-nowrap">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        aria-label={tc('edit')}
                                        title={tc('edit')}
                                        onClick={() => setForm(employee)}
                                    >
                                        <Pencil className="size-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        aria-label={t(
                                            employee.isActive ? 'deactivate' : 'activate',
                                        )}
                                        title={t(employee.isActive ? 'deactivate' : 'activate')}
                                        disabled={toggle.isPending}
                                        onClick={() => toggle.mutate(employee)}
                                    >
                                        {employee.isActive ? (
                                            <UserX className="size-4" />
                                        ) : (
                                            <UserCheck className="size-4" />
                                        )}
                                    </Button>
                                </Td>
                            </tr>
                        ))}
                    </TBody>
                </Table>
            )}
            {form !== undefined && (
                <EmployeeFormModal employee={form} onClose={() => setForm(undefined)} />
            )}
        </Card>
    );
}
