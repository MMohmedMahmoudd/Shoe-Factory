'use client';

import { useState } from 'react';
import {
    ArrowLeftRight,
    Banknote,
    Landmark,
    Lock,
    Pencil,
    Plus,
    Tags,
    TrendingUp,
} from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCan } from '@/features/auth';
import Badge from '@/shared/components/Badge';
import Button from '@/shared/components/Button';
import { Card, PageHeader } from '@/shared/components/Card';
import { QueryGate } from '@/shared/components/States';
import { useFormat } from '@/shared/hooks/useFormat';
import { useAccounts, useCategories } from '../hooks/useAccounts';
import type { Account } from '../types/accounts.types';
import AccountFormModal from './AccountFormModal';
import CategoriesModal from './CategoriesModal';
import EntryModal from './EntryModal';
import LedgerView from './LedgerView';
import TransferModal from './TransferModal';

type Dialog =
    | { type: 'account'; account: Account | null }
    | { type: 'entry'; kind: 'expense' | 'income' }
    | { type: 'transfer' }
    | { type: 'categories' };

function AccountsContent() {
    const t = useTranslations('accounts');
    const format = useFormat();
    const canWrite = useCan('accountant');
    const accounts = useAccounts();
    const categories = useCategories();
    const [dialog, setDialog] = useState<Dialog | null>(null);
    const close = () => setDialog(null);
    const list = accounts.data ?? [];
    const cats = categories.data ?? [];

    return (
        <>
            <PageHeader title={t('title')} description={t('description')}>
                {canWrite && (
                    <>
                        <Button
                            size="sm"
                            onClick={() => setDialog({ type: 'entry', kind: 'expense' })}
                        >
                            <Plus className="size-4" />
                            {t('newExpense')}
                        </Button>
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setDialog({ type: 'entry', kind: 'income' })}
                        >
                            <TrendingUp className="size-4" />
                            {t('newIncome')}
                        </Button>
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setDialog({ type: 'transfer' })}
                        >
                            <ArrowLeftRight className="size-4" />
                            {t('newTransfer')}
                        </Button>
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setDialog({ type: 'categories' })}
                        >
                            <Tags className="size-4" />
                            {t('categories')}
                        </Button>
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setDialog({ type: 'account', account: null })}
                        >
                            <Landmark className="size-4" />
                            {t('newAccount')}
                        </Button>
                    </>
                )}
            </PageHeader>
            <QueryGate queries={[accounts, categories]}>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {list.map((account) => (
                        <Card key={account.id} className="flex flex-col gap-2 p-4">
                            <header className="flex items-center justify-between gap-2">
                                <span className="flex items-center gap-2 text-sm font-semibold">
                                    {account.kind === 'cash' ? (
                                        <Banknote className="size-4 text-subtle" aria-hidden />
                                    ) : (
                                        <Landmark className="size-4 text-subtle" aria-hidden />
                                    )}
                                    {account.name}
                                </span>
                                <span className="flex items-center gap-1">
                                    <Badge tone={account.isActive ? 'success' : 'neutral'}>
                                        {t(`kinds.${account.kind}`)}
                                    </Badge>
                                    {canWrite && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            aria-label={t('editAccount')}
                                            onClick={() => setDialog({ type: 'account', account })}
                                        >
                                            <Pencil className="size-4" />
                                        </Button>
                                    )}
                                </span>
                            </header>
                            <p
                                className={
                                    'text-2xl font-semibold tabular-nums ' +
                                    (account.balance < 0 ? 'text-danger' : 'text-fg')
                                }
                            >
                                {format.money(account.balance)}
                            </p>
                            <p className="text-xs text-muted">
                                {t('opening', { amount: format.money(account.openingBalance) })}
                            </p>
                        </Card>
                    ))}
                </div>
                <LedgerView accounts={list} canWrite={canWrite} />
            </QueryGate>
            {dialog?.type === 'account' && (
                <AccountFormModal account={dialog.account} onClose={close} />
            )}
            {dialog?.type === 'entry' && (
                <EntryModal kind={dialog.kind} accounts={list} categories={cats} onClose={close} />
            )}
            {dialog?.type === 'transfer' && <TransferModal accounts={list} onClose={close} />}
            {dialog?.type === 'categories' && <CategoriesModal categories={cats} onClose={close} />}
        </>
    );
}

export default function AccountsPage() {
    const t = useTranslations('accounts');
    const canView = useCan('accountant');

    if (!canView) {
        return (
            <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
                <Lock className="size-6 text-subtle" aria-hidden />
                <p className="text-sm text-muted">{t('noAccess')}</p>
            </div>
        );
    }

    return <AccountsContent />;
}
