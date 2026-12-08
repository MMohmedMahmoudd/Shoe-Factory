'use client';

import { useTranslations } from 'next-intl';
import { SIZE_GROUPS, type SizeGroupId } from '@/shared/lib/sizes';
import { cn } from '@/shared/lib/utils';

export default function SizeGroupToggle({
    selected,
    filled,
    onToggle,
}: {
    selected: SizeGroupId[];
    /** Groups with pairs cannot be switched off. */
    filled: SizeGroupId[];
    onToggle: (id: SizeGroupId) => void;
}) {
    const t = useTranslations('common');

    return (
        <div role="group" aria-label={t('sizeGroupsLabel')} className="flex flex-wrap gap-1.5">
            {SIZE_GROUPS.map((group) => {
                const on = selected.includes(group.id);
                return (
                    <button
                        key={group.id}
                        type="button"
                        aria-pressed={on}
                        disabled={filled.includes(group.id)}
                        onClick={() => onToggle(group.id)}
                        className={cn(
                            'inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition-colors disabled:cursor-default',
                            on ? 'bg-primary text-white' : 'bg-surface-2 text-muted hover:text-fg',
                        )}
                    >
                        {t(`sizeGroups.${group.id}`)}
                        <span dir="ltr" className="font-mono font-normal opacity-80">
                            {group.sizes[0]}–{group.sizes[group.sizes.length - 1]}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
