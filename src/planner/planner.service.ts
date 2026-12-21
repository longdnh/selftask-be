import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, inArray, gte, lt, sql, isNotNull } from 'drizzle-orm';
import { Database } from '../database/database.module.js';
import {
  activities as a,
  categories,
  goals as g,
  monthlyTargets as t,
} from '../database/schema.js';
import type { Session, Completion, Quota, Weekly } from './planner.schemas.js';

export function localDay(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(now);
}
export function completionTime(
  previous: Date | null,
  completed: boolean,
  now: Date,
) {
  return completed ? (previous ?? now) : null;
}

@Injectable()
export class PlannerService {
  constructor(private readonly database: Database) {}
  async month(requested?: string) {
    const today = localDay();
    const month = requested ?? today.slice(0, 7);
    const first = month + '-01';
    const db = this.database.db;
    const goals = await db
      .select({
        id: g.id,
        name: g.name,
        category: categories.name,
        archived: isNotNull(g.archivedAt),
        targetSessions: t.targetSessions,
      })
      .from(g)
      .leftJoin(categories, eq(g.categoryId, categories.id))
      .leftJoin(t, and(eq(t.goalId, g.id), eq(t.monthStart, first)))
      .orderBy(g.name, g.id);
    const activities = await db
      .select()
      .from(a)
      .where(
        and(
          gte(a.scheduledOn, first),
          lt(a.scheduledOn, sql`${first}::date + interval '1 month'`),
        ),
      )
      .orderBy(a.scheduledOn, a.id);
    return { today, month, goals, activities };
  }
  async setTarget(goalId: string, { month, targetSessions }: Quota) {
    const monthStart = month + '-01';
    return this.database.db.transaction(async (tx) => {
      if (month < localDay().slice(0, 7))
        throw new ConflictException('Tháng đã kết thúc');
      const [goal] = await tx
        .select({ archived: g.archivedAt })
        .from(g)
        .where(eq(g.id, goalId))
        .for('update');
      if (!goal) throw new NotFoundException('Không tìm thấy mục tiêu');
      if (goal.archived) throw new ConflictException('Mục tiêu đã lưu trữ');
      if (targetSessions === null) {
        await tx
          .delete(t)
          .where(and(eq(t.goalId, goalId), eq(t.monthStart, monthStart)));
      } else {
        await tx
          .insert(t)
          .values({ goalId, monthStart, targetSessions })
          .onConflictDoUpdate({
            target: [t.goalId, t.monthStart],
            set: { targetSessions },
          });
      }
      return { goalId, month, targetSessions };
    });
  }

  async repeat({ id, repeatIds, scheduledOn, goalId, commitment }: Weekly) {
    if (scheduledOn < localDay()) throw new ConflictException('Ngày đã qua');
    const ids = [id, ...repeatIds];
    const rows = ids.map((key, i) => {
      const day = new Date(Date.parse(scheduledOn) + i * 7 * 86400000)
        .toISOString()
        .slice(0, 10);
      if (day.slice(0, 7) !== scheduledOn.slice(0, 7))
        throw new BadRequestException('Lịch lặp vượt tháng');
      return { id: key, scheduledOn: day, goalId, commitment };
    });
    return this.database.db.transaction(async (tx) => {
      const [goal] = await tx
        .select({ archived: g.archivedAt })
        .from(g)
        .where(eq(g.id, goalId))
        .for('share');
      if (!goal) throw new NotFoundException('Không tìm thấy mục tiêu');
      if (goal.archived) throw new ConflictException('Mục tiêu đã lưu trữ');
      await tx.insert(a).values(rows).onConflictDoNothing();
      const saved = await tx
        .select()
        .from(a)
        .where(inArray(a.id, ids))
        .orderBy(a.scheduledOn);
      if (
        rows.some(
          (row, i) =>
            row.id !== saved[i]?.id ||
            row.goalId !== saved[i].goalId ||
            row.scheduledOn !== saved[i].scheduledOn ||
            row.commitment !== saved[i].commitment,
        )
      )
        throw new ConflictException('Mã buổi đã được sử dụng');
      return saved;
    });
  }

  async complete(id: string, input: Completion) {
    return this.database.db.transaction(async (tx) => {
      const byId = eq(a.id, id);
      const [old] = await tx.select().from(a).where(byId).for('update');
      if (!old) throw new NotFoundException('Không tìm thấy buổi');
      const now = new Date();
      if (old.scheduledOn > localDay(now))
        throw new ConflictException('Buổi chưa đến ngày');
      if (
        old.scheduledOn !== input.scheduledOn ||
        old.goalId !== input.goalId ||
        old.commitment !== input.commitment
      )
        throw new ConflictException('Lịch đã thay đổi');
      const checkedAt = completionTime(old.checkedAt, input.completed, now);
      if (checkedAt === old.checkedAt) return old;
      const [updated] = await tx
        .update(a)
        .set({ checkedAt })
        .where(byId)
        .returning();
      return updated;
    });
  }

  async write(id: string, data: Session | null, creating: boolean) {
    return this.database.db.transaction(async (tx) => {
      const today = localDay();
      const byId = eq(a.id, id);
      if (!creating) {
        const [old] = await tx.select().from(a).where(byId).for('update');
        if (!old) throw new NotFoundException('Không tìm thấy buổi');
        if (old.scheduledOn < today || old.checkedAt)
          throw new ConflictException('Buổi đã qua hoặc đã hoàn thành');
      }
      if (!data) {
        await tx.delete(a).where(byId);
        return { id };
      }
      if (data.scheduledOn < today) throw new ConflictException('Ngày đã qua');
      const [goal] = await tx
        .select({ archived: g.archivedAt })
        .from(g)
        .where(eq(g.id, data.goalId))
        .for('share');
      if (!goal) throw new NotFoundException('Không tìm thấy mục tiêu');
      if (goal.archived) throw new ConflictException('Mục tiêu đã lưu trữ');
      if (!creating) {
        const [updated] = await tx.update(a).set(data).where(byId).returning();
        return updated;
      }
      const [added] = await tx
        .insert(a)
        .values({ id, ...data })
        .onConflictDoNothing()
        .returning();
      if (added) return added;
      const [old] = await tx.select().from(a).where(byId);
      if (
        old &&
        old.scheduledOn === data.scheduledOn &&
        old.goalId === data.goalId &&
        old.commitment === data.commitment
      )
        return old;
      throw new ConflictException('Mã buổi đã được sử dụng');
    });
  }
}
