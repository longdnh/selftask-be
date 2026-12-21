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

export const quota = z.strictObject({
  month: query.shape.month.unwrap(),
  targetSessions: z.int().positive().max(2147483647).nullable(),
});
export type Quota = z.infer<typeof quota>;

export const weekly = create
  .extend({ repeatIds: z.array(id).min(1).max(4) })
  .refine(
    ({ id, repeatIds }) =>
      new Set([id, ...repeatIds]).size === 1 + repeatIds.length,
  );
export type Weekly = z.infer<typeof weekly>;
