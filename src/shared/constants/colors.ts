/**
 * The business color list, copied from the cashier system (ids and names must stay the same).
 * A colorway stores the English names. `hex` only draws the swatch; entries that describe a
 * finish or material rather than a color have none.
 */
export const BUSINESS_COLORS = [
    { id: 0, name: 'White', ar: 'أبيض', hex: '#ffffff' },
    { id: 1, name: 'Black', ar: 'أسود', hex: '#111111' },
    { id: 2, name: 'Brown', ar: 'بني', hex: '#7b4a26' },
    { id: 3, name: 'Copper', ar: 'نحاسي', hex: '#b87333' },
    { id: 4, name: 'Navy', ar: 'كحلى', hex: '#1f2a5c' },
    { id: 5, name: 'Coffee', ar: 'كافية', hex: '#6f4e37' },
    { id: 6, name: 'Beige', ar: 'بيج', hex: '#d9c3a0' },
    { id: 7, name: 'Light Blue', ar: 'لبنى', hex: '#a8d4f0' },
    { id: 8, name: 'Wholesale', ar: 'جملى', hex: '#c19a6b' },
    { id: 9, name: 'Orange', ar: 'اورنج', hex: '#f97316' },
    { id: 10, name: 'Silver', ar: 'فضي', hex: '#c0c0c0' },
    { id: 11, name: 'Gray', ar: 'رمادي', hex: '#808080' },
    { id: 12, name: 'Fuchsia', ar: 'فوشيا', hex: '#d6247a' },
    { id: 13, name: 'Rose', ar: 'روز', hex: '#e8909c' },
    { id: 14, name: 'Red', ar: 'أحمر', hex: '#dc2626' },
    { id: 16, name: 'Yellow', ar: 'أصفر', hex: '#facc15' },
    { id: 17, name: 'Turquoise', ar: 'تركواز', hex: '#30c5bd' },
    { id: 18, name: 'Green', ar: 'أخضر', hex: '#16a34a' },
    { id: 19, name: 'Purple', ar: 'موف', hex: '#8b5fbf' },
    { id: 20, name: 'Gold', ar: 'ذهبي', hex: '#d4af37' },
    { id: 21, name: 'Lazar', ar: 'لزار', hex: null },
    { id: 22, name: 'Mustard', ar: 'مسطردة', hex: '#d1a11f' },
    { id: 23, name: 'Kashmir', ar: 'كشمير', hex: '#c8a99a' },
    { id: 24, name: 'Pink', ar: 'زهرى', hex: '#f9a8c9' },
    { id: 25, name: 'Burgundy', ar: 'نبيتى', hex: '#7a1f33' },
    { id: 26, name: 'Blue', ar: 'أزرق', hex: '#2563eb' },
    { id: 29, name: 'Tiger', ar: 'تايجر', hex: null },
    { id: 30, name: 'Olive', ar: 'زيتي', hex: '#6b7a2f' },
    { id: 31, name: 'Black Shiny', ar: 'اسود لماع', hex: '#111111' },
    { id: 32, name: 'White Shiny', ar: 'ابيض لماع', hex: '#ffffff' },
    { id: 33, name: 'Navy Matte', ar: 'نبيتى شمواه', hex: '#1f2a5c' },
    { id: 34, name: 'Navy Shiny', ar: 'نبيتى لماع', hex: '#1f2a5c' },
    { id: 35, name: 'Gold Crystal', ar: 'دهبى كرستال', hex: '#d4af37' },
    { id: 36, name: 'Beige Shiny', ar: 'بيج لماع', hex: '#d9c3a0' },
    { id: 37, name: 'Silver Crystal', ar: 'فضى كرستال', hex: '#c0c0c0' },
    { id: 38, name: 'Camel Shiny', ar: 'جملى لماع', hex: '#c19a6b' },
    { id: 41, name: 'Black Matte', ar: 'اسود شمواه', hex: '#111111' },
    { id: 46, name: 'Beige Matte', ar: 'بيج شمواه', hex: '#d9c3a0' },
    { id: 48, name: 'Camel Matte', ar: 'جملى شمواه', hex: '#c19a6b' },
    { id: 49, name: 'Crestal', ar: 'كريستال', hex: '#e6eef5' },
    { id: 50, name: 'Fabric', ar: 'قماش', hex: null },
    { id: 51, name: 'Suede', ar: 'شمواه', hex: null },
    { id: 52, name: 'Light', ar: 'فاتح', hex: null },
    { id: 53, name: 'Dark', ar: 'غامق', hex: null },
    { id: 54, name: 'shiny', ar: 'لماع', hex: null },
    { id: 55, name: 'ore', ar: 'خامه', hex: null },
    { id: 56, name: 'colors', ar: 'الوان', hex: null },
    { id: 57, name: 'Leather', ar: 'جلد', hex: null },
    { id: 58, name: 'Mshrwz', ar: 'مشروز', hex: null },
] as const;

const DEFAULT_HEX = '#94a3b8';

export const findColor = (name: string) => BUSINESS_COLORS.find((color) => color.name === name);

export const colorLabel = (name: string, locale: string) =>
    (locale === 'ar' ? findColor(name)?.ar : undefined) ?? name;

/** "Navy / White" and its Arabic form, for the name of a multi-color colorway. */
export const colorComboNames = (names: string[]) => ({
    nameEn: names.join(' / '),
    nameAr: names.map((name) => colorLabel(name, 'ar')).join(' / '),
});

/** The single swatch shown in lists: the first selected color that has one. */
export const mainSwatch = (names: string[]) =>
    names.map((name) => findColor(name)?.hex).find(Boolean) ?? DEFAULT_HEX;

/** Matches the English name, the Arabic name or the color number, with or without "#". */
export function matchesColor(name: string, query: string) {
    const needle = query.trim().replace(/^#/, '').toLocaleLowerCase();
    if (!needle) return true;
    const color = findColor(name);
    if (!color) return false;
    return /^\d+$/.test(needle)
        ? String(color.id).startsWith(needle)
        : color.name.toLocaleLowerCase().includes(needle) || color.ar.includes(needle);
}
