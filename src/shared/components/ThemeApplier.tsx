'use client';

import { useEffect, useLayoutEffect } from 'react';
import { useTheme } from 'next-themes';
import { applyCustomTheme, useCustomTheme } from '@/shared/lib/customTheme';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Applies the user's custom colours whenever the "custom" theme is active. Renders nothing. */
export default function ThemeApplier() {
    const { theme } = useTheme();
    const custom = useCustomTheme();

    useIsoLayoutEffect(() => {
        applyCustomTheme(theme === 'custom', custom);
    }, [theme, custom]);

    return null;
}
