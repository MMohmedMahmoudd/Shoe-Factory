'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { SearchInput } from '@/shared/components/Controls';
import { search } from '../services/header.service';

export default function GlobalSearch() {
    const t = useTranslations('dashboard');
    const locale = useLocale();
    const [query, setQuery] = useState('');
    const [open, setOpen] = useState(false);
    // One search when typing pauses, not one per letter.
    const [term, setTerm] = useState('');
    useEffect(() => {
        const timer = setTimeout(() => setTerm(query.trim()), 350);
        return () => clearTimeout(timer);
    }, [query]);
    const results = useQuery({
        queryKey: ['search', term, locale],
        queryFn: () => search(term, locale),
        enabled: term.length >= 2,
    });

    return (
        <div
            className="relative w-full max-w-md"
            onFocus={() => setOpen(true)}
            onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
            }}
        >
            <SearchInput
                value={query}
                onChange={setQuery}
                placeholder={t('searchPlaceholder')}
                className="max-w-none"
            />
            {open && results.data && (
                <div className="absolute inset-x-0 top-full z-50 mt-1.5 divide-y divide-line overflow-hidden rounded-md border border-line bg-popover shadow-lg backdrop-blur-xl">
                    {results.data.length === 0 && (
                        <p className="px-3 py-3 text-xs text-muted">{t('noMatches')}</p>
                    )}
                    {results.data.map((hit) => (
                        <Link
                            key={`${hit.kind}-${hit.code}`}
                            href={hit.href}
                            onClick={() => {
                                setOpen(false);
                                setQuery('');
                            }}
                            className="flex items-center justify-between gap-2 px-3 py-2.5 hover:bg-surface-2"
                        >
                            <span className="truncate text-sm font-semibold">{hit.label}</span>
                            <span className="shrink-0 text-[11px] text-subtle">
                                {t(`nav.${hit.kind}`)} • <span dir="ltr">{hit.code}</span>
                            </span>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
