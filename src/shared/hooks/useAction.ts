'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { toErrorKey } from '@/shared/lib/errors';
import type { QueryName } from '@/shared/lib/queries';

/**
 * A write operation: shows a translated success or error toast, then refetches the data the
 * write `affects`. It refetches after a failure too, which is often caused by stale data.
 */
export function useAction<TInput = void, TResult = void>(
    action: (input: TInput) => Promise<TResult>,
    successMessage: string,
    affects: QueryName[],
) {
    const queryClient = useQueryClient();
    const t = useTranslations('errors');

    const refresh = () =>
        Promise.all(affects.map((name) => queryClient.invalidateQueries({ queryKey: [name] })));

    return useMutation({
        mutationFn: action,
        onSuccess: () => {
            toast.success(successMessage);
            return refresh();
        },
        onError: (error) => {
            const { key, detail } = toErrorKey(error);
            toast.error(t(key, { detail }));
            return refresh();
        },
    });
}
