'use client';

import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTheme } from 'next-themes';
import { Toaster } from 'sonner';

function ThemedToaster() {
    const { resolvedTheme } = useTheme();

    return (
        <Toaster
            position="top-center"
            richColors
            dir="rtl"
            theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
        />
    );
}

export default function Providers({ children }: { children: React.ReactNode }) {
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

    return (
        <QueryClientProvider client={queryClient}>
            {children}
            <ThemedToaster />
        </QueryClientProvider>
    );
}
