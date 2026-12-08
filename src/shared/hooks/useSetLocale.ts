'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { LOCALE_COOKIE, type AppLocale } from '@/i18n/routing';

/**
 * The active locale lives in a cookie rather than a URL segment, so switching it means writing
 * the cookie and asking the server to re-render with the new messages.
 */
export function useSetLocale() {
    const router = useRouter();

    return useCallback(
        (locale: AppLocale) => {
            document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
            router.refresh();
        },
        [router],
    );
}
