'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card } from '@/shared/components/Card';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { isoDate } from '@/shared/lib/date';
import { useSupplierBalances } from '../hooks/useCosts';
import { isOverdue } from '../services/costs.service';
import type { SupplierBalance } from '../types/costs.types';
import BillModal from './BillModal';
import PaySupplierModal from './PaySupplierModal';
import SupplierDetailModal from './SupplierDetailModal';

type Dialog = { kind: 'bill' | 'pay' | 'detail'; supplier: SupplierBalance } | null;

export default function SuppliersView() {
    const t = useTranslations('costs');
    const format = useFormat();
    const canWrite = useCan('accountant');
    const query = useSupplierBalances();
    const [dialog, setDialog] = useState<Dialog>(null);
    const rows = query.data ?? [];
    const today = isoDate();
    const totalOwed = rows.reduce((sum, row) => sum + row.owed, 0);
    const close = () => setDialog(null);

    return (
        <QueryGate queries={[query]}>
            <Card>
                {rows.length === 0 ? (
                    <EmptyState />
                ) : (
                    <Table>
                        <THead>
                            <Th>{t('suppliers.name')}</Th>
                            <Th>{t('suppliers.billed')}</Th>
                            <Th>{t('suppliers.paid')}</Th>
                            <Th>{t('suppliers.owed')}</Th>
                            <Th>{t('suppliers.oldestDue')}</Th>
                            <Th>
                                <span className="sr-only">{t('suppliers.actions')}</span>
                            </Th>
                        </THead>
                        <TBody>
                            {rows.map((row) => (
                                <tr key={row.supplierId}>
                                    <Td className="font-medium">{row.name}</Td>
                                    <Td className="tabular-nums">{format.money(row.billed)}</Td>
                                    <Td className="tabular-nums">{format.money(row.paid)}</Td>
                                    <Td className="font-semibold tabular-nums">
                                        {format.money(row.owed)}
                                    </Td>
                                    <Td>
                                        {row.owed > 0 ? format.date(row.oldestDue) : '—'}
                                        {isOverdue(row, today) && (
                                            <Badge tone="danger" className="ms-2">
                                                {t('suppliers.overdue')}
                                            </Badge>
                                        )}
                                    </Td>
                                    <Td>
                                        <div className="flex flex-wrap gap-2">
                                            <Button
                                                size="sm"
                                                variant="ghost"
                                                onClick={() =>
                                                    setDialog({ kind: 'detail', supplier: row })
                                                }
                                            >
                                                {t('suppliers.details')}
                                            </Button>
                                            {canWrite && (
                                                <>
                                                    <Button
                                                        size="sm"
                                                        variant="secondary"
                                                        onClick={() =>
                                                            setDialog({
                                                                kind: 'bill',
                                                                supplier: row,
                                                            })
                                                        }
                                                    >
                                                        {t('suppliers.addBill')}
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        disabled={row.owed <= 0}
                                                        onClick={() =>
                                                            setDialog({
                                                                kind: 'pay',
                                                                supplier: row,
                                                            })
                                                        }
                                                    >
                                                        {t('suppliers.pay')}
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </Td>
                                </tr>
                            ))}
                        </TBody>
                    </Table>
                )}
            </Card>
            <p className="text-sm font-semibold text-fg">
                {t('suppliers.totalOwed', { value: format.money(totalOwed) })}
            </p>
            {dialog?.kind === 'bill' && <BillModal supplier={dialog.supplier} onClose={close} />}
            {dialog?.kind === 'pay' && (
                <PaySupplierModal supplier={dialog.supplier} onClose={close} />
            )}
            {dialog?.kind === 'detail' && (
                <SupplierDetailModal supplier={dialog.supplier} onClose={close} />
            )}
        </QueryGate>
    );
}
