import type { Metadata } from 'next';
import { IBM_Plex_Sans_Arabic, Plus_Jakarta_Sans, Red_Hat_Mono } from 'next/font/google';
import { ThemeProvider } from 'next-themes';
import LocaleProvider from '@/i18n/LocaleProvider';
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
    title: 'Abdelrahman Factory',
    description: 'Footwear manufacturing: production, materials, quality, orders and payroll.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="en"
            className={`${latin.variable} ${arabic.variable} ${code.variable}`}
            // The theme class, language and direction are set in the browser.
            suppressHydrationWarning
        >
            <body className="min-h-screen font-sans antialiased">
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    <LocaleProvider>
                        <Providers>{children}</Providers>
                    </LocaleProvider>
                </ThemeProvider>
            </body>
        </html>
    );
}
