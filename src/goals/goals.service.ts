import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { and, desc, eq, sql } from 'drizzle-orm';
import { Database } from '../database/database.module.js';
import {
  categories,
  goals,
  monthlyTargets,
  progressRecords,
} from '../database/schema.js';
import type { CreateGoal } from './goals.schemas.js';

const monthStart = sql<string>`date_trunc('month', now() AT TIME ZONE 'Asia/Ho_Chi_Minh')::date`;

@Injectable()
export class GoalsService {
  constructor(private readonly database: Database) {}

  categories() {
    return this.database.db
      .select({ id: categories.id, name: categories.name })
      .from(categories)
      .orderBy(categories.name);
  }

  list() {
    return this.readGoals();
  }

  private readGoals(retryId?: string) {
    // A retried creation refers to its original month, even across midnight.
    const targetMonth = retryId
      ? sql<string>`date_trunc('month', ${goals.createdAt} AT TIME ZONE 'Asia/Ho_Chi_Minh')::date`
      : monthStart;
    const latest = this.database.db
      .select({ value: progressRecords.value })
      .from(progressRecords)
      .where(eq(progressRecords.goalId, goals.id))
      .orderBy(desc(progressRecords.measuredAt), desc(progressRecords.id))
      .limit(1);
    return this.database.db
      .select({
        id: goals.id,
        name: goals.name,
        categoryId: goals.categoryId,
        targetSessions: monthlyTargets.targetSessions,
        currentValue: sql<number | null>`(${latest})::double precision`,
        targetValue: goals.targetValue,
        unit: goals.unit,
        deadline: goals.deadline,
      })
      .from(goals)
      .leftJoin(
        monthlyTargets,
        and(
          eq(monthlyTargets.goalId, goals.id),
          eq(monthlyTargets.monthStart, targetMonth),
        ),
      )
      .where(retryId ? eq(goals.id, retryId) : undefined)
      .orderBy(desc(goals.createdAt), goals.id);
  }

  async create(input: CreateGoal) {
    const {
      id = randomUUID(),
      currentValue,
      targetSessions,
      ...fields
    } = input;
    const inserted = await this.database.db.transaction(async (tx) => {
      if (fields.categoryId) {
        const [category] = await tx
          .select({ id: categories.id })
          .from(categories)
          .where(eq(categories.id, fields.categoryId));
        if (!category)
          throw new BadRequestException('Nhóm mục tiêu không tồn tại');
      }
      const [created] = await tx
        .insert(goals)
        .values({ id, ...fields })
        .onConflictDoNothing({ target: goals.id })
        .returning({ id: goals.id });
      if (!created) return false;
      if (targetSessions !== undefined) {
        await tx
          .insert(monthlyTargets)
          .values({ goalId: id, monthStart, targetSessions });
      }
      if (currentValue !== undefined) {
        await tx
          .insert(progressRecords)
          .values({ goalId: id, value: currentValue });
      }
      return true;
    });

    const response = {
      id,
      name: fields.name,
      categoryId: fields.categoryId ?? null,
      targetValue: fields.targetValue ?? null,
      unit: fields.unit ?? null,
      deadline: fields.deadline ?? null,
      currentValue: currentValue ?? null,
      targetSessions: targetSessions ?? null,
    };
    if (!inserted) {
      const [previous] = await this.readGoals(id);
      if (!isDeepStrictEqual(previous, response)) {
        throw new ConflictException('Mã mục tiêu đã được sử dụng');
      }
    }
    return response;
  }
}
