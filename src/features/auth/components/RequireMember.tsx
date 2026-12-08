'use client';

import React, { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import Button from '@/shared/components/Button';
import { ErrorState, LoadingState } from '@/shared/components/States';
import { isSupabaseConfigured } from '@/shared/lib/supabase/env';
import { useSession, useSignOut } from '../hooks/useSession';
import AuthLayout from '../layouts/AuthLayout';
import SetupNotice from './SetupNotice';

function Gate({ children }: { children: React.ReactNode }) {
    const t = useTranslations('auth.pending');
    const session = useSession();
    const signOut = useSignOut();
    const signedOut = session.data === null;

    // The database refuses signed-out requests; this only sends the visitor to sign in.
    useEffect(() => {
        if (signedOut) window.location.replace('/login');
    }, [signedOut]);

    if (session.isPending || signedOut) return <LoadingState />;
    if (session.isError) return <ErrorState onRetry={() => session.refetch()} />;

    if (!session.data?.isActive) {
        return (
            <AuthLayout title={t('title')} description={t('description')}>
                <div className="flex gap-3">
                    <Button onClick={() => session.refetch()}>{t('check')}</Button>
                    <Button variant="secondary" onClick={signOut}>
                        {t('signOut')}
                    </Button>
                </div>
            </AuthLayout>
        );
    }

    return <>{children}</>;
}

/** Only approved accounts reach the application. */
export default function RequireMember({ children }: { children: React.ReactNode }) {
    return isSupabaseConfigured ? <Gate>{children}</Gate> : <SetupNotice />;
}
