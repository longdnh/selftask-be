import { z } from 'zod';
export const id = z.uuid().toLowerCase();
export const query = z.strictObject({
  month: z
    .string()
    .regex(/^[1-9]\d{3}-(0[1-9]|1[0-2])$/)
    .optional(),
});
export const session = z.strictObject({
  goalId: id,
  scheduledOn: z.iso
    .date()
    .min(10)
    .refine((d) => d >= '1000-01-01'),
  commitment: z.enum(['committed', 'flexible']),
});
export const create = session.extend({ id });
export type Session = z.infer<typeof session>;

export const completion = session.extend({ completed: z.boolean() });
export type Completion = z.infer<typeof completion>;
