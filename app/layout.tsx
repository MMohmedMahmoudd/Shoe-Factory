import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, Red_Hat_Mono } from 'next/font/google';
import './globals.css';
import { ErpProvider } from '@/lib/erp-store';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plus-jakarta',
});

const redHatMono = Red_Hat_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-red-hat-mono',
});

export const metadata: Metadata = {
  title: 'SoleFlow ERP — Footwear Manufacturing & Operations',
  description:
    'Footwear manufacturing ERP for production floor tracking, bills of materials, raw material inventory, quality control, finished goods, B2B wholesale dispatch, and piece-rate payroll.',
  openGraph: {
    title: 'SoleFlow ERP — Footwear Manufacturing & Operations',
    description:
      'Footwear manufacturing ERP for production floor tracking, bills of materials, raw material inventory, quality control, finished goods, and wholesale dispatch.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'SoleFlow ERP — Footwear Manufacturing & Operations',
    description:
      'Footwear manufacturing ERP for production floor tracking, bills of materials, raw material inventory, quality control, finished goods, and wholesale dispatch.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${redHatMono.variable}`}>
      <body className="bg-[#F8FAFC] text-[#0F172A] font-sans antialiased" suppressHydrationWarning>
        <ErpProvider>{children}</ErpProvider>
      </body>
    </html>
  );
}
