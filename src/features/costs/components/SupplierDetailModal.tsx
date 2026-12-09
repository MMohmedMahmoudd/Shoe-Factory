'use client';

import { useTranslations } from 'next-intl';
import Modal from '@/shared/components/Modal';
import { EmptyState, QueryGate } from '@/shared/components/States';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { useFormat } from '@/shared/hooks/useFormat';
import { useSupplierBills, useSupplierPayments } from '../hooks/useCosts';
import type { SupplierBalance } from '../types/costs.types';

export default function SupplierDetailModal({
    supplier,
    onClose,
}: {
    supplier: SupplierBalance;
    onClose: () => void;
}) {
    const t = useTranslations('costs');
    const format = useFormat();
    const bills = useSupplierBills(supplier.supplierId);
    const payments = useSupplierPayments(supplier.supplierId);

    return (
        <Modal
            open
            onClose={onClose}
            title={t('detail.title')}
            description={supplier.name}
            size="lg"
        >
            <QueryGate queries={[bills, payments]}>
                <div className="flex flex-col gap-6">
                    <section className="flex flex-col gap-2">
                        <h3 className="text-sm font-semibold">{t('detail.bills')}</h3>
                        {(bills.data ?? []).length === 0 ? (
                            <EmptyState />
                        ) : (
                            <Table>
                                <THead>
                                    <Th>{t('bill.number')}</Th>
                                    <Th>{t('bill.billDate')}</Th>
                                    <Th>{t('bill.dueDate')}</Th>
                                    <Th>{t('bill.amount')}</Th>
                                    <Th>{t('bill.note')}</Th>
                                </THead>
                                <TBody>
                                    {(bills.data ?? []).map((bill) => (
                                        <tr key={bill.id}>
                                            <Td dir="ltr" className="text-start">
                                                {bill.billNumber || '—'}
                                            </Td>
                                            <Td>{format.date(bill.billDate)}</Td>
                                            <Td>{format.date(bill.dueDate)}</Td>
                                            <Td className="tabular-nums">
                                                {format.money(bill.amount)}
                                            </Td>
                                            <Td>{bill.note}</Td>
                                        </tr>
                                    ))}
                                </TBody>
                            </Table>
                        )}
                    </section>
                    <section className="flex flex-col gap-2">
                        <h3 className="text-sm font-semibold">{t('detail.payments')}</h3>
                        {(payments.data ?? []).length === 0 ? (
                            <EmptyState />
                        ) : (
                            <Table>
                                <THead>
                                    <Th>{t('pay.date')}</Th>
                                    <Th>{t('pay.amount')}</Th>
                                    <Th>{t('pay.description')}</Th>
                                </THead>
                                <TBody>
                                    {(payments.data ?? []).map((payment) => (
                                        <tr key={payment.id}>
                                            <Td>{format.date(payment.txnDate)}</Td>
                                            <Td className="tabular-nums">
                                                {format.money(payment.amount)}
                                            </Td>
                                            <Td>{payment.description}</Td>
                                        </tr>
                                    ))}
                                </TBody>
                            </Table>
                        )}
                    </section>
                </div>
            </QueryGate>
        </Modal>
    );
}
