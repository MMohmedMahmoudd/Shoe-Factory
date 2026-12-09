'use client';

import React from 'react';
import { Dialog } from '@base-ui/react/dialog';
import { X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { cn } from '@/shared/lib/utils';
import Button from './Button';

const SIZES = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl' };

export default function Modal({
    open,
    onClose,
    title,
    description,
    size = 'md',
    children,
}: {
    open: boolean;
    onClose: () => void;
    title: string;
    description?: string;
    size?: keyof typeof SIZES;
    children: React.ReactNode;
}) {
    const t = useTranslations('common');

    return (
        <Dialog.Root open={open} onOpenChange={(next) => !next && onClose()}>
            <Dialog.Portal>
                <Dialog.Backdrop className="no-print fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm animate-fade-in" />
                <Dialog.Popup
                    className={cn(
                        'print-area fixed inset-0 z-50 m-auto flex h-fit max-h-[90vh] w-[calc(100%-2rem)]',
                        'animate-rise-in flex-col overflow-hidden rounded-2xl border border-line bg-popover text-fg backdrop-blur-xl shadow-(--shadow-pop) outline-none',
                        SIZES[size],
                    )}
                >
                    <div className="no-print flex items-start justify-between gap-4 border-b border-line px-5 py-4">
                        <div>
                            <Dialog.Title className="text-base font-semibold">{title}</Dialog.Title>
                            {description && (
                                <Dialog.Description className="mt-0.5 text-xs text-muted">
                                    {description}
                                </Dialog.Description>
                            )}
                        </div>
                        <Dialog.Close
                            aria-label={t('close')}
                            className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg"
                        >
                            <X className="size-4" />
                        </Dialog.Close>
                    </div>
                    <div className="overflow-y-auto p-5">{children}</div>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}

/** Cancel + submit row for a form inside a Modal. */
export function ModalActions({
    onCancel,
    submitLabel,
    isLoading,
    disabled,
}: {
    onCancel: () => void;
    submitLabel: string;
    isLoading?: boolean;
    disabled?: boolean;
}) {
    const t = useTranslations('common');

    return (
        <div className="no-print mt-5 flex justify-end gap-3 border-t border-line pt-4">
            <Button variant="secondary" onClick={onCancel}>
                {t('cancel')}
            </Button>
            <Button type="submit" isLoading={isLoading} disabled={disabled}>
                {submitLabel}
            </Button>
        </div>
    );
}

export function ConfirmModal({
    open,
    onClose,
    onConfirm,
    title,
    message,
    confirmLabel,
    danger,
    isLoading,
}: {
    open: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmLabel: string;
    danger?: boolean;
    isLoading?: boolean;
}) {
    const t = useTranslations('common');

    return (
        <Modal open={open} onClose={onClose} title={title} size="sm">
            <p className="text-sm text-muted">{message}</p>
            <div className="mt-5 flex justify-end gap-3">
                <Button variant="secondary" onClick={onClose}>
                    {t('cancel')}
                </Button>
                <Button
                    variant={danger ? 'danger' : 'primary'}
                    isLoading={isLoading}
                    onClick={onConfirm}
                >
                    {confirmLabel}
                </Button>
            </div>
        </Modal>
    );
}
