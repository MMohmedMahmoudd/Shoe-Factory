'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { defaultLocale, locales, LOCALE_COOKIE, type AppLocale } from './routing';

// One folder per namespace under src/messages/<namespace>/<locale>.json — add a new
// entry here (and its two locale files) whenever a new namespace is introduced.
const NAMESPACES = [
    'common',
    'errors',
    'auth',
    'dashboard',
    'overview',
    'models',
    'sizeMatrix',
    'materials',
    'production',
    'quality',
    'finishedGoods',
    'orders',
    'payroll',
    'settings',
] as const;

async function loadMessages(locale: AppLocale) {
    const entries = await Promise.all(
        NAMESPACES.map(async (namespace) => {
            const file = await import(`../messages/${namespace}/${locale}.json`);
            return [namespace, file.default] as const;
        }),
    );
    return { locale, messages: Object.fromEntries(entries) };
}

function readLocale(): AppLocale {
    const value = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`))?.[1];
    return locales.find((locale) => locale === value) ?? defaultLocale;
}

const SetLocaleContext = createContext<(locale: AppLocale) => void>(() => {});
export const useSetLocaleContext = () => useContext(SetLocaleContext);

/**
 * The site is static, so the language cookie is read in the browser. Nothing is shown until its
 * messages are loaded, which avoids a flash of the wrong language.
 */
export default function LocaleProvider({ children }: { children: React.ReactNode }) {
    const [active, setActive] = useState<Awaited<ReturnType<typeof loadMessages>>>();

    useEffect(() => {
        loadMessages(readLocale()).then(setActive);
    }, []);

    const setLocale = useCallback((locale: AppLocale) => {
        document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
        loadMessages(locale).then(setActive);
    }, []);

    if (!active) return null;

    return (
        <SetLocaleContext.Provider value={setLocale}>
            <NextIntlClientProvider
                locale={active.locale}
                messages={active.messages}
                timeZone="Africa/Cairo"
            >
                {children}
            </NextIntlClientProvider>
        </SetLocaleContext.Provider>
    );
}
