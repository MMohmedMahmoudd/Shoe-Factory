'use client';

import { EU_SIZES, toWholeNumber, type SizeMap } from '@/shared/lib/sizes';
import { controlClass } from './Field';

/** One quantity box per EU size. `max` limits each size (e.g. to what was planned). */
export default function SizeInputs({
    value,
    onChange,
    sizes = EU_SIZES,
    max,
}: {
    value: SizeMap;
    onChange: (value: SizeMap) => void;
    sizes?: readonly number[];
    max?: SizeMap;
}) {
    return (
        <div dir="ltr" className="grid grid-cols-4 gap-2 sm:grid-cols-6">
            {sizes.map((size) => (
                <label key={size} className="flex flex-col items-center gap-1">
                    <span className="font-mono text-[11px] text-muted">{size}</span>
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
    );
}
