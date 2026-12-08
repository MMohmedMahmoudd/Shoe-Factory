'use client';

import { useSizeGroups } from '@/shared/hooks/useSizeGroups';
import { useSizeLabel } from '@/shared/hooks/useSizeLabel';
import { ONE_SIZE, toWholeNumber, type SizeMap } from '@/shared/lib/sizes';
import { controlClass } from './Field';
import SizeGroupToggle from './SizeGroupToggle';

/**
 * One quantity box per EU size. Without `sizes` the user picks which size groups to see.
 * `max` limits each size (e.g. to what was planned); `keep` holds quantities whose groups must
 * stay visible while their boxes are edited.
 */
export default function SizeInputs({
    value,
    onChange,
    sizes,
    max,
    keep,
    oneSize,
}: {
    value: SizeMap;
    onChange: (value: SizeMap) => void;
    sizes?: readonly number[];
    max?: SizeMap;
    keep?: SizeMap;
    oneSize?: boolean;
}) {
    const groups = useSizeGroups(keep ? [value, keep] : [value]);
    const sizeLabel = useSizeLabel();
    const fixed = sizes ?? (oneSize ? [ONE_SIZE] : undefined);

    return (
        <div className="flex flex-col gap-3">
            {!fixed && (
                <SizeGroupToggle
                    selected={groups.selected}
                    filled={groups.filled}
                    onToggle={groups.toggle}
                />
            )}
            <div dir="ltr" className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {(fixed ?? groups.sizes).map((size) => (
                    <label key={size} className="flex flex-col items-center gap-1">
                        <span className="font-mono text-[11px] text-muted">{sizeLabel(size)}</span>
                        <input
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={max?.[size]}
                            value={value[size] || ''}
                            placeholder="0"
                            onChange={(event) =>
                                onChange({ ...value, [size]: toWholeNumber(event.target.value) })
                            }
                            className={`${controlClass} px-1 text-center font-mono`}
                        />
                    </label>
                ))}
            </div>
        </div>
    );
}
