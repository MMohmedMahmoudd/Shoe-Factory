'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { toErrorKey } from '@/shared/lib/errors';

/**
 * A write operation: shows a translated success or error toast and refetches data afterwards.
 * Everything is invalidated because one action often changes several screens (a new batch
 * moves material stock, alerts and the dashboard).
 */
export function useAction<TInput = void, TResult = void>(
    action: (input: TInput) => Promise<TResult>,
    successMessage?: string,
) {
    const queryClient = useQueryClient();
    const t = useTranslations('errors');

    return useMutation({
        mutationFn: action,
        onSuccess: () => {
            if (successMessage) toast.success(successMessage);
            return queryClient.invalidateQueries();
        },
        onError: (error) => {
            const { key, detail } = toErrorKey(error);
            toast.error(t(key, { detail }));
        },
    });
}
