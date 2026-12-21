import { z } from 'zod';

const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .refine((s) => !s.includes('\0'));

export const createGoalSchema = z.strictObject({
  id: z.uuid().toLowerCase().optional(),
  name: text(120),
  categoryId: z.uuid().toLowerCase().optional(),
  targetSessions: z.int().positive().max(2147483647).optional(),
  currentValue: z.number().optional(),
  targetValue: z.number().optional(),
  unit: text(30).optional(),
  deadline: z.iso
    .date()
    .refine((s) => !s.startsWith('0000'))
    .optional(),
});

export type CreateGoal = z.infer<typeof createGoalSchema>;

export const goalIdSchema = z.uuid().toLowerCase();
const fields = createGoalSchema.shape;

export const updateGoalSchema = z.union([
  z.strictObject({ archived: z.boolean() }),
  z
    .strictObject({
      name: fields.name.optional(),
      categoryId: fields.categoryId.nullable(),
      targetSessions: fields.targetSessions.nullable(),
      targetValue: fields.targetValue.nullable(),
      unit: fields.unit.nullable(),
      deadline: fields.deadline.nullable(),
    })
    .refine((body) => Object.keys(body).length > 0),
]);

export type UpdateGoal = z.infer<typeof updateGoalSchema>;

export const addProgressSchema = z.strictObject({
  id: z.uuid().toLowerCase(),
  value: z.number(),
});
export type AddProgress = z.infer<typeof addProgressSchema>;
