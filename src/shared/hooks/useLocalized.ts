'use client';

import { useCallback } from 'react';
import { useLocale } from 'next-intl';

export type Localized = { nameEn: string; nameAr: string };

/** Picks the Arabic or English name of a record for the active language. */
export function useLocalized() {
    const locale = useLocale();

    return useCallback(
        (record: Localized) => (locale === 'ar' ? record.nameAr : record.nameEn),
        [locale],
    );
}
