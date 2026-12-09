/** Every selectable theme. `swatch` is [background, accent] for the preview chip. */
export const THEMES = [
    { value: 'light', swatch: ['#f4f6fa', '#3b5bdb'] },
    { value: 'dark', swatch: ['#040405', '#4fc8f0'] },
    { value: 'gray', swatch: ['#2b2d31', '#5b7cfa'] },
    { value: 'graphite', swatch: ['#0f1012', '#8b5cf6'] },
    { value: 'slate', swatch: ['#0f172a', '#2b8fd6'] },
    { value: 'forest', swatch: ['#0b1411', '#1f9d62'] },
    { value: 'custom', swatch: ['#1b1f2a', '#f59e0b'] },
] as const;

export type ThemeName = (typeof THEMES)[number]['value'];
export const THEME_NAMES = THEMES.map((t) => t.value);
