'use client';

import React from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { controlClass } from './Field';

export function SegmentedControl<T extends string>({
    value,
    options,
    onChange,
    label,
}: {
    value: T;
    options: { value: T; label: React.ReactNode }[];
    onChange: (value: T) => void;
    label: string;
}) {
    return (
        <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
            {options.map((option) => (
                <button
                    key={option.value}
                    type="button"
                    aria-pressed={value === option.value}
                    onClick={() => onChange(option.value)}
                    className={cn(
                        'inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors',
                        value === option.value
                            ? 'bg-primary text-white shadow-sm shadow-primary/25'
                            : 'bg-surface-2 text-muted hover:text-fg',
                    )}
                >
                    {option.label}
                </button>
            ))}
        </div>
    );
}

export function SearchInput({
    value,
    onChange,
    placeholder,
    className,
}: {
    value: string;
    onChange: (value: string) => void;
    placeholder: string;
    className?: string;
}) {
    return (
        <div className={cn('relative w-full max-w-xs', className)}>
            <Search
                className="pointer-events-none absolute start-3 top-1/2 size-4 -translate-y-1/2 text-subtle"
                aria-hidden
            />
            <input
                type="search"
                value={value}
                onChange={(event) => onChange(event.target.value)}
                aria-label={placeholder}
                placeholder={placeholder}
                className={cn(controlClass, 'h-9 ps-9')}
            />
        </div>
    );
}

/** Case-insensitive "does any of these fields contain the query". */
export const matches = (query: string, ...fields: string[]) => {
    const needle = query.trim().toLocaleLowerCase();
    return !needle || fields.some((field) => field.toLocaleLowerCase().includes(needle));
};
