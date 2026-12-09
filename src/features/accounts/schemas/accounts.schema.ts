import { z } from 'zod';
import { ACCOUNT_KINDS } from '../types/accounts.types';

const text = z.string().trim();

export const accountSchema = z.object({
    name: text.min(1),
    kind: z.enum(ACCOUNT_KINDS),
    openingBalance: z.coerce.number(),
    isActive: z.boolean(),
});

export const entrySchema = z.object({
    accountId: text.min(1),
    categoryId: text.min(1),
    amount: z.coerce.number().positive(),
    date: text.min(1),
    description: text,
});

export const transferSchema = z.object({
    fromId: text.min(1),
    toId: text.min(1),
    amount: z.coerce.number().positive(),
    date: text.min(1),
    description: text,
});

export const categorySchema = z.object({
    name: text.min(1),
    isIncome: z.enum(['true', 'false']),
});
