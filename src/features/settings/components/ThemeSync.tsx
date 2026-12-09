'use client';

import { useEffect, useRef } from 'react';
import { useTheme } from 'next-themes';
import { useSession } from '@/features/auth';
import { parseCustom, setCustomTheme } from '@/shared/lib/customTheme';
import { THEME_NAMES } from '@/shared/config/themes';

/** Applies the theme saved on the signed-in account (once per sign-in), on any device. Renders nothing. */
export default function ThemeSync() {
    const { data: profile } = useSession();
    const { setTheme } = useTheme();
    const done = useRef<string>(undefined);

    useEffect(() => {
        if (!profile || done.current === profile.id) return;
        done.current = profile.id;
        const custom = parseCustom(profile.customTheme);
        if (custom) setCustomTheme(custom);
        const saved = profile.theme;
        if (saved && (saved === 'system' || (THEME_NAMES as string[]).includes(saved))) setTheme(saved);
    }, [profile, setTheme]);

    return null;
}
