'use client';

import { useMemo } from 'react';
import { useLocale } from 'next-intl';

/** Locale-aware formatting. All money in the system is Egyptian pounds. */
export function useFormat() {
    const locale = useLocale();

    return useMemo(() => {
        const tag = locale === 'ar' ? 'ar-EG' : 'en-US';
        const dateTag = locale === 'ar' ? 'ar-EG' : 'en-GB';
        const number = new Intl.NumberFormat(tag, { maximumFractionDigits: 3 });
        const percent = new Intl.NumberFormat(tag, { maximumFractionDigits: 1 });
        const money = new Intl.NumberFormat(tag, {
            style: 'currency',
            currency: 'EGP',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
        const date = new Intl.DateTimeFormat(dateTag, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
        const dateTime = new Intl.DateTimeFormat(dateTag, {
            day: 'numeric',
            month: 'short',
            hour: '2-digit',
            minute: '2-digit',
        });

        return {
            number: (value: number) => number.format(value),
            money: (value: number) => money.format(value),
            percent: (value: number) => `${percent.format(value)}%`,
            date: (value: string | Date | null) => (value ? date.format(new Date(value)) : '—'),
            dateTime: (value: string | Date | null) =>
                value ? dateTime.format(new Date(value)) : '—',
        };
    }, [locale]);
}
