import { z } from 'zod';
import { BOM_COMPONENTS, MODEL_CATEGORIES } from '../types/model.types';

const text = z.string().trim();
const required = text.min(1);

export const modelSchema = z.object({
    sku: required,
    nameEn: required,
    nameAr: required,
    category: z.enum(MODEL_CATEGORIES),
    imageUrl: z.union([z.literal(''), z.url({ protocol: /^https?$/ })]),
    wholesalePrice: z.coerce.number().min(0),
    bomRevision: required,
    oneSize: z.boolean(),
    isActive: z.boolean(),
});

export const bomItemSchema = z.object({
    materialId: required,
    component: z.enum(BOM_COMPONENTS),
    qtyPerPair: z.coerce.number().min(0.0001),
});

/** The 13th digit of an EAN-13 is a checksum of the first twelve. */
export function isValidEan13(value: string): boolean {
    if (!/^\d{13}$/.test(value)) return false;
    const digits = [...value].map(Number);
    const sum = digits.slice(0, 12).reduce((total, d, i) => total + d * (i % 2 ? 3 : 1), 0);
    return (10 - (sum % 10)) % 10 === digits[12];
}

export const colorwaySchema = z.object({
    nameEn: required,
    nameAr: required,
    colors: z.array(z.string()).min(1),
    rackLocation: text,
    ean13: text.refine((value) => value === '' || isValidEan13(value)),
    isActive: z.boolean(),
});
