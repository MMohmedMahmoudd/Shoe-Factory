'use client';

import { useTranslations } from 'next-intl';
import { ONE_SIZE } from '@/shared/lib/sizes';

/** The text for a stored size: the EU number, or "One size". */
export function useSizeLabel() {
    const t = useTranslations('common');
    return (size: number) => (size === ONE_SIZE ? t('oneSize') : String(size));
}
