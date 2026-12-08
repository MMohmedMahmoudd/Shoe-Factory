import { z } from 'zod';

const text = z.string().trim();
const required = text.min(1);
const percent = z.coerce.number().min(0).max(100);

export const factorySchema = z
    .object({
        factoryNameEn: required,
        factoryNameAr: required,
        plantName: required,
        address: text,
        phone: text,
        email: z.union([z.literal(''), z.email()]),
        taxNumber: text,
        cartonSize: z.coerce.number().int().min(1).max(100),
        dailyTargetPairs: z.coerce.number().int().min(0),
        vatRate: percent,
        qcTargetPassRate: percent,
        qcHoldPercent: percent,
        qcRejectPercent: percent,
        stageDelayDays: z.coerce.number().min(0.1).max(999),
    })
    .refine((values) => values.qcRejectPercent >= values.qcHoldPercent, {
        path: ['qcRejectPercent'],
        message: 'rejectBelowHold',
    });

export const lineSchema = z.object({
    code: required,
    name: required,
    isActive: z.boolean(),
});
