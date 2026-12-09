'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Factory, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSession } from '@/features/auth';
import { cn } from '@/shared/lib/utils';
import { NAV_SECTIONS } from '../config/sidebar.config';

export default function Sidebar({
    collapsed,
    mobileOpen,
    onToggleCollapsed,
    onCloseMobile,
}: {
    collapsed: boolean;
    mobileOpen: boolean;
    onToggleCollapsed: () => void;
    onCloseMobile: () => void;
}) {
    const t = useTranslations('dashboard');
    const tc = useTranslations('common');
    const pathname = usePathname();
    const { data: profile } = useSession();
    const role = profile?.role;
    const label = cn(collapsed && 'lg:hidden');

    const canSee = (link: { roles?: string[] }) =>
        !link.roles ||
        role === 'admin' ||
        role === 'manager' ||
        (!!role && link.roles.includes(role));

    return (
        <>
            {mobileOpen && (
                <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onCloseMobile} />
            )}
            <aside
                className={cn(
                    'no-print fixed inset-y-0 start-0 z-50 flex w-60 shrink-0 flex-col bg-linear-to-b from-[#0e1526] to-[#0a1020] text-slate-400 transition-transform lg:sticky lg:top-0 lg:h-screen',
                    'dark:border-e dark:border-line dark:bg-none dark:bg-surface dark:backdrop-blur-md',
                    collapsed && 'lg:w-20',
                    !mobileOpen && 'max-lg:-translate-x-full max-lg:rtl:translate-x-full',
                )}
            >
                <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-white/5 px-4">
                    <Link href="/" className={cn('flex min-w-0 items-center gap-2.5', label)}>
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-linear-to-br from-primary to-[#6b87ff] text-white shadow-lg shadow-primary/30">
                            <Factory className="size-4" aria-hidden />
                        </span>
                        <span className="line-clamp-2 text-sm leading-tight font-bold text-slate-50">
                            {tc('appName')}
                        </span>
                    </Link>
                    <button
                        type="button"
                        onClick={onToggleCollapsed}
                        aria-label={t(collapsed ? 'expand' : 'collapse')}
                        className="hidden size-8 cursor-pointer place-items-center rounded-md hover:bg-slate-800 hover:text-slate-50 lg:grid"
                    >
                        {collapsed ? (
                            <PanelLeftOpen className="size-4 rtl:-scale-x-100" />
                        ) : (
                            <PanelLeftClose className="size-4 rtl:-scale-x-100" />
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label={t('closeMenu')}
                        className="grid size-8 cursor-pointer place-items-center lg:hidden"
                    >
                        <X className="size-4" />
                    </button>
                </div>

                <nav
                    aria-label={t('navigation')}
                    className="flex flex-col gap-5 overflow-y-auto p-3"
                >
                    {NAV_SECTIONS.filter((section) => section.links.some(canSee)).map((section) => (
                        <div key={section.key} className="flex flex-col gap-1">
                            <span
                                className={cn(
                                    'px-3 py-1 text-[11px] font-semibold tracking-wide text-slate-500',
                                    label,
                                )}
                            >
                                {t(`sections.${section.key}`)}
                            </span>
                            {section.links
                                .filter(canSee)
                                .map(({ key, href, icon: Icon }) => (
                                    <Link
                                        key={href}
                                        href={href}
                                        onClick={onCloseMobile}
                                        title={t(`nav.${key}`)}
                                        aria-current={pathname === href ? 'page' : undefined}
                                        className={cn(
                                            'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm whitespace-nowrap transition-colors',
                                            pathname === href
                                                ? 'bg-primary/15 font-semibold text-white before:absolute before:inset-y-2 before:start-0 before:w-1 before:rounded-full before:bg-primary'
                                                : 'hover:bg-white/5 hover:text-slate-50',
                                            collapsed && 'lg:justify-center',
                                        )}
                                    >
                                        <Icon
                                            className={cn(
                                                'size-[18px] shrink-0',
                                                pathname === href && 'text-[#91a7ff]',
                                            )}
                                            aria-hidden
                                        />
                                        <span className={label}>{t(`nav.${key}`)}</span>
                                    </Link>
                                ))}
                        </div>
                    ))}
                </nav>
            </aside>
        </>
    );
}
