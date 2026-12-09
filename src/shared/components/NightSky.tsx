'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import Starfield from './Starfield';

const noSubscription = () => () => {};

/** Dark theme's winter night: gradient sky, soft glow, twinkling stars and drifting snow. */
export default function NightSky() {
    const { resolvedTheme } = useTheme();
    // The stored theme is only known in the browser; false during server render and hydration.
    const hydrated = useSyncExternalStore(
        noSubscription,
        () => true,
        () => false,
    );
    if (!hydrated || resolvedTheme !== 'dark') return null;

    return (
        <div aria-hidden className="no-print pointer-events-none fixed inset-0 -z-10">
            <div className="night-sky">
                <div className="night-sky__glow" />
                <Starfield />
                <div className="night-sky__snow night-sky__snow--far" />
                <div className="night-sky__snow night-sky__snow--near" />
            </div>
        </div>
    );
}
