export const locales = ['en', 'ar'] as const;
export type AppLocale = (typeof locales)[number];
export const defaultLocale: AppLocale = 'en';

/** No `[locale]` URL segment — the active locale lives in this cookie instead. */
export const LOCALE_COOKIE = 'NEXT_LOCALE';
