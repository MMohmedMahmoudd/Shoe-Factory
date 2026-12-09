'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import { useCustomTheme } from '@/shared/lib/customTheme';
import Starfield from './Starfield';

const noSubscription = () => () => {};

/** Dark theme's winter night: near-black sky, twinkling stars and drifting snow. */
export default function NightSky() {
    const { theme, resolvedTheme } = useTheme();
    const custom = useCustomTheme();
    // The stored theme is only known in the browser; false during server render and hydration.
    const hydrated = useSyncExternalStore(
        noSubscription,
        () => true,
        () => false,
    );
    const isCustom = theme === 'custom';
    if (!hydrated || (isCustom ? !custom.sky : resolvedTheme !== 'dark')) return null;

    return (
        <div aria-hidden className="no-print pointer-events-none fixed inset-0 -z-10">
            <div className={isCustom ? "night-sky night-sky--clear" : "night-sky"}>
                <Starfield />
                <div className="night-sky__snow night-sky__snow--far" />
                <div className="night-sky__snow night-sky__snow--near" />
            </div>
        </div>
    );
}
