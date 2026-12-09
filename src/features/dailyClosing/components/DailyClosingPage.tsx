'use client';

import { useState } from 'react';
import { Lock, Printer, Undo2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useAccounts } from '@/features/accounts';
import { useCan, useSession } from '@/features/auth';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader, PageHeader } from '@/shared/components/Card';
import Field, { Input, Select } from '@/shared/components/Field';
import Modal from '@/shared/components/Modal';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useAction } from '@/shared/hooks/useAction';
import { useFormat } from '@/shared/hooks/useFormat';
import { isoDate } from '@/shared/lib/date';
import { BOOKS } from '@/shared/lib/queries';
import { useClosings, useDaySheet } from '../hooks/useClosing';
import { closeDay, reopenDay } from '../services/closing.service';
import type { Closing, DaySheet } from '../types/closing.types';

const varianceClass = (value: number) =>
    value === 0 ? 'text-success-fg' : value < 0 ? 'text-danger' : 'text-warning-fg';

function SheetBody({
    sheet,
    accountName,
    date,
}: {
    sheet: DaySheet;
    accountName: string;
    date: string;
}) {
    const t = useTranslations('dailyClosing');
    const ta = useTranslations('accounts');
    const format = useFormat();

    return (
        <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">
                {accountName} — {format.date(date)}
            </p>
            <Table>
                <THead>
                    <Th>{t('item')}</Th>
                    <Th className="text-end">{t('count')}</Th>
                    <Th className="text-end">{t('amount')}</Th>
                </THead>
                <TBody>
                    <tr>
                        <Td className="font-semibold">{t('opening')}</Td>
                        <Td />
                        <Td className="text-end tabular-nums">{format.money(sheet.opening)}</Td>
                    </tr>
                    {sheet.bySource.map((row) => (
                        <tr key={`${row.direction}:${row.source}`}>
                            <Td>
                                {row.direction === 'in' ? '＋ ' : '－ '}
                                {ta(`sources.${row.source}`)}
                            </Td>
                            <Td className="text-end tabular-nums">{format.number(row.entries)}</Td>
                            <Td className="text-end tabular-nums">{format.money(row.total)}</Td>
                        </tr>
                    ))}
                    <tr>
                        <Td className="font-semibold">{t('receipts')}</Td>
                        <Td />
                        <Td className="text-end tabular-nums">{format.money(sheet.totalIn)}</Td>
                    </tr>
                    <tr>
                        <Td className="font-semibold">{t('payments')}</Td>
                        <Td />
                        <Td className="text-end tabular-nums">{format.money(sheet.totalOut)}</Td>
                    </tr>
                    <tr className="bg-surface-2">
                        <Td className="font-semibold">{t('expected')}</Td>
                        <Td />
                        <Td className="text-end font-semibold tabular-nums">
                            {format.money(sheet.expected)}
                        </Td>
                    </tr>
                </TBody>
            </Table>
        </div>
    );
}

function CloseForm({
    accountId,
    accountName,
    date,
    sheet,
    locked,
}: {
    accountId: string;
    accountName: string;
    date: string;
    sheet: DaySheet;
    locked: boolean;
}) {
    const t = useTranslations('dailyClosing');
    const format = useFormat();
    const [counted, setCounted] = useState('');
    const [note, setNote] = useState('');
    const [printing, setPrinting] = useState(false);
    const close = useAction(closeDay, t('closed'), [...BOOKS, 'overview']);

    const value = counted === '' ? null : Number(counted);
    const variance = value === null ? null : Math.round((value - sheet.expected) * 100) / 100;
    const needsNote = variance !== null && variance !== 0;
    const invalid =
        value === null || Number.isNaN(value) || value < 0 || (needsNote && !note.trim());

    return (
        <>
            <Card>
                <CardHeader title={t('daySheet')}>
                    <Button variant="secondary" size="sm" onClick={() => setPrinting(true)}>
                        <Printer className="size-4" />
                        {t('printSheet')}
                    </Button>
                </CardHeader>
                <div className="grid gap-6 p-5 lg:grid-cols-2">
                    <SheetBody sheet={sheet} accountName={accountName} date={date} />
                    <form
                        className="flex flex-col gap-4"
                        onSubmit={(event) => {
                            event.preventDefault();
                            if (invalid || value === null) return;
                            close.mutate(
                                { accountId, date, counted: value, note },
                                {
                                    onSuccess: () => {
                                        setCounted('');
                                        setNote('');
                                    },
                                },
                            );
                        }}
                    >
                        {locked ? (
                            <p role="alert" className="flex items-center gap-2 text-sm text-muted">
                                <Lock className="size-4" aria-hidden />
                                {t('alreadyClosed')}
                            </p>
                        ) : (
                            <>
                                <Field label={t('counted')}>
                                    <Input
                                        type="number"
                                        min={0}
                                        step="0.01"
                                        value={counted}
                                        onChange={(event) => setCounted(event.target.value)}
                                    />
                                </Field>
                                <p className="text-sm">
                                    {t('variance')}:{' '}
                                    <span
                                        className={`font-semibold tabular-nums ${
                                            variance === null ? '' : varianceClass(variance)
                                        }`}
                                    >
                                        {variance === null ? '—' : format.money(variance)}
                                    </span>
                                </p>
                                <Field
                                    label={t('note')}
                                    hint={needsNote ? t('noteRequired') : undefined}
                                >
                                    <Input
                                        value={note}
                                        onChange={(event) => setNote(event.target.value)}
                                    />
                                </Field>
                                <Button
                                    type="submit"
                                    disabled={invalid}
                                    isLoading={close.isPending}
                                >
                                    {t('closeDay')}
                                </Button>
                            </>
                        )}
                    </form>
                </div>
            </Card>
            <Modal
                open={printing}
                onClose={() => setPrinting(false)}
                title={t('daySheet')}
                size="md"
            >
                <SheetBody sheet={sheet} accountName={accountName} date={date} />
                {value !== null && variance !== null && (
                    <p className="mt-4 text-sm">
                        {t('counted')}: {format.money(value)} — {t('variance')}:{' '}
                        {format.money(variance)}
                    </p>
                )}
                <div className="no-print mt-5 flex justify-end">
                    <Button onClick={() => window.print()}>
                        <Printer className="size-4" />
                        {t('print')}
                    </Button>
                </div>
            </Modal>
        </>
    );
}

