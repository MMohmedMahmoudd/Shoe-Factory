import React from 'react';
import { Factory } from 'lucide-react';
import { ThemeToggle } from '@/shared/components/Preferences';

export default function AuthLayout({
    title,
    description,
    children,
}: {
    title: string;
    description: string;
    children?: React.ReactNode;
}) {
    return (
        <main className="relative flex min-h-screen flex-col items-center justify-center gap-6 overflow-hidden bg-[radial-gradient(60rem_40rem_at_50%_-10%,color-mix(in_srgb,var(--primary)_14%,transparent),transparent)] p-4">
            <div className="absolute end-4 top-4 flex gap-2">
                <ThemeToggle />
            </div>
            <div className="animate-rise-in w-full max-w-sm rounded-2xl border border-line bg-surface p-8 shadow-(--shadow-pop)">
                <span className="grid size-12 place-items-center rounded-xl bg-linear-to-br from-primary to-[#6b87ff] text-white shadow-lg shadow-primary/30">
                    <Factory className="size-5" aria-hidden />
                </span>
                <h1 className="mt-5 text-2xl font-bold">{title}</h1>
                <p className="mt-1 text-sm text-muted">{description}</p>
                {children && <div className="mt-6">{children}</div>}
            </div>
        </main>
    );
}
