'use client';

import { ErrorState } from '@/shared/components/States';

export default function Error({ reset }: { reset: () => void }) {
    return <ErrorState onRetry={reset} />;
}
