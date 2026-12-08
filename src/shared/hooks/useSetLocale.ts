'use client';

import { useSetLocaleContext } from '@/i18n/LocaleProvider';

/** The active locale lives in a cookie rather than a URL segment. */
export const useSetLocale = () => useSetLocaleContext();
