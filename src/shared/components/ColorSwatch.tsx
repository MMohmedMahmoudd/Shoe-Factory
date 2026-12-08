import { findColor } from '@/shared/constants/colors';
import { cn } from '@/shared/lib/utils';

/** A dot for a business color; dashed when the entry is a finish with no color of its own. */
export default function ColorSwatch({ name, className }: { name: string; className?: string }) {
    const hex = findColor(name)?.hex;

    return (
        <span
            className={cn(
                'size-3.5 shrink-0 rounded-full border border-subtle',
                !hex && 'border-dashed',
                className,
            )}
            style={{ backgroundColor: hex ?? 'transparent' }}
            aria-hidden
        />
    );
}
