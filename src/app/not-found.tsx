import Link from 'next/link';
import { getTranslations } from 'next-intl/server';

export default async function NotFound() {
    const t = await getTranslations('dashboard');

    return (
        <main className="grid min-h-screen place-items-center p-6 text-center">
            <div>
                <p className="text-4xl font-semibold">404</p>
                <p className="mt-2 text-sm text-muted">{t('notFound')}</p>
                <Link href="/" className="mt-4 inline-block text-sm font-semibold text-accent">
                    {t('nav.overview')}
                </Link>
            </div>
        </main>
    );
}
