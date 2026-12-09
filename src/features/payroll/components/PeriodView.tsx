'use client';

import { useState } from 'react';
import { useCan } from '@/features/auth';
import Badge from '@/shared/components/Badge';
import { Download, Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import { Input, Select } from '@/shared/components/Field';
import { ConfirmModal } from '@/shared/components/Modal';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useAction } from '@/shared/hooks/useAction';
import { useAccountOptions } from '@/shared/hooks/useAccountOptions';
import { useFormat } from '@/shared/hooks/useFormat';
import { BOOKS } from '@/shared/lib/queries';
import { downloadCsv } from '@/shared/lib/csv';
import { usePayrollRuns, useProductionLogs } from '../hooks/usePayroll';
import { closePayrollRun, currentWeek, payRun, totalsByEmployee } from '../services/payroll.service';
import type { Employee } from '../types/payroll.types';

export default function PeriodView({
    employees,
    matchesFilters,
}: {
    employees: Employee[];
    matchesFilters: (employee: Employee) => boolean;
}) {
    const t = useTranslations('payroll');
    const tc = useTranslations('common');
    const format = useFormat();
    const [period, setPeriod] = useState(() => currentWeek());
    const [confirming, setConfirming] = useState(false);
    const logs = useProductionLogs(period.start, period.end);
    const runs = usePayrollRuns();
    const canPay = useCan('accountant', 'payroll');
    const { accounts } = useAccountOptions();
    const [payAccount, setPayAccount] = useState('');
    const pay = useAction(payRun, t('runPaid'), [...BOOKS, 'payroll-runs']);
    const close = useAction(closePayrollRun, t('runClosed'), ['production-logs', 'payroll-runs']);

    const validRange = period.start <= period.end;
    const totals = totalsByEmployee(logs.data ?? []);
    const rows = employees.flatMap((employee) => {
        const total = totals.get(employee.id);
        return total && matchesFilters(employee) ? [{ employee, total }] : [];
    });
    const sum = rows.reduce(
        (acc, { total }) => ({
            pairs: acc.pairs + total.pairs,
            deductions: acc.deductions + total.deductions,
            net: acc.net + total.net,
            unpaidNet: acc.unpaidNet + total.unpaidNet,
        }),
        { pairs: 0, deductions: 0, net: 0, unpaidNet: 0 },
    );
    // A run pays everyone, whatever the filters on screen show.
    const unpaid = (logs.data ?? []).some((log) => !log.isPaid);
    const unpaidForAll = [...totals.values()].reduce((acc, total) => acc + total.unpaidNet, 0);

    const exportCsv = () =>
        downloadCsv(`payroll_${period.start}_${period.end}.csv`, [
            [
                t('fields.code'),
                t('fields.fullName'),
                t('fields.department'),
                t('fields.days'),
                t('fields.pairs'),
                t('fields.deduction'),
                t('fields.net'),
                t('fields.unpaid'),
            ],
            ...rows.map(({ employee, total }) => [
                employee.code,
                employee.fullName,
                t(`departments.${employee.department}`),
                total.days,
                total.pairs,
                total.deductions.toFixed(2),
                total.net.toFixed(2),
                total.unpaidNet.toFixed(2),
            ]),
        ]);

    const dateInput = (key: 'start' | 'end') => (
        <label className="flex items-center gap-2 text-xs font-semibold">
            {t(`fields.${key}`)}
            <Input
                type="date"
                value={period[key]}
                onChange={(event) =>
                    event.target.value && setPeriod({ ...period, [key]: event.target.value })
                }
                className="h-9 w-44"
            />
        </label>
    );

    return (
        <>
            <Card>
                <header className="flex flex-wrap items-center gap-3 border-b border-line p-3">
                    {dateInput('start')}
                    {dateInput('end')}
                    {!validRange && <span className="text-xs text-danger">{t('badRange')}</span>}
                    <div className="ms-auto flex gap-2">
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={exportCsv}
                            disabled={!rows.length}
                        >
                            <Download className="size-4" />
                            {tc('export')}
                        </Button>
                        <Button
                            size="sm"
                            onClick={() => setConfirming(true)}
                            disabled={!validRange || !unpaid}
                        >
                            <Lock className="size-4" />
                            {t('closeRun')}
                        </Button>
                    </div>
                </header>
                <QueryGate queries={[logs]}>
                    {rows.length === 0 ? (
                        <EmptyState message={t('noEntries')} />
                    ) : (
                        <Table>
                            <THead>
                                <Th>{t('fields.employee')}</Th>
                                <Th className="text-end">{t('fields.days')}</Th>
                                <Th className="text-end">{t('fields.pairs')}</Th>
                                <Th className="text-end">{t('fields.deduction')}</Th>
                                <Th className="text-end">{t('fields.net')}</Th>
                                <Th className="text-end">{t('fields.unpaid')}</Th>
                            </THead>
                            <TBody>
                                {rows.map(({ employee, total }) => (
                                    <tr key={employee.id}>
                                        <Td>
                                            <p className="font-semibold">{employee.fullName}</p>
                                            <p className="text-xs text-muted">
                                                {t(`departments.${employee.department}`)}
                                            </p>
                                        </Td>
                                        <Td className="text-end tabular-nums">
                                            {format.number(total.days)}
                                        </Td>
                                        <Td className="text-end tabular-nums">
                                            {format.number(total.pairs)}
                                        </Td>
                                        <Td className="text-end whitespace-nowrap tabular-nums">
                                            {format.money(total.deductions)}
                                        </Td>
                                        <Td className="text-end font-semibold whitespace-nowrap tabular-nums">
                                            {format.money(total.net)}
                                        </Td>
                                        <Td className="text-end whitespace-nowrap tabular-nums">
                                            {format.money(total.unpaidNet)}
                                        </Td>
                                    </tr>
                                ))}
                            </TBody>
                            <tfoot>
                                <tr className="border-t border-line bg-surface-2 font-semibold">
                                    <Td>{tc('total')}</Td>
                                    <Td />
                                    <Td className="text-end tabular-nums">
                                        {format.number(sum.pairs)}
                                    </Td>
                                    <Td className="text-end whitespace-nowrap tabular-nums">
                                        {format.money(sum.deductions)}
                                    </Td>
                                    <Td className="text-end whitespace-nowrap tabular-nums">
                                        {format.money(sum.net)}
                                    </Td>
                                    <Td className="text-end whitespace-nowrap tabular-nums">
                                        {format.money(sum.unpaidNet)}
                                    </Td>
                                </tr>
                            </tfoot>
                        </Table>
                    )}
                </QueryGate>
            </Card>

            <Card>
                <CardHeader title={t('runHistory')} />
                <QueryGate queries={[runs]}>
                    {runs.data?.length === 0 ? (
                        <EmptyState message={t('noRuns')} />
                    ) : (
                        <Table>
                            <THead>
                                <Th>{t('fields.period')}</Th>
                                <Th className="text-end">{t('fields.pairs')}</Th>
                                <Th className="text-end">{t('fields.deduction')}</Th>
                                <Th className="text-end">{t('fields.net')}</Th>
                                <Th>{t('fields.closedAt')}</Th>
                                <Th>{t('fields.payment')}</Th>
                            </THead>
                            <TBody>
                                {runs.data?.map((run) => (
                                    <tr key={run.id}>
                                        <Td className="whitespace-nowrap">
                                            {format.date(run.periodStart)} —{' '}
                                            {format.date(run.periodEnd)}
                                        </Td>
                                        <Td className="text-end tabular-nums">
                                            {format.number(run.totalPairs)}
                                        </Td>
                                        <Td className="text-end whitespace-nowrap tabular-nums">
                                            {format.money(run.totalDeductions)}
                                        </Td>
                                        <Td className="text-end font-semibold whitespace-nowrap tabular-nums">
                                            {format.money(run.totalNet)}
                                        </Td>
                                        <Td className="text-xs text-muted">
                                            {format.dateTime(run.createdAt)}
                                        </Td>
                                        <Td>
                                            {run.paidOn ? (
                                                <Badge tone="success">
                                                    {t('paidOn', { date: format.date(run.paidOn) })}
                                                </Badge>
                                            ) : canPay && accounts.length > 0 ? (
                                                <div className="flex items-center gap-2">
                                                    <Select
                                                        aria-label={t('fields.account')}
                                                        value={payAccount || accounts[0].id}
                                                        onChange={(event) =>
                                                            setPayAccount(event.target.value)
                                                        }
                                                        className="h-8 w-40"
                                                    >
                                                        {accounts.map((account) => (
                                                            <option key={account.id} value={account.id}>
                                                                {account.name}
                                                            </option>
                                                        ))}
                                                    </Select>
                                                    <Button
                                                        size="sm"
                                                        isLoading={
                                                            pay.isPending &&
                                                            pay.variables?.runId === run.id
                                                        }
                                                        onClick={() =>
                                                            pay.mutate({
                                                                runId: run.id,
                                                                accountId: payAccount || accounts[0].id,
                                                            })
                                                        }
                                                    >
                                                        {t('payRun')}
                                                    </Button>
                                                </div>
                                            ) : (
                                                <Badge tone="warning">{t('unpaidRun')}</Badge>
                                            )}
                                        </Td>
                                    </tr>
                                ))}
                            </TBody>
                        </Table>
                    )}
                </QueryGate>
            </Card>

            <ConfirmModal
                open={confirming}
                onClose={() => setConfirming(false)}
                onConfirm={() => close.mutate(period, { onSettled: () => setConfirming(false) })}
                title={t('closeRun')}
                message={t('closeRunConfirm', {
                    start: format.date(period.start),
                    end: format.date(period.end),
                    amount: format.money(unpaidForAll),
                })}
                confirmLabel={t('closeRun')}
                isLoading={close.isPending}
            />
        </>
    );
}
