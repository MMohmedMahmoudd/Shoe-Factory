'use client';

import React from 'react';
import { AlertTriangle, Inbox } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Button from './Button';

export function EmptyState({
    message,
    children,
}: {
    message?: string;
    children?: React.ReactNode;
}) {
    const t = useTranslations('common');

    return (
        <div className="flex flex-col items-center gap-3 px-4 py-12 text-center">
            <span className="grid size-12 place-items-center rounded-full bg-surface-2">
                <Inbox className="size-6 text-subtle" aria-hidden />
            </span>
            <p className="text-sm text-muted">{message ?? t('noResults')}</p>
            {children}
        </div>
    );
}

export function LoadingState() {
    const t = useTranslations('common');

    return (
        <div role="status" className="flex items-center justify-center gap-3 py-16 text-muted">
            <span className="size-5 animate-spin rounded-full border-2 border-line border-t-primary" />
            <span className="text-sm">{t('loading')}</span>
        </div>
    );
}

export function ErrorState({ onRetry }: { onRetry: () => void }) {
    const t = useTranslations('common');

    return (
        <div role="alert" className="flex flex-col items-center gap-3 py-16 text-center">
            <AlertTriangle className="size-6 text-danger" aria-hidden />
            <p className="text-sm text-muted">{t('loadError')}</p>
            <Button variant="secondary" size="sm" onClick={onRetry}>
                {t('retry')}
            </Button>
        </div>
    );
}

type QueryLike = { data: unknown; isError: boolean; refetch: () => unknown };

/** Shows loading or error for the page's queries, then the content once all have data. */
export function QueryGate({
    queries,
    children,
}: {
    queries: QueryLike[];
    children: React.ReactNode;
}) {
    if (queries.some((query) => query.isError && query.data === undefined)) {
        return <ErrorState onRetry={() => queries.forEach((query) => query.refetch())} />;
    }
    if (queries.some((query) => query.data === undefined)) return <LoadingState />;
    return <>{children}</>;
}
