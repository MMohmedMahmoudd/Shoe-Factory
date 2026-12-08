'use client';

import { LogOut, Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useSession, useSignOut } from '@/features/auth';
import { NewBatchButton } from '@/features/production';
import { iconButtonClass, LocaleToggle, ThemeToggle } from '@/shared/components/Preferences';
import AlertsMenu from './AlertsMenu';
import GlobalSearch from './GlobalSearch';

export default function Header({ onOpenMobile }: { onOpenMobile: () => void }) {
    const t = useTranslations('dashboard');
    const tRole = useTranslations('settings.roles');
    const { data: profile } = useSession();
    const signOut = useSignOut();

    return (
        <header className="no-print sticky top-0 z-30 flex h-16 shrink-0 items-center gap-3 border-b border-line bg-surface px-4 lg:px-6">
            <button
                type="button"
                onClick={onOpenMobile}
                aria-label={t('openMenu')}
                className={`${iconButtonClass} lg:hidden`}
            >
                <Menu className="size-4" />
            </button>
            <GlobalSearch />
            <div className="ms-auto flex shrink-0 items-center gap-2">
                <NewBatchButton />
                <AlertsMenu />
                <LocaleToggle />
                <ThemeToggle />
                {profile && (
                    <div className="hidden min-w-0 border-s border-line ps-3 text-xs xl:block">
                        <p className="max-w-40 truncate font-semibold">
                            {profile.fullName || profile.email}
                        </p>
                        <p className="text-subtle">{tRole(profile.role)}</p>
                    </div>
                )}
                <button
                    type="button"
                    onClick={signOut}
                    aria-label={t('signOut')}
                    title={t('signOut')}
                    className={iconButtonClass}
                >
                    <LogOut className="size-4 rtl:-scale-x-100" />
                </button>
            </div>
        </header>
    );
}
