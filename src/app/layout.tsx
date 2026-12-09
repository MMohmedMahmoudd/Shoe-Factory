import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, Inter, JetBrains_Mono } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import ArabicProvider from '@/i18n/ArabicProvider';
import './globals.css';
import Providers from './providers';
import NightSky from '@/shared/components/NightSky';
import ThemeApplier from '@/shared/components/ThemeApplier';
import { THEME_NAMES } from '@/shared/config/themes';

const latin = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-latin' });
const arabic = IBM_Plex_Sans_Arabic({
    subsets: ['arabic'],
    weight: ['400', '500', '600', '700'],
    display: 'swap',
    variable: '--font-arabic',
});
const code = JetBrains_Mono({ subsets: ['latin'], display: 'swap', variable: '--font-code' });

export const metadata: Metadata = {
    title: 'مصنع عبد الرحمن',
    description: 'إدارة تصنيع الأحذية: الإنتاج والخامات والجودة والطلبات والأجور.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="ar"
            dir="rtl"
            className={`${latin.variable} ${arabic.variable} ${code.variable}`}
            // next-themes sets the theme class before React hydrates.
            suppressHydrationWarning
        >
            <body className="min-h-screen font-sans antialiased">
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    themes={THEME_NAMES}
                    enableSystem
                    disableTransitionOnChange
                >
                    <ArabicProvider>
                        <ThemeApplier />
                        <NightSky />
                        <Providers>{children}</Providers>
                    </ArabicProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
