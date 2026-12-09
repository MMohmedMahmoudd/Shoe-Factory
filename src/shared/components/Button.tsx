import React from 'react';
import { cn } from '@/shared/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link';
export type ButtonSize = 'sm' | 'md';

export type ButtonProps = {
    variant?: ButtonVariant;
    size?: ButtonSize;
    isLoading?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const VARIANTS: Record<ButtonVariant, string> = {
    primary:
        'bg-primary text-white shadow-sm shadow-primary/25 hover:bg-primary-hover active:translate-y-px',
    secondary:
        'bg-surface text-fg border border-line shadow-(--shadow-card) hover:bg-surface-2 hover:border-subtle/40',
    ghost: 'text-muted hover:bg-surface-2 hover:text-fg',
    danger: 'bg-danger text-white shadow-sm hover:opacity-90 active:translate-y-px',
    link: 'text-accent hover:underline h-auto px-0',
};

const SIZES: Record<ButtonSize, string> = {
    sm: 'h-8 px-3 text-xs',
    md: 'h-10 px-4 text-sm',
};

export const buttonClass = (variant: ButtonVariant = 'primary', size: ButtonSize = 'md') =>
    cn(
        'inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap',
        'transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-50',
        'focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:outline-none',
        SIZES[size],
        VARIANTS[variant],
    );

export default function Button({
    variant = 'primary',
    size = 'md',
    isLoading = false,
    className,
    children,
    disabled,
    type = 'button',
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={cn(buttonClass(variant, size), className)}
            disabled={disabled || isLoading}
            {...props}
        >
            {isLoading && (
                <span className="size-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />
            )}
            {children}
        </button>
    );
}
