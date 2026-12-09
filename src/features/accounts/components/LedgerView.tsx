'use client';

import { useState } from 'react';
import { Undo2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, CardHeader } from '@/shared/components/Card';
import { matches, SearchInput } from '@/shared/components/Controls';
import { Input, Select } from '@/shared/components/Field';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLedger } from '../hooks/useAccounts';
import {
    REVERSIBLE_SOURCES,
    SOURCES,
    type Account,
    type LedgerEntry,
    type LedgerFilters,
} from '../types/accounts.types';
import ReverseModal from './ReverseModal';

const INITIAL: LedgerFilters = {
    accountId: 'all',
    direction: 'all',
    source: 'all',
    from: '',
    to: '',
};

export default function LedgerView({
    accounts,
    canWrite,
}: {
    accounts: Account[];
    canWrite: boolean;
}) {
    const t = useTranslations('accounts');
    const tc = useTranslations('common');
    const format = useFormat();
    const [filters, setFilters] = useState(INITIAL);
    const [search, setSearch] = useState('');
    const [reversing, setReversing] = useState<LedgerEntry | null>(null);
    const ledger = useLedger(filters);
    const set = <K extends keyof LedgerFilters>(key: K, value: LedgerFilters[K]) =>
        setFilters((current) => ({ ...current, [key]: value }));

    const rows = (ledger.data ?? []).filter((entry) =>
        matches(search, entry.description, entry.category, entry.supplier, entry.account),
    );
    const capped = (ledger.data?.length ?? 0) >= 300;

    return (
        <Card>
            <CardHeader title={t('ledger')} description={capped ? t('ledgerCapped') : undefined} />
            <div className="flex flex-wrap items-center gap-3 border-b border-line p-3">
                <SearchInput value={search} onChange={setSearch} placeholder={t('search')} />
                <Select
                    aria-label={t('fields.account')}
                    value={filters.accountId}
                    onChange={(event) => set('accountId', event.target.value)}
                    className="h-9 w-44"
                >
                    <option value="all">{t('allAccounts')}</option>
                    {accounts.map((account) => (
                        <option key={account.id} value={account.id}>
                            {account.name}
                        </option>
                    ))}
                </Select>
                <Select
                    aria-label={t('fields.direction')}
                    value={filters.direction}
                    onChange={(event) =>
                        set('direction', event.target.value as LedgerFilters['direction'])
                    }
                    className="h-9 w-36"
                >
                    <option value="all">{t('allDirections')}</option>
                    <option value="in">{t('directions.in')}</option>
                    <option value="out">{t('directions.out')}</option>
                </Select>
                <Select
                    aria-label={t('fields.source')}
                    value={filters.source}
                    onChange={(event) =>
                        set('source', event.target.value as LedgerFilters['source'])
                    }
                    className="h-9 w-44"
                >
                    <option value="all">{t('allSources')}</option>
                    {SOURCES.map((source) => (
                        <option key={source} value={source}>
                            {t(`sources.${source}`)}
                        </option>
                    ))}
                </Select>
                <Input
                    type="date"
                    aria-label={t('fields.from')}
                    value={filters.from}
                    onChange={(event) => set('from', event.target.value)}
                    className="h-9 w-40"
                />
                <Input
                    type="date"
                    aria-label={t('fields.to')}
                    value={filters.to}
                    onChange={(event) => set('to', event.target.value)}
                    className="h-9 w-40"
                />
            </div>
            <QueryGate queries={[ledger]}>
                {rows.length === 0 ? (
                    <EmptyState message={t('noEntries')} />
                ) : (
                    <Table>
                        <THead>
                            <Th>{t('fields.date')}</Th>
                            <Th>{t('fields.account')}</Th>
                            <Th>{t('fields.source')}</Th>
                            <Th>{t('fields.details')}</Th>
                            <Th className="text-end">{t('directions.in')}</Th>
                            <Th className="text-end">{t('directions.out')}</Th>
                            {canWrite && <Th className="text-end">{tc('actions')}</Th>}
                        </THead>
                        <TBody>
                            {rows.map((entry) => {
                                const detail = [entry.category, entry.supplier, entry.description]
                                    .filter(Boolean)
                                    .join(' — ');
                                const canReverse =
                                    REVERSIBLE_SOURCES.includes(entry.source) && !entry.isReversed;
                                return (
                                    <tr
                                        key={entry.id}
                                        className={entry.isReversed ? 'opacity-60' : ''}
                                    >
                                        <Td className="text-xs whitespace-nowrap">
                                            {format.date(entry.date)}
                                        </Td>
                                        <Td>{entry.account}</Td>
                                        <Td>
                                            <Badge
                                                tone={
                                                    entry.direction === 'in' ? 'success' : 'warning'
                                                }
                                            >
                                                {t(`sources.${entry.source}`)}
                                            </Badge>
                                            {entry.isReversed && (
                                                <Badge tone="neutral" className="ms-1">
                                                    {t('reversedBadge')}
                                                </Badge>
                                            )}
                                        </Td>
                                        <Td className="max-w-xs truncate text-xs text-muted">
                                            {detail || '—'}
                                        </Td>
                                        <Td className="text-end whitespace-nowrap tabular-nums">
                                            {entry.direction === 'in'
                                                ? format.money(entry.amount)
                                                : ''}
                                        </Td>
                                        <Td className="text-end whitespace-nowrap tabular-nums">
                                            {entry.direction === 'out'
                                                ? format.money(entry.amount)
                                                : ''}
                                        </Td>
                                        {canWrite && (
                                            <Td className="text-end">
                                                {canReverse && (
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        aria-label={t('reverse')}
                                                        title={t('reverse')}
                                                        onClick={() => setReversing(entry)}
                                                    >
                                                        <Undo2 className="size-4" />
                                                    </Button>
                                                )}
                                            </Td>
                                        )}
                                    </tr>
                                );
                            })}
                        </TBody>
                    </Table>
                )}
            </QueryGate>
            {reversing && <ReverseModal entry={reversing} onClose={() => setReversing(null)} />}
        </Card>
    );
}
