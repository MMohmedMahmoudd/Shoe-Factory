'use client';

import { useSyncExternalStore } from 'react';
import { useTheme } from 'next-themes';
import Snow from './Snow';
import Starfield from './Starfield';

const noSubscription = () => () => {};

/** The dark theme's winter night: stars, falling snow, Christmas-coloured glows and string lights. */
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
            <div className="sky-glow sky-glow-a" />
            <div className="sky-glow sky-glow-b" />
            <Starfield />
            <Snow />
            <div className="xmas-lights">
                {Array.from({ length: 40 }, (_, i) => (
                    <span key={i} style={{ animationDelay: `${(i % 5) * -0.6}s` }} />
                ))}
            </div>
        </div>
    );
}
