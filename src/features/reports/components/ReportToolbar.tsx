'use client';

import { Download, Printer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import Button from '@/shared/components/Button';

export default function ReportToolbar({ onExport }: { onExport: () => void }) {
    const t = useTranslations('reports');

    return (
        <div className="no-print flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={onExport}>
                <Download className="size-4" aria-hidden />
                {t('exportCsv')}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => window.print()}>
                <Printer className="size-4" aria-hidden />
                {t('print')}
            </Button>
        </div>
    );
}
