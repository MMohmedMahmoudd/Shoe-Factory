'use client';

import { useTranslations } from 'next-intl';
import Modal from '@/shared/components/Modal';
import { Table, TBody, Td, Th, THead } from '@/shared/components/Table';
import { changesOf } from '../services/audit.service';
import type { AuditRow } from '../types/audit.types';

const show = (value: unknown) =>
    value === undefined || value === null
        ? '—'
        : typeof value === 'object'
          ? JSON.stringify(value)
          : String(value);

export default function DiffModal({ row, onClose }: { row: AuditRow; onClose: () => void }) {
    const t = useTranslations('auditLog');
    const changes = changesOf(row);

    return (
        <Modal
            open
            onClose={onClose}
            title={`${t(`tables.${row.table_name}`)} • ${t(`actions.${row.action}`)}`}
            description={row.record_id}
            size="lg"
        >
            {changes.length === 0 ? (
                <p className="p-5 text-sm text-muted">{t('noChanges')}</p>
            ) : (
                <Table>
                    <THead>
                        <Th>{t('field')}</Th>
                        <Th>{t('before')}</Th>
                        <Th>{t('after')}</Th>
                    </THead>
                    <TBody>
                        {changes.map((change) => (
                            <tr key={change.key}>
                                <Td className="font-mono text-xs">{change.key}</Td>
                                <Td className="text-xs break-all text-danger" dir="auto">
                                    {show(change.before)}
                                </Td>
                                <Td className="text-xs break-all text-success-fg" dir="auto">
                                    {show(change.after)}
                                </Td>
                            </tr>
                        ))}
                    </TBody>
                </Table>
            )}
        </Modal>
    );
}
