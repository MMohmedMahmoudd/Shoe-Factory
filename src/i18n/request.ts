import { cookies } from 'next/headers';
import { getRequestConfig } from 'next-intl/server';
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

export default getRequestConfig(async () => {
    const cookieLocale = (await cookies()).get(LOCALE_COOKIE)?.value;
    const locale: AppLocale = locales.includes(cookieLocale as AppLocale)
        ? (cookieLocale as AppLocale)
        : defaultLocale;

    const loaded = await Promise.all(
        NAMESPACES.map((namespace) => import(`../messages/${namespace}/${locale}.json`)),
    );

    return {
        locale,
        timeZone: 'Africa/Cairo',
        messages: Object.fromEntries(
            NAMESPACES.map((namespace, index) => [namespace, loaded[index].default]),
        ),
    };
});