function ClosingsList({ closings, isAdmin }: { closings: Closing[]; isAdmin: boolean }) {
    const t = useTranslations('dailyClosing');
    const format = useFormat();
    const reopen = useAction(reopenDay, t('reopened'), [...BOOKS, 'overview']);

    return (
        <Card>
            <CardHeader title={t('history')} />
            {closings.length === 0 ? (
                <EmptyState message={t('noClosings')} />
            ) : (
                <Table>
                    <THead>
                        <Th>{t('date')}</Th>
                        <Th>{t('account')}</Th>
                        <Th className="text-end">{t('receipts')}</Th>
                        <Th className="text-end">{t('payments')}</Th>
                        <Th className="text-end">{t('expected')}</Th>
                        <Th className="text-end">{t('counted')}</Th>
                        <Th className="text-end">{t('variance')}</Th>
                        <Th>{t('note')}</Th>
                        {isAdmin && <Th />}
                    </THead>
                    <TBody>
                        {closings.map((closing) => (
                            <tr key={closing.id}>
                                <Td className="text-xs whitespace-nowrap">
                                    {format.date(closing.date)}
                                </Td>
                                <Td>{closing.account}</Td>
                                <Td className="text-end tabular-nums">
                                    {format.money(closing.totalIn)}
                                </Td>
                                <Td className="text-end tabular-nums">
                                    {format.money(closing.totalOut)}
                                </Td>
                                <Td className="text-end tabular-nums">
                                    {format.money(closing.expected)}
                                </Td>
                                <Td className="text-end tabular-nums">
                                    {format.money(closing.counted)}
                                </Td>
                                <Td className="text-end">
                                    <span
                                        className={`font-semibold tabular-nums ${varianceClass(closing.variance)}`}
                                    >
                                        {format.money(closing.variance)}
                                    </span>
                                </Td>
                                <Td className="max-w-48 truncate text-xs text-muted">
                                    {closing.note || '—'}
                                </Td>
                                {isAdmin && (
                                    <Td className="text-end">
                                        {closing.isLatest ? (
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                disabled={reopen.isPending}
                                                onClick={() => reopen.mutate(closing.id)}
                                            >
                                                <Undo2 className="size-4" />
                                                {t('reopen')}
                                            </Button>
                                        ) : (
                                            <Badge>{t('locked')}</Badge>
                                        )}
                                    </Td>
                                )}
                            </tr>
                        ))}
                    </TBody>
                </Table>
            )}
        </Card>
    );
}

function DailyClosingContent() {
    const t = useTranslations('dailyClosing');
    const canWrite = useCan('accountant');
    const session = useSession();
    const accounts = useAccounts();
    const closings = useClosings();
    const [accountId, setAccountId] = useState('');
    const [date, setDate] = useState(isoDate());

    const list = (accounts.data ?? []).filter((account) => account.isActive);
    const selected = accountId || list[0]?.id || '';
    const account = list.find((item) => item.id === selected);
    const sheet = useDaySheet(selected, date);
    const locked = (closings.data ?? []).some(
        (closing) => closing.accountId === selected && closing.date >= date,
    );

    return (
        <>
            <PageHeader title={t('title')} description={t('description')} />
            <QueryGate queries={[accounts, closings]}>
                <Card className="no-print flex flex-wrap items-end gap-3 p-3">
                    <Field label={t('account')} className="w-56">
                        <Select
                            value={selected}
                            onChange={(event) => setAccountId(event.target.value)}
                        >
                            {list.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </Select>
                    </Field>
                    <Field label={t('date')} className="w-44">
                        <Input
                            type="date"
                            max={isoDate()}
                            value={date}
                            onChange={(event) => setDate(event.target.value)}
                        />
                    </Field>
                </Card>
                {account && (
                    <QueryGate queries={[sheet]}>
                        {sheet.data && (
                            <CloseForm
                                key={`${selected}:${date}`}
                                accountId={selected}
                                accountName={account.name}
                                date={date}
                                sheet={sheet.data}
                                locked={locked || !canWrite}
                            />
                        )}
                    </QueryGate>
                )}
                <ClosingsList
                    closings={closings.data ?? []}
                    isAdmin={session.data?.role === 'admin'}
                />
            </QueryGate>
        </>
    );
}

export default function DailyClosingPage() {
    const t = useTranslations('dailyClosing');
    const canView = useCan('accountant');

    if (!canView) {
        return (
            <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
                <Lock className="size-6 text-subtle" aria-hidden />
                <p className="text-sm text-muted">{t('noAccess')}</p>
            </div>
        );
    }

    return <DailyClosingContent />;
}
