import { localDay } from './planner.service.js';
it('switches planner days at midnight in Vietnam', () => {
  expect(localDay(new Date('2026-12-31T16:59:59Z'))).toBe('2026-12-31');
  expect(localDay(new Date('2026-12-31T17:00:00Z'))).toBe('2027-01-01');
});
