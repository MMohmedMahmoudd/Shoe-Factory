'use client';

import React, { Suspense, useState } from 'react';
import { RequireMember } from '@/features/auth';
import ThemeSync from '@/features/settings/components/ThemeSync';
import { LoadingState } from '@/shared/components/States';
import Header from '../components/Header';
import Sidebar from '../components/Sidebar';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <RequireMember>
            <ThemeSync />
            <div className="flex min-h-screen w-full print:block">
                <Sidebar
                    collapsed={collapsed}
                    mobileOpen={mobileOpen}
                    onToggleCollapsed={() => setCollapsed(!collapsed)}
                    onCloseMobile={() => setMobileOpen(false)}
                />
                <div className="flex min-w-0 flex-1 flex-col">
                    <Header onOpenMobile={() => setMobileOpen(true)} />
                    <main className="animate-page-in mx-auto flex w-full max-w-[1600px] min-w-0 flex-1 flex-col gap-6 p-4 lg:p-8">
                        <Suspense fallback={<LoadingState />}>{children}</Suspense>
                    </main>
                </div>
            </div>
        </RequireMember>
    );
}
