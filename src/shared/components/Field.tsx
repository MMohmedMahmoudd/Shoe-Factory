import React from 'react';
import { cn } from '@/shared/lib/utils';

export const controlClass =
    'w-full h-10 rounded-lg border border-line bg-surface px-3 text-sm text-fg placeholder:text-subtle transition-colors hover:border-subtle/50 ' +
    'focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:opacity-60';

export const Input = ({ className, ...props }: React.ComponentProps<'input'>) => (
    <input className={cn(controlClass, className)} {...props} />
);

export const Select = ({ className, ...props }: React.ComponentProps<'select'>) => (
    <select className={cn(controlClass, 'pe-8', className)} {...props} />
);

export const Textarea = ({ className, ...props }: React.ComponentProps<'textarea'>) => (
    <textarea className={cn(controlClass, 'h-20 py-2', className)} {...props} />
);

/** A labelled form control. The label wraps the control, so no ids are needed. */
export default function Field({
    label,
    error,
    hint,
    className,
    children,
}: {
    label: string;
    error?: string;
    hint?: string;
    className?: string;
    children: React.ReactNode;
}) {
    return (
        <label className={cn('flex min-w-0 flex-col gap-1.5', className)}>
            <span className="text-xs font-semibold text-fg">{label}</span>
            {children}
            {error ? (
                <span role="alert" className="text-xs text-danger">
                    {error}
                </span>
            ) : (
                hint && <span className="text-xs text-subtle">{hint}</span>
            )}
        </label>
    );
}
