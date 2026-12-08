'use client';

import { useState } from 'react';
import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import { Card, PageHeader } from '@/shared/components/Card';
import { matches, SearchInput, SegmentedControl } from '@/shared/components/Controls';
import { Select } from '@/shared/components/Field';
import { QueryGate } from '@/shared/components/States';
import { useUrlSearch } from '@/shared/hooks/useUrlSearch';
import { useEmployees } from '../hooks/usePayroll';
import { DEPARTMENTS, type Department, type Employee } from '../types/payroll.types';
import DailyView from './DailyView';
import EmployeesView from './EmployeesView';
import PeriodView from './PeriodView';

const VIEWS = ['daily', 'period', 'employees'] as const;
type View = (typeof VIEWS)[number];

function PayrollContent() {
    const t = useTranslations('payroll');
    const employees = useEmployees();
    const [view, setView] = useState<View>('daily');
    const [department, setDepartment] = useState<'all' | Department>('all');
    const [search, setSearch] = useUrlSearch();

    const matchesFilters = (employee: Employee) =>
        (department === 'all' || employee.department === department) &&
        matches(search, employee.fullName, employee.code, employee.phone);
    const props = { employees: employees.data ?? [], matchesFilters };

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                <SegmentedControl
                    label={t('viewLabel')}
                    value={view}
                    onChange={setView}
                    options={VIEWS.map((value) => ({ value, label: t(`views.${value}`) }))}
                />
            </PageHeader>
            <Card className="flex flex-wrap items-center gap-3 p-3">
                <SearchInput value={search} onChange={setSearch} placeholder={t('search')} />
                <Select
                    aria-label={t('fields.department')}
                    value={department}
                    onChange={(event) => setDepartment(event.target.value as 'all' | Department)}
                    className="h-9 w-52"
                >
                    <option value="all">{t('allDepartments')}</option>
                    {DEPARTMENTS.map((value) => (
                        <option key={value} value={value}>
                            {t(`departments.${value}`)}
                        </option>
                    ))}
                </Select>
            </Card>
            <QueryGate queries={[employees]}>
                {view === 'daily' && <DailyView {...props} />}
                {view === 'period' && <PeriodView {...props} />}
                {view === 'employees' && <EmployeesView {...props} />}
            </QueryGate>
        </>
    );
}

export default function PayrollPage() {
    const t = useTranslations('payroll');
    const canView = useCan('payroll');

    if (!canView) {
        return (
            <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
                <Lock className="size-6 text-subtle" aria-hidden />
                <p className="text-sm text-muted">{t('noAccess')}</p>
            </div>
        );
    }

    return <PayrollContent />;
}
