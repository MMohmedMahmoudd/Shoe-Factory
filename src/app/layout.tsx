import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans, Red_Hat_Mono } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import ArabicProvider from '@/i18n/ArabicProvider';
import './globals.css';
import Providers from './providers';

const latin = Plus_Jakarta_Sans({ subsets: ['latin'], variable: '--font-latin' });
const arabic = IBM_Plex_Sans_Arabic({
    subsets: ['arabic'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-arabic',
});
const code = Red_Hat_Mono({ subsets: ['latin'], variable: '--font-code' });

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
                    enableSystem
                    disableTransitionOnChange
                >
                    <ArabicProvider>
                        <Providers>{children}</Providers>
                    </ArabicProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
