import { sql } from 'drizzle-orm';
import {
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const categories = pgTable(
  'categories',
  {
    id: uuid().defaultRandom().primaryKey(),
    name: text().notNull().unique(),
  },
  (t) => [check('category_name_valid', sql`${t.name} ~ '[^[:space:]]'`)],
);

export const goals = pgTable(
  'goals',
  {
    id: uuid().primaryKey(),
    name: text().notNull(),
    categoryId: uuid('category_id').references(() => categories.id, {
      onDelete: 'set null',
    }),
    targetValue: numeric('target_value', { mode: 'number' }),
    unit: text(),
    deadline: date(),
    archivedAt: timestamp('archived_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check(
      'goal_name_valid',
      sql`${t.name} ~ '[^[:space:]]' AND length(${t.name}) <= 120`,
    ),
    check(
      'goal_unit_valid',
      sql`${t.unit} ~ '[^[:space:]]' AND length(${t.unit}) <= 30`,
    ),
  ],
);

export const monthlyTargets = pgTable(
  'goal_monthly_targets',
  {
    goalId: uuid('goal_id')
      .notNull()
      .references(() => goals.id),
    monthStart: date('month_start').notNull(),
    targetSessions: integer('target_sessions').notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.goalId, t.monthStart] }),
    check('month_first_day', sql`extract(day from ${t.monthStart}) = 1`),
    check('positive_sessions', sql`${t.targetSessions} > 0`),
  ],
);

export const progressRecords = pgTable(
  'progress_records',
  {
    id: uuid().defaultRandom().primaryKey(),
    goalId: uuid('goal_id')
      .notNull()
      .references(() => goals.id),
    measuredAt: timestamp('measured_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
    value: numeric({ mode: 'number' }).notNull(),
  },
  (t) => [
    index('progress_latest').on(t.goalId, t.measuredAt.desc(), t.id.desc()),
  ],
);

export const activities = pgTable(
  'activities',
  {
    id: uuid().primaryKey(),
    goalId: uuid('goal_id')
      .notNull()
      .references(() => goals.id),
    scheduledOn: date('scheduled_on').notNull(),
    commitment: text({ enum: ['committed', 'flexible'] }).notNull(),
    checkedAt: timestamp('checked_at', { withTimezone: true }),
  },
  (t) => [
    check(
      'activity_commitment',
      sql`${t.commitment} in ('committed','flexible')`,
    ),
    index('activities_calendar').on(t.scheduledOn, t.goalId),
  ],
);
