import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { isDeepStrictEqual } from 'node:util';
import { and, desc, eq, isNotNull, isNull, sql, type SQL } from 'drizzle-orm';
import { Database } from '../database/database.module.js';
import {
  categories,
  goals,
  monthlyTargets,
  progressRecords,
} from '../database/schema.js';
import type { AddProgress, CreateGoal, UpdateGoal } from './goals.schemas.js';

type Query = Pick<Database['db'], 'select'>;
const recordFields = {
  id: progressRecords.id,
  value: progressRecords.value,
  measuredAt: progressRecords.measuredAt,
};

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

  list(archived = false) {
    return this.readGoals(
      this.database.db,
      archived ? isNotNull(goals.archivedAt) : isNull(goals.archivedAt),
    );
  }

  private readGoals(db: Query, where: SQL, targetMonth = monthStart) {
    const latest = db
      .select({ value: progressRecords.value })
      .from(progressRecords)
      .where(eq(progressRecords.goalId, goals.id))
      .orderBy(desc(progressRecords.measuredAt), desc(progressRecords.id))
      .limit(1);
    return db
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
      .where(where)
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
      await this.checkCategory(tx, fields.categoryId);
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
      // A retried creation refers to its original month, even across midnight.
      const createdMonth = sql<string>`date_trunc('month', ${goals.createdAt} AT TIME ZONE 'Asia/Ho_Chi_Minh')::date`;
      const [previous] = await this.readGoals(
        this.database.db,
        and(eq(goals.id, id), isNull(goals.archivedAt))!,
        createdMonth,
      );
      if (!isDeepStrictEqual(previous, response)) {
        throw new ConflictException('Mã mục tiêu đã được sử dụng');
      }
    }
    return response;
  }

  private async checkCategory(db: Query, categoryId?: string | null) {
    if (!categoryId) return;
    const [category] = await db
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.id, categoryId));
    if (!category) throw new BadRequestException('Nhóm mục tiêu không tồn tại');
  }

  private async lockGoal(db: Query, id: string) {
    const [goal] = await db
      .select({ archivedAt: goals.archivedAt, unit: goals.unit })
      .from(goals)
      .where(eq(goals.id, id))
      .for('update');
    if (!goal) throw new NotFoundException('Không tìm thấy mục tiêu');
    return goal;
  }

  async update(id: string, input: UpdateGoal) {
    return this.database.db.transaction(async (tx) => {
      const goal = await this.lockGoal(tx, id);
      if ('archived' in input) {
        if (input.archived !== Boolean(goal.archivedAt)) {
          await tx
            .update(goals)
            .set({ archivedAt: input.archived ? new Date() : null })
            .where(eq(goals.id, id));
        }
      } else {
        if (goal.archivedAt) throw new ConflictException('Mục tiêu đã lưu trữ');
        const { targetSessions, ...fields } = input;
        await this.checkCategory(tx, fields.categoryId);
        if (
          goal.unit &&
          fields.unit !== undefined &&
          fields.unit !== goal.unit
        ) {
          const [record] = await tx
            .select({ id: progressRecords.id })
            .from(progressRecords)
            .where(eq(progressRecords.goalId, id))
            .limit(1);
          if (record)
            throw new ConflictException(
              'Không thể đổi đơn vị khi đã có kết quả',
            );
        }
        if (Object.keys(fields).length) {
          await tx.update(goals).set(fields).where(eq(goals.id, id));
        }
        if (targetSessions === null) {
          await tx
            .delete(monthlyTargets)
            .where(
              and(
                eq(monthlyTargets.goalId, id),
                eq(monthlyTargets.monthStart, monthStart),
              ),
            );
        } else if (targetSessions !== undefined) {
          await tx
            .insert(monthlyTargets)
            .values({ goalId: id, monthStart, targetSessions })
            .onConflictDoUpdate({
              target: [monthlyTargets.goalId, monthlyTargets.monthStart],
              set: { targetSessions },
            });
        }
      }
      const [updated] = await this.readGoals(tx, eq(goals.id, id));
      return updated;
    });
  }

  async history(goalId: string) {
    const db = this.database.db;
    const [goal] = await db
      .select({ id: goals.id })
      .from(goals)
      .where(eq(goals.id, goalId));
    if (!goal) throw new NotFoundException('Không tìm thấy mục tiêu');
    return db
      .select(recordFields)
      .from(progressRecords)
      .where(eq(progressRecords.goalId, goalId))
      .orderBy(desc(progressRecords.measuredAt), desc(progressRecords.id));
  }

  async record(goalId: string, input: AddProgress) {
    return this.database.db.transaction(async (tx) => {
      const goal = await this.lockGoal(tx, goalId);
      if (goal.archivedAt) throw new ConflictException('Mục tiêu đã lưu trữ');
      const [added] = await tx
        .insert(progressRecords)
        .values({ goalId, ...input })
        .onConflictDoNothing({ target: progressRecords.id })
        .returning(recordFields);
      if (added) return added;
      const [previous] = await tx
        .select(recordFields)
        .from(progressRecords)
        .where(
          and(
            eq(progressRecords.id, input.id),
            eq(progressRecords.goalId, goalId),
          ),
        );
      if (!previous || previous.value !== input.value) {
        throw new ConflictException('Mã lần đo đã được sử dụng');
      }
      return previous;
    });
  }
}
