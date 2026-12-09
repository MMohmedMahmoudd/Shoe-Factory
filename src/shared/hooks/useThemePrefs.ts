'use client';

import { useCallback, useRef } from 'react';
import { useTheme } from 'next-themes';
import { type CustomTheme, setCustomTheme, useCustomTheme } from '@/shared/lib/customTheme';
import { supabase } from '@/shared/lib/supabase/client';

/** Saves the choice to the signed-in user's account. Silent when signed out or offline. */
async function saveToAccount(theme: string | undefined, custom: CustomTheme) {
    try {
        const { data } = await supabase().auth.getSession();
        if (!data.session) return;
        await supabase().rpc('save_my_theme', { p_theme: theme ?? null, p_custom: custom });
    } catch {}
}

/** Theme selection plus the custom theme, both kept on this device and in the user's account. */
export function useThemePrefs() {
    const { theme, setTheme } = useTheme();
    const custom = useCustomTheme();
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

    const choose = useCallback(
        (next: string) => {
            setTheme(next);
            void saveToAccount(next, custom);
        },
        [setTheme, custom],
    );

    const editCustom = useCallback(
        (next: CustomTheme) => {
            setCustomTheme(next);
            // Colour pickers fire continuously: save once the user pauses.
            clearTimeout(timer.current);
            timer.current = setTimeout(() => void saveToAccount(theme, next), 700);
        },
        [theme],
    );

    return { theme, choose, custom, editCustom };
}
