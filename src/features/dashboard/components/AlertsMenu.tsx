'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Popover } from '@base-ui/react/popover';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, Bell, Clock } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { iconButtonClass } from '@/shared/components/Preferences';
import { useFormat } from '@/shared/hooks/useFormat';
import { useLocalized } from '@/shared/hooks/useLocalized';
import { getAlerts } from '../services/header.service';

const ITEM = 'flex items-start gap-2.5 px-4 py-3 hover:bg-surface-2';

export default function AlertsMenu() {
    const t = useTranslations('dashboard.alerts');
    const tUnit = useTranslations('materials.units');
    const format = useFormat();
    const localized = useLocalized();
    const [open, setOpen] = useState(false);
    const { data } = useQuery({ queryKey: ['alerts'], queryFn: getAlerts });
    const count = (data?.lowStock.length ?? 0) + (data?.overdue.length ?? 0);

    return (
        <Popover.Root open={open} onOpenChange={setOpen}>
            <Popover.Trigger aria-label={t('label', { count })} className={iconButtonClass}>
                <Bell className="size-4" />
                {count > 0 && (
                    <span className="absolute -end-0.5 -top-0.5 size-2.5 rounded-full bg-danger" />
                )}
            </Popover.Trigger>
            <Popover.Portal>
                <Popover.Positioner sideOffset={8} align="end" className="z-50">
                    <Popover.Popup className="w-80 overflow-hidden rounded-md border border-line bg-popover text-fg shadow-xl backdrop-blur-xl outline-none">
                        <Popover.Title className="border-b border-line bg-surface-2 px-4 py-3 text-xs font-semibold">
                            {t('title')}
                        </Popover.Title>
                        <div className="max-h-72 divide-y divide-line overflow-y-auto">
                            {count === 0 && (
                                <p className="px-4 py-6 text-center text-xs text-muted">
                                    {t('none')}
                                </p>
                            )}
                            {data?.lowStock.map((material) => (
                                <Link
                                    key={material.code}
                                    href={`/materials?q=${material.code}`}
                                    onClick={() => setOpen(false)}
                                    className={ITEM}
                                >
                                    <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                                    <span className="min-w-0">
                                        <span className="block truncate text-xs font-semibold">
                                            {localized(material)}
                                        </span>
                                        <span className="block text-xs text-muted">
                                            {t('stockLeft', {
                                                stock: format.number(material.stock),
                                                min: format.number(material.reorderLevel),
                                                unit: tUnit(material.unit),
                                            })}
                                        </span>
                                    </span>
                                </Link>
                            ))}
                            {data?.overdue.map((batch) => (
                                <Link
                                    key={batch.code}
                                    href={`/production?q=${batch.code}`}
                                    onClick={() => setOpen(false)}
                                    className={ITEM}
                                >
                                    <Clock className="mt-0.5 size-4 shrink-0 text-danger" />
                                    <span className="text-xs">
                                        <span className="block font-semibold">
                                            {t('overdue', { code: batch.code })}
                                        </span>
                                        <span className="block text-muted">
                                            {format.date(batch.dueDate)}
                                        </span>
                                    </span>
                                </Link>
                            ))}
                        </div>
                    </Popover.Popup>
                </Popover.Positioner>
            </Popover.Portal>
        </Popover.Root>
    );
}
