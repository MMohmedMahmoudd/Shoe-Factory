import React from 'react';
import { cn } from '@/shared/lib/utils';

export const Card = ({ className, ...props }: React.ComponentProps<'section'>) => (
    <section
        className={cn('overflow-hidden rounded-lg border border-line bg-surface', className)}
        {...props}
    />
);

export function CardHeader({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children?: React.ReactNode;
}) {
    return (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div className="min-w-0">
                <h2 className="text-base font-semibold text-fg">{title}</h2>
                {description && <p className="text-xs text-muted">{description}</p>}
            </div>
            {children}
        </header>
    );
}

export function PageHeader({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children?: React.ReactNode;
}) {
    return (
        <div className="no-print flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
                <h1 className="text-2xl font-semibold tracking-tight text-fg">{title}</h1>
                {description && <p className="mt-0.5 text-xs text-muted">{description}</p>}
            </div>
            {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
        </div>
    );
}

export function StatCard({
    label,
    value,
    hint,
    icon,
}: {
    label: string;
    value: string;
    hint?: React.ReactNode;
    icon?: React.ReactNode;
}) {
    return (
        <article className="flex h-full flex-col justify-between gap-2 rounded-lg border border-line bg-surface p-4">
            <header className="flex items-center justify-between gap-2 text-subtle">
                <h2 className="text-[11px] font-semibold tracking-wide text-muted uppercase">
                    {label}
                </h2>
                {icon}
            </header>
            <p className="text-2xl font-semibold text-fg tabular-nums">{value}</p>
            {hint && <div className="text-xs text-muted">{hint}</div>}
        </article>
    );
}
