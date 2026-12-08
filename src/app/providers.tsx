'use client';

import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { Toaster } from 'sonner';

function ThemedToaster({ rtl }: { rtl: boolean }) {
    const { resolvedTheme } = useTheme();

    return (
        <Toaster
            position="top-center"
            richColors
            dir={rtl ? 'rtl' : 'ltr'}
            theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
        />
    );
}

export default function Providers({ children }: { children: React.ReactNode }) {
    const locale = useLocale();
    const appName = useTranslations('common')('appName');
    const [queryClient] = useState(
        () =>
            new QueryClient({
                defaultOptions: {
                    queries: {
                        // Cached data is reused to keep Supabase egress low: writes refetch what
                        // they change (see useAction), and tab switches download nothing.
                        staleTime: 5 * 60_000,
                        gcTime: 60 * 60_000,
                        refetchOnWindowFocus: false,
                        retry: 1,
                    },
                },
            }),
    );

    // Switching language swaps the messages without a page load; keep the document in step.
    useEffect(() => {
        document.documentElement.lang = locale;
        document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
        document.title = appName;
    }, [locale, appName]);

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            <ThemedToaster rtl={locale === 'ar'} />
        </QueryClientProvider>
    );
}
