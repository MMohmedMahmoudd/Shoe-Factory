import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans, Red_Hat_Mono } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getTranslations } from 'next-intl/server';
import './globals.css';
import Providers from './providers';

const latin = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-latin' });
const arabic = IBM_Plex_Sans_Arabic({
    subsets: ['arabic'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-arabic',
});
const code = Red_Hat_Mono({ subsets: ['latin'], variable: '--font-code' });

export async function generateMetadata(): Promise<Metadata> {
    const t = await getTranslations('common');

    return {
        title: t('appName'),
        description: 'Footwear manufacturing: production, materials, quality, orders and payroll.',
    };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const locale = await getLocale();

    return (
        <html
            lang={locale}
            dir={locale === 'ar' ? 'rtl' : 'ltr'}
            className={`${latin.variable} ${arabic.variable} ${code.variable}`}
            // next-themes sets the theme class before React hydrates.
            suppressHydrationWarning
        >
            <body className="min-h-screen font-sans antialiased">
                <NextIntlClientProvider>
                    <Providers>{children}</Providers>
                </NextIntlClientProvider>
            </body>
        </html>
    );
}
