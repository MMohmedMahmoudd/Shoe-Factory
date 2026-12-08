'use client';

import { useState } from 'react';
import { useSearchParams } from 'next/navigation';

/** Search box state, pre-filled from `?q=` (links from the header search and alerts). */
export function useUrlSearch() {
    const fromUrl = useSearchParams().get('q') ?? '';
    const [state, setState] = useState({ fromUrl, value: fromUrl });

    if (state.fromUrl !== fromUrl) setState({ fromUrl, value: fromUrl });

    return [state.value, (value: string) => setState({ fromUrl, value })] as const;
}
