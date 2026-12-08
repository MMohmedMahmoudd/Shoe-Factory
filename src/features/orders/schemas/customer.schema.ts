import { z } from 'zod';
import { PAYMENT_TERMS } from '../types/order.types';

const text = z.string().trim();

export const customerSchema = z.object({
    name: text.min(1),
    city: text,
    address: text,
    contactName: text,
    phone: text,
    email: z.union([z.literal(''), z.email()]),
    taxNumber: text,
    paymentTerms: z.enum(PAYMENT_TERMS),
    isActive: z.boolean(),
});
