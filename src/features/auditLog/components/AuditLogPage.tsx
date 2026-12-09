'use client';

import { useState } from 'react';
import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, PageHeader } from '@/shared/components/Card';
import { Input, Select } from '@/shared/components/Field';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { useActors, useAuditLog } from '../hooks/useAudit';
import {
    AUDIT_ACTIONS,
    AUDIT_TABLES,
    type AuditAction,
    type AuditFilters,
    type AuditRow,
    type AuditTable,
} from '../types/audit.types';
import DiffModal from './DiffModal';

const TONES = { insert: 'success', update: 'info', delete: 'danger' } as const;

function AuditContent() {
    const t = useTranslations('auditLog');
    const format = useFormat();
    const [filters, setFilters] = useState<AuditFilters>({
        table: 'all',
        action: 'all',
        from: '',
        to: '',
    });
    const [selected, setSelected] = useState<AuditRow | null>(null);
    const log = useAuditLog(filters);
    const actors = useActors();
    const rows = log.data?.pages.flat() ?? [];

    return (
        <>
            <PageHeader title={t('title')} description={t('description')} />
            <Card className="flex flex-wrap items-center gap-3 p-3">
                <Select
                    aria-label={t('table')}
                    value={filters.table}
                    onChange={(event) =>
                        setFilters({ ...filters, table: event.target.value as 'all' | AuditTable })
                    }
                    className="h-9 w-52"
                >
                    <option value="all">{t('allTables')}</option>
                    {AUDIT_TABLES.map((value) => (
                        <option key={value} value={value}>
                            {t(`tables.${value}`)}
                        </option>
                    ))}
                </Select>
                <Select
                    aria-label={t('action')}
                    value={filters.action}
                    onChange={(event) =>
                        setFilters({
                            ...filters,
                            action: event.target.value as 'all' | AuditAction,
                        })
                    }
                    className="h-9 w-40"
                >
                    <option value="all">{t('allActions')}</option>
                    {AUDIT_ACTIONS.map((value) => (
                        <option key={value} value={value}>
                            {t(`actions.${value}`)}
                        </option>
                    ))}
                </Select>
                {(['from', 'to'] as const).map((key) => (
                    <label key={key} className="flex items-center gap-2 text-xs font-semibold">
                        {t(key)}
                        <Input
                            type="date"
                            value={filters[key]}
                            onChange={(event) =>
                                setFilters({ ...filters, [key]: event.target.value })
                            }
                            className="h-9 w-44"
                        />
                    </label>
                ))}
            </Card>
            <Card>
                <QueryGate queries={[log]}>
                    {rows.length === 0 ? (
                        <EmptyState message={t('empty')} />
                    ) : (
                        <Table>
                            <THead>
                                <Th>{t('when')}</Th>
                                <Th>{t('who')}</Th>
                                <Th>{t('table')}</Th>
                                <Th>{t('action')}</Th>
                                <Th>{t('record')}</Th>
                            </THead>
                            <TBody>
                                {rows.map((row) => (
                                    <tr
                                        key={row.id}
                                        onClick={() => setSelected(row)}
                                        className="cursor-pointer hover:bg-surface-2"
                                    >
                                        <Td className="text-xs whitespace-nowrap">
                                            {format.dateTime(row.created_at)}
                                        </Td>
                                        <Td>
                                            {(row.actor && actors.data?.get(row.actor)) || '—'}
                                        </Td>
                                        <Td>{t(`tables.${row.table_name}`)}</Td>
                                        <Td>
                                            <Badge tone={TONES[row.action]}>
                                                {t(`actions.${row.action}`)}
                                            </Badge>
                                        </Td>
                                        <Td className="font-mono text-xs text-muted" dir="ltr">
                                            {row.record_id.slice(0, 8)}
                                        </Td>
                                    </tr>
                                ))}
                            </TBody>
                        </Table>
                    )}
                </QueryGate>
                {log.hasNextPage && (
                    <div className="flex justify-center border-t border-line p-3">
                        <Button
                            variant="secondary"
                            size="sm"
                            isLoading={log.isFetchingNextPage}
                            onClick={() => log.fetchNextPage()}
                        >
                            {t('loadMore')}
                        </Button>
                    </div>
                )}
            </Card>
            {selected && <DiffModal row={selected} onClose={() => setSelected(null)} />}
        </>
    );
}

export default function AuditLogPage() {
    const t = useTranslations('auditLog');
    const canView = useCan('accountant');

    if (!canView) {
        return (
            <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
                <Lock className="size-6 text-subtle" aria-hidden />
                <p className="text-sm text-muted">{t('noAccess')}</p>
            </div>
        );
    }
    return <AuditContent />;
}
