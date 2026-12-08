import { z } from 'zod';
import { DEPARTMENTS } from '../types/payroll.types';

const text = z.string().trim();

export const employeeSchema = z.object({
    code: text,
    fullName: text.min(1),
    department: z.enum(DEPARTMENTS),
    ratePerPair: z.coerce.number().min(0),
    phone: text,
    // Egyptian national ID is 14 digits; left empty when unknown.
    nationalId: z.union([z.literal(''), text.regex(/^\d{14}$/)]),
    hiredOn: text,
    isActive: z.boolean(),
});
