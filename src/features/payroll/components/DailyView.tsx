'use client';

import { useState } from 'react';
import { Download, Lock, Save } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { Input } from '@/shared/components/Field';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { downloadCsv } from '@/shared/lib/csv';
import { isoDate } from '@/shared/lib/date';
import { toWholeNumber } from '@/shared/lib/sizes';
import { useProductionLogs } from '../hooks/usePayroll';
import { netPay, saveLog } from '../services/payroll.service';
import type { Employee, ProductionLog } from '../types/payroll.types';

/** One employee's day. Edits stay local until the row is saved. */
function LogRow({
    employee,
    log,
    date,
}: {
    employee: Employee;
    log: ProductionLog | undefined;
    date: string;
}) {
    const t = useTranslations('payroll');
    const tc = useTranslations('common');
    const format = useFormat();
    const initial = {
        pairs: log ? String(log.pairs) : '',
        deduction: log && log.deduction ? String(log.deduction) : '',
        note: log?.note ?? '',
    };
    const [draft, setDraft] = useState(initial);
    const save = useAction(saveLog, t('daySaved'), ['production-logs']);

    const pairs = toWholeNumber(draft.pairs);
    const deduction = Math.max(0, Number(draft.deduction) || 0);
    const rate = log?.ratePerPair ?? employee.ratePerPair;
    const dirty =
        draft.pairs !== initial.pairs ||
        draft.deduction !== initial.deduction ||
        draft.note !== initial.note;
    const locked = log?.isPaid ?? false;
    const label = (field: string) => `${field} — ${employee.fullName}`;

    return (
        <tr>
            <Td>
                <p className="font-semibold">{employee.fullName}</p>
                <p className="text-xs text-muted">
                    <span dir="ltr" className="font-mono">
                        {employee.code}
                    </span>{' '}
                    • {t(`departments.${employee.department}`)}
                </p>
            </Td>
            <Td>
                <Input
                    type="number"
                    min={0}
                    step={1}
                    inputMode="numeric"
                    aria-label={label(t('fields.pairs'))}
                    disabled={locked}
                    value={draft.pairs}
                    onChange={(event) => setDraft({ ...draft, pairs: event.target.value })}
                    className="h-9 w-24 text-end font-mono"
                />
            </Td>
            <Td className="text-end whitespace-nowrap tabular-nums">{format.money(rate)}</Td>
            <Td>
                <Input
                    type="number"
                    min={0}
                    step="0.01"
                    aria-label={label(t('fields.deduction'))}
                    disabled={locked}
                    value={draft.deduction}
                    onChange={(event) => setDraft({ ...draft, deduction: event.target.value })}
                    className="h-9 w-28 text-end font-mono"
                />
            </Td>
            <Td>
                <Input
                    aria-label={label(t('fields.note'))}
                    disabled={locked}
                    value={draft.note}
                    onChange={(event) => setDraft({ ...draft, note: event.target.value })}
                    className="h-9 min-w-40"
                />
            </Td>
            <Td className="text-end font-semibold whitespace-nowrap tabular-nums">
                {format.money(netPay(pairs, rate, deduction))}
            </Td>
            <Td className="text-end">
                {locked ? (
                    <Badge tone="success">
                        <Lock className="size-3" aria-hidden />
                        {t('paid')}
                    </Badge>
                ) : (
                    <Button
                        size="sm"
                        variant={dirty ? 'primary' : 'secondary'}
                        disabled={!dirty}
                        isLoading={save.isPending}
                        onClick={() =>
                            save.mutate({
                                employeeId: employee.id,
                                workDate: date,
                                pairs,
                                deduction,
                                note: draft.note.trim(),
                            })
                        }
                    >
                        <Save className="size-3.5" />
                        {tc('save')}
                    </Button>
                )}
            </Td>
        </tr>
    );
}

export default function DailyView({
    employees,
    matchesFilters,
}: {
    employees: Employee[];
    matchesFilters: (employee: Employee) => boolean;
}) {
    const t = useTranslations('payroll');
    const tc = useTranslations('common');
    const format = useFormat();
    const [date, setDate] = useState(() => isoDate());
    const logs = useProductionLogs(date, date);

    const byEmployee = new Map((logs.data ?? []).map((log) => [log.employeeId, log]));
    // Someone who left still shows on the days they worked.
    const visible = employees.filter(
        (employee) =>
            (employee.isActive || byEmployee.has(employee.id)) && matchesFilters(employee),
    );
    const saved = visible.flatMap((employee) => {
        const log = byEmployee.get(employee.id);
        return log ? [{ employee, log }] : [];
    });
    const totals = saved.reduce(
        (sum, { log }) => ({
            pairs: sum.pairs + log.pairs,
            deduction: sum.deduction + log.deduction,
            net: sum.net + netPay(log.pairs, log.ratePerPair, log.deduction),
        }),
        { pairs: 0, deduction: 0, net: 0 },
    );

    const exportCsv = () =>
        downloadCsv(`payroll_${date}.csv`, [
            [
                t('fields.code'),
                t('fields.fullName'),
                t('fields.department'),
                t('fields.pairs'),
                t('fields.rate'),
                t('fields.deduction'),
                t('fields.net'),
                t('fields.note'),
            ],
            ...saved.map(({ employee, log }) => [
                employee.code,
                employee.fullName,
                t(`departments.${employee.department}`),
                log.pairs,
                log.ratePerPair,
                log.deduction,
                netPay(log.pairs, log.ratePerPair, log.deduction).toFixed(2),
                log.note,
            ]),
        ]);

    return (
        <Card>
            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3">
                <label className="flex items-center gap-2 text-xs font-semibold">
                    {t('fields.date')}
                    <Input
                        type="date"
                        value={date}
                        onChange={(event) => event.target.value && setDate(event.target.value)}
                        className="h-9 w-44"
                    />
                </label>
                <Button variant="secondary" size="sm" onClick={exportCsv} disabled={!saved.length}>
                    <Download className="size-4" />
                    {tc('export')}
                </Button>
            </header>
            <QueryGate queries={[logs]}>
                {visible.length === 0 ? (
                    <EmptyState message={t('noEmployees')} />
                ) : (
                    <Table>
                        <THead>
                            <Th>{t('fields.employee')}</Th>
                            <Th>{t('fields.pairs')}</Th>
                            <Th className="text-end">{t('fields.rate')}</Th>
                            <Th>{t('fields.deduction')}</Th>
                            <Th>{t('fields.note')}</Th>
                            <Th className="text-end">{t('fields.net')}</Th>
                            <Th className="text-end">{tc('actions')}</Th>
                        </THead>
                        <TBody>
                            {visible.map((employee) => {
                                const log = byEmployee.get(employee.id);
                                return (
                                    <LogRow
                                        // Remounts when the stored values change, so drafts reset.
                                        key={`${employee.id}|${date}|${log?.pairs}|${log?.deduction}|${log?.note}|${log?.isPaid}`}
                                        employee={employee}
                                        log={log}
                                        date={date}
                                    />
                                );
                            })}
                        </TBody>
                        <tfoot>
                            <tr className="border-t border-line bg-surface-2 font-semibold">
                                <Td>{t('savedTotals')}</Td>
                                <Td className="tabular-nums">{format.number(totals.pairs)}</Td>
                                <Td />
                                <Td className="tabular-nums">{format.money(totals.deduction)}</Td>
                                <Td />
                                <Td className="text-end whitespace-nowrap tabular-nums">
                                    {format.money(totals.net)}
                                </Td>
                                <Td />
                            </tr>
                        </tfoot>
                    </Table>
                )}
            </QueryGate>
        </Card>
    );
}
