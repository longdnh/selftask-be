import { addProgressSchema, updateGoalSchema } from './goals.schemas.js';

describe('Goals request schemas', () => {
  it('preserves explicit clears and omits fields left untouched', () => {
    expect(
      updateGoalSchema.parse({
        name: '  IELTS  ',
        targetSessions: null,
        targetValue: 0,
      }),
    ).toStrictEqual({ name: 'IELTS', targetSessions: null, targetValue: 0 });
  });

  it('accepts a zero measurement and normalizes its retry ID', () => {
    const id = 'ABBD8A58-A5A3-4AD8-8DD8-96639F8A2F80';
    expect(addProgressSchema.parse({ id, value: 0 })).toEqual({
      id: id.toLowerCase(),
      value: 0,
    });
    expect(addProgressSchema.safeParse({ value: 0 }).success).toBe(false);
    expect(addProgressSchema.safeParse({ id, value: '0' }).success).toBe(false);
  });
});
