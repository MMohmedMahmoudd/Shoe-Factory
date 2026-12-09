'use client';

import { useSyncExternalStore } from 'react';

/** The colours a user picks for their own theme. Everything else is derived from these. */
export type CustomTheme = {
    base: 'light' | 'dark';
    background: string;
    surface: string;
    text: string;
    accent: string;
    /** Surface opacity, 8-100: low values give see-through "glass" panels. */
    glass: number;
    /** Show the night sky (stars and snow) behind the app. */
    sky: boolean;
};

export const DEFAULT_CUSTOM: CustomTheme = {
    base: 'dark',
    background: '#14161d',
    surface: '#1f2330',
    text: '#eef0f6',
    accent: '#f59e0b',
    glass: 100,
    sky: false,
};

const KEY = 'custom-theme';
const HEX = /^#[0-9a-f]{6}$/i;
const listeners = new Set<() => void>();
let cache: { raw: string | null; value: CustomTheme } = { raw: null, value: DEFAULT_CUSTOM };

/** Validates untrusted data (storage, the database) into a safe CustomTheme. */
export function parseCustom(input: unknown): CustomTheme | null {
    if (!input || typeof input !== 'object') return null;
    const o = input as Record<string, unknown>;
    const hex = (v: unknown, d: string) => (typeof v === 'string' && HEX.test(v) ? v : d);
    const glass = typeof o.glass === 'number' ? Math.min(100, Math.max(8, Math.round(o.glass))) : 100;
    return {
        base: o.base === 'light' ? 'light' : 'dark',
        background: hex(o.background, DEFAULT_CUSTOM.background),
        surface: hex(o.surface, DEFAULT_CUSTOM.surface),
        text: hex(o.text, DEFAULT_CUSTOM.text),
        accent: hex(o.accent, DEFAULT_CUSTOM.accent),
        glass,
        sky: o.sky === true,
    };
}

function read(): CustomTheme {
    let raw: string | null = null;
    try {
        raw = localStorage.getItem(KEY);
    } catch {}
    if (raw !== cache.raw) {
        let value = DEFAULT_CUSTOM;
        try {
            value = parseCustom(raw ? JSON.parse(raw) : null) ?? DEFAULT_CUSTOM;
        } catch {}
        cache = { raw, value };
    }
    return cache.value;
}

export function setCustomTheme(value: CustomTheme) {
    try {
        localStorage.setItem(KEY, JSON.stringify(value));
    } catch {}
    listeners.forEach((l) => l());
}

const subscribe = (cb: () => void) => {
    listeners.add(cb);
    return () => listeners.delete(cb);
};

export function useCustomTheme(): CustomTheme {
    return useSyncExternalStore(subscribe, read, () => DEFAULT_CUSTOM);
}

const VARS = [
    '--background',
    '--surface',
    '--surface-2',
    '--popover',
    '--line',
    '--fg',
    '--muted',
    '--subtle',
    '--primary',
    '--primary-hover',
    '--accent',
] as const;

const mix = (a: string, pct: number, b: string) => `color-mix(in srgb, ${a} ${pct}%, ${b})`;

/** Writes the derived colour variables onto <html>, or removes them when the theme is not custom. */
export function applyCustomTheme(active: boolean, c: CustomTheme) {
    const root = document.documentElement;
    root.classList.toggle('custom-dark', active && c.base === 'dark');
    if (!active) {
        VARS.forEach((v) => root.style.removeProperty(v));
        root.style.removeProperty('color-scheme');
        return;
    }
    const lift = c.base === 'dark' ? '#ffffff' : '#000000';
    const raised = mix(c.text, 10, c.surface);
    const set = (k: (typeof VARS)[number], v: string) => root.style.setProperty(k, v);
    set('--background', c.background);
    set('--surface', mix(c.surface, c.glass, 'transparent'));
    set('--surface-2', mix(raised, c.glass, 'transparent'));
    set('--popover', mix(c.surface, 96, 'transparent'));
    set('--line', mix(c.text, 18, 'transparent'));
    set('--fg', c.text);
    set('--muted', mix(c.text, 72, c.background));
    set('--subtle', mix(c.text, 52, c.background));
    set('--primary', c.accent);
    set('--primary-hover', mix(c.accent, 80, lift));
    set('--accent', c.base === 'dark' ? mix(c.accent, 80, lift) : c.accent);
    root.style.setProperty('color-scheme', c.base);
}
