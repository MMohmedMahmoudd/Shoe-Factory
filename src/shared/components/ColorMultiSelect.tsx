'use client';

import { useRef } from 'react';
import { Combobox } from '@base-ui/react/combobox';
import { Check, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { BUSINESS_COLORS, colorLabel, findColor, matchesColor } from '@/shared/constants/colors';
import { cn } from '@/shared/lib/utils';
import ColorSwatch from './ColorSwatch';

const COLOR_NAMES: string[] = BUSINESS_COLORS.map((color) => color.name);

/** Searchable picker for one or more business colors; the value keeps the order picked. */
export default function ColorMultiSelect({
    value,
    onChange,
    label,
    error,
    className,
}: {
    value: string[];
    onChange: (value: string[]) => void;
    label: string;
    error?: string;
    className?: string;
}) {
    const t = useTranslations('common');
    const locale = useLocale();
    const anchor = useRef<HTMLDivElement>(null);

    return (
        <div className={cn('flex min-w-0 flex-col gap-1.5', className)}>
            <span className="text-xs font-semibold text-fg">{label}</span>
            <Combobox.Root
                multiple
                items={COLOR_NAMES}
                value={value}
                onValueChange={onChange}
                filter={matchesColor}
                autoHighlight
            >
                <Combobox.Chips
                    ref={anchor}
                    className="flex min-h-10 w-full flex-wrap items-center gap-1.5 rounded-md border border-line bg-surface px-2 py-1.5 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary"
                >
                    {value.map((name) => (
                        <Combobox.Chip
                            key={name}
                            className="flex items-center gap-1.5 rounded-full bg-surface-2 py-0.5 ps-2 pe-1 text-xs font-medium text-fg"
                        >
                            <ColorSwatch name={name} className="size-3" />
                            {colorLabel(name, locale)}
                            <Combobox.ChipRemove
                                aria-label={`${t('delete')} — ${colorLabel(name, locale)}`}
                                className="grid size-4 cursor-pointer place-items-center rounded-full text-muted hover:bg-danger hover:text-white"
                            >
                                <X className="size-3" />
                            </Combobox.ChipRemove>
                        </Combobox.Chip>
                    ))}
                    <Combobox.Input
                        aria-label={label}
                        placeholder={value.length ? '' : t('selectColors')}
                        className="h-6 min-w-24 flex-1 bg-transparent px-1 text-sm text-fg outline-none placeholder:text-subtle"
                    />
                </Combobox.Chips>

                <Combobox.Portal>
                    <Combobox.Positioner anchor={anchor} sideOffset={4} className="z-[60]">
                        <Combobox.Popup className="max-h-[min(18rem,var(--available-height))] w-[var(--anchor-width)] overflow-y-auto rounded-md border border-line bg-surface text-fg shadow-xl">
                            <Combobox.Empty>
                                <p className="px-3 py-3 text-xs text-muted">{t('noColors')}</p>
                            </Combobox.Empty>
                            <Combobox.List>
                                {(name: string) => (
                                    <Combobox.Item
                                        key={name}
                                        value={name}
                                        className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm data-highlighted:bg-surface-2 data-selected:font-semibold"
                                    >
                                        <ColorSwatch name={name} />
                                        <span className="font-mono text-xs text-subtle" dir="ltr">
                                            #{findColor(name)?.id}
                                        </span>
                                        <span>{colorLabel(name, locale)}</span>
                                        <span className="text-xs text-muted">
                                            ({colorLabel(name, locale === 'ar' ? 'en' : 'ar')})
                                        </span>
                                        <Combobox.ItemIndicator className="ms-auto">
                                            <Check className="size-4 text-primary" />
                                        </Combobox.ItemIndicator>
                                    </Combobox.Item>
                                )}
                            </Combobox.List>
                        </Combobox.Popup>
                    </Combobox.Positioner>
                </Combobox.Portal>
            </Combobox.Root>
            {error && (
                <span role="alert" className="text-xs text-danger">
                    {error}
                </span>
            )}
        </div>
    );
}
