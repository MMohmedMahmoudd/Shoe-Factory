import { z } from 'zod';
import { MATERIAL_CATEGORIES, MATERIAL_UNITS } from '../types/material.types';

const text = z.string().trim();
const required = text.min(1);
const amount = z.coerce.number().min(0);

export const materialSchema = z.object({
    code: required,
    nameEn: required,
    nameAr: required,
    variant: text,
    category: z.enum(MATERIAL_CATEGORIES),
    unit: z.enum(MATERIAL_UNITS),
    supplierId: text,
    reorderLevel: amount,
    lastPrice: amount,
    isActive: z.boolean(),
});

export const supplierSchema = z.object({
    name: required,
    contactName: text,
    phone: text,
    email: z.union([z.literal(''), z.email()]),
    address: text,
    taxNumber: text,
    isActive: z.boolean(),
});
