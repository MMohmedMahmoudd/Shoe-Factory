import React from 'react';
import { Factory } from 'lucide-react';
import { LocaleToggle, ThemeToggle } from '@/shared/components/Preferences';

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
        <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-4">
            <div className="absolute end-4 top-4 flex gap-2">
                <LocaleToggle />
                <ThemeToggle />
            </div>
            <div className="w-full max-w-sm rounded-lg border border-line bg-surface p-6">
                <span className="grid size-10 place-items-center rounded-md bg-primary text-white">
                    <Factory className="size-5" aria-hidden />
                </span>
                <h1 className="mt-4 text-xl font-semibold">{title}</h1>
                <p className="mt-1 text-sm text-muted">{description}</p>
                {children && <div className="mt-6">{children}</div>}
            </div>
        </main>
    );
}
