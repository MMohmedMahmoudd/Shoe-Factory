'use client';

import React, { useState } from 'react';
import { Footprints } from 'lucide-react';
import { cn } from '@/shared/lib/utils';

/** A product photo from any URL the user enters, with an icon when missing or broken. */
export default function ShoeImage({
    src,
    alt,
    className,
}: {
    src: string;
    alt: string;
    className?: string;
}) {
    const [failedSrc, setFailedSrc] = useState('');
    const base = cn('size-10 shrink-0 rounded-md border border-line', className);

    if (!src || failedSrc === src) {
        return (
            <span
                role="img"
                aria-label={alt}
                className={cn(base, 'grid place-items-center bg-surface-2 text-subtle')}
            >
                <Footprints className="size-1/2" aria-hidden />
            </span>
        );
    }

    return (
        // eslint-disable-next-line @next/next/no-img-element -- arbitrary user-provided hosts
        <img
            src={src}
            alt={alt}
            onError={() => setFailedSrc(src)}
            className={cn(base, 'object-cover')}
        />
    );
}
