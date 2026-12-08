'use client';

import { useState } from 'react';
import {
    DEFAULT_GROUPS,
    groupsWithPairs,
    sizesOfGroups,
    type SizeGroupId,
    type SizeMap,
} from '@/shared/lib/sizes';

/**
 * Which size groups are on screen. A group holding pairs is always shown, so quantities that
 * count towards a total are never hidden.
 */
export function useSizeGroups(maps: SizeMap[]) {
    const filled = groupsWithPairs(maps);
    const [selected, setSelected] = useState<SizeGroupId[]>(() =>
        filled.length ? filled : DEFAULT_GROUPS,
    );
    // Pairs that arrive later (a template, loaded data) switch their group on, and it stays on.
    if (filled.some((id) => !selected.includes(id))) {
        setSelected([...new Set([...selected, ...filled])]);
    }

    const toggle = (id: SizeGroupId) =>
        setSelected((current) => {
            if (!current.includes(id)) return [...current, id];
            return current.length > 1 ? current.filter((item) => item !== id) : current;
        });

    return { selected, filled, toggle, sizes: sizesOfGroups(selected) };
}
