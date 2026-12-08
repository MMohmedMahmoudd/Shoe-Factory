'use client';

import { useTranslations } from 'next-intl';
import AuthLayout from '../layouts/AuthLayout';

export default function SetupNotice() {
    const t = useTranslations('auth.setup');

    return (
        <AuthLayout title={t('title')} description={t('description')}>
            <pre dir="ltr" className="overflow-x-auto rounded-md bg-surface-2 p-3 text-[11px]">
                {'NEXT_PUBLIC_SUPABASE_URL=\nNEXT_PUBLIC_SUPABASE_ANON_KEY='}
            </pre>
        </AuthLayout>
    );
}
