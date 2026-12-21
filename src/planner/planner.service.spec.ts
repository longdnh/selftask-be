import { completionTime, localDay } from './planner.service.js';
it('switches planner days at midnight in Vietnam', () => {
  expect(localDay(new Date('2026-12-31T16:59:59Z'))).toBe('2026-12-31');
  expect(localDay(new Date('2026-12-31T17:00:00Z'))).toBe('2027-01-01');
});

it('keeps the original timestamp on retry and clears it on undo', () => {
  const now = new Date();
  const later = new Date(now.getTime() + 5000);
  expect(completionTime(null, true, now)).toBe(now);
  expect(completionTime(now, true, later)).toBe(now);
  expect(completionTime(now, false, later)).toBeNull();
  expect(completionTime(null, false, later)).toBeNull();
});
