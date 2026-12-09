import React from 'react';
import { cn } from '@/shared/lib/utils';

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

const TONES: Record<Tone, string> = {
    neutral: 'bg-surface-2 text-muted',
    info: 'bg-info-soft text-info-fg',
    success: 'bg-success-soft text-success-fg',
    warning: 'bg-warning-soft text-warning-fg',
    danger: 'bg-danger-soft text-danger-fg',
};

export default function Badge({
    tone = 'neutral',
    className,
    children,
}: {
    tone?: Tone;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ring-1 ring-current/10 ring-inset',
                TONES[tone],
                className,
            )}
        >
            {children}
        </span>
    );
}
