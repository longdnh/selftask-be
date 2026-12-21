import { randomUUID } from 'node:crypto';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { Database } from '../src/database/database.module.js';

describe('Selftask HTTP', () => {
  const client = new PGlite();
  let app: INestApplication<App>;

  beforeAll(async () => {
    const db = drizzle(client);
    await migrate(db, { migrationsFolder: './drizzle' });
    const fixture = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(Database)
      .useValue({ db })
      .compile();
    app = fixture.createNestApplication();
    await app.init();
  }, 20000);

  afterAll(async () => {
    await app?.close();
    await client.close();
  });

  it('serves the root', () =>
    request(app.getHttpServer()).get('/').expect(200, 'Hello World!'));

  it('creates a goal using only its name', async () => {
    const api = request(app.getHttpServer());
    const { body } = await api
      .post('/goals')
      .send({ name: '  Drone  ' })
      .expect(201);
    expect(body).toEqual({
      id: expect.any(String),
      name: 'Drone',
      categoryId: null,
      targetSessions: null,
      currentValue: null,
      targetValue: null,
      unit: null,
      deadline: null,
    });
    const result = await api.get('/goals').expect(200);
    expect(result.body).toContainEqual(body);
  });

  it('stores monthly and measured values separately and tolerates retries', async () => {
    const api = request(app.getHttpServer());
    const categories = await api.get('/categories').expect(200);
    expect(categories.body).toHaveLength(3);
    const input = {
      id: randomUUID(),
      name: 'IELTS',
      categoryId: categories.body[0].id,
      targetSessions: 12,
      currentValue: 0,
      targetValue: 7.5,
      unit: 'band',
      deadline: '2027-07-01',
    };
    await api.post('/goals').send(input).expect(201, input);
    await api.post('/goals').send(input).expect(201, input);
    await api
      .post('/goals')
      .send({ ...input, name: 'Other' })
      .expect(409);
    const result = await api.get('/goals').expect(200);
    expect(
      result.body.filter((goal: { id: string }) => goal.id === input.id),
    ).toEqual([input]);
    const records = await client.query(
      'select * from progress_records where goal_id = $1',
      [input.id],
    );
    expect(records.rows).toHaveLength(1);
  });

  it('keeps outcomes across months and reads only the current quota', async () => {
    const api = request(app.getHttpServer());
    const input = {
      id: randomUUID(),
      name: 'Chạy bộ',
      targetSessions: 8,
      currentValue: 3,
    };
    await api.post('/goals').send(input).expect(201);
    await client.query(
      "UPDATE goals SET created_at = '2020-01-01T00:00:00Z' WHERE id = $1",
      [input.id],
    );
    await client.query(
      "UPDATE goal_monthly_targets SET month_start = '2020-01-01' WHERE goal_id = $1",
      [input.id],
    );
    await api.post('/goals').send(input).expect(201);
    const result = await api.get('/goals').expect(200);
    expect(result.body).toContainEqual(
      expect.objectContaining({
        id: input.id,
        currentValue: 3,
        targetSessions: null,
      }),
    );
  });

  it.each([
    {},
    { name: ' \t ' },
    { name: 'x', categoryId: randomUUID() },
    { name: 'x', deadline: '2027-02-29' },
    { name: 'x', targetSessions: 0 },
    { name: 'x', targetSessions: 2.5 },
    { name: 'x', unexpected: 1 },
  ])('rejects invalid goal %j', async (input) => {
    await request(app.getHttpServer()).post('/goals').send(input).expect(400);
  });

  it('edits and clears optional fields, preserving old monthly targets', async () => {
    const api = request(app.getHttpServer());
    const id = randomUUID();
    const url = '/goals/' + id;
    const {
      body: [group],
    } = await api.get('/categories').expect(200);
    await api
      .post('/goals')
      .send({ id, name: 'First', targetSessions: 2, currentValue: 0 })
      .expect(201);
    await client.query(
      "INSERT INTO goal_monthly_targets VALUES ($1, '2020-01-01', 7)",
      [id],
    );
    const changes = {
      name: 'Second',
      targetSessions: 8,
      categoryId: group.id,
      unit: 'km',
      deadline: '2029-01-01',
      targetValue: 5,
    };
    const updated = await api.patch(url).send(changes).expect(200);
    expect(updated.body).toEqual({ ...changes, id, currentValue: 0 });
    await api.patch(url).send({ unit: 'm', targetSessions: 30 }).expect(409);
    await api
      .patch(url)
      .send({ categoryId: randomUUID(), targetSessions: 30 })
      .expect(400);
    const cleared = await api
      .patch(url)
      .send({ deadline: null, categoryId: null, targetValue: null })
      .expect(200);
    expect(cleared.body).toMatchObject({
      unit: 'km',
      targetSessions: 8,
      deadline: null,
      categoryId: null,
      targetValue: null,
    });
    const removed = await api
      .patch(url)
      .send({ targetSessions: null })
      .expect(200);
    expect(removed.body.targetSessions).toBeNull();
    expect(
      (
        await client.query(
          'SELECT target_sessions FROM goal_monthly_targets WHERE goal_id=$1',
          [id],
        )
      ).rows,
    ).toEqual([{ target_sessions: 7 }]);
    await api.patch(url).send({ targetSessions: 10 }).expect(200);
    const listing = await api.get('/goals').expect(200);
    expect(listing.body).toContainEqual({
      ...removed.body,
      targetSessions: 10,
    });
  });

  it('tracks measurements once, newest first, separately from editing the goal', async () => {
    const api = request(app.getHttpServer());
    const id = randomUUID();
    await api
      .post('/goals')
      .send({ id, name: 'English', currentValue: 5, unit: 'band' })
      .expect(201);
    const url = '/goals/' + id + '/progress';
    const entry = { id: randomUUID(), value: 6.5 };
    const saved = await api.post(url).send(entry).expect(201);
    await api.post(url).send(entry).expect(201, saved.body);
    await api
      .post(url)
      .send({ ...entry, value: 7 })
      .expect(409);
    await api
      .post(url)
      .send({ ...entry, value: null })
      .expect(400);
    const { body } = await api.get(url).expect(200);
    expect(body).toEqual([saved.body, expect.objectContaining({ value: 5 })]);
    const updated = await api
      .patch('/goals/' + id)
      .send({ name: 'IELTS Academic' })
      .expect(200);
    expect(updated.body.currentValue).toBe(6.5);
    await api.get(url).expect(200, body);
  });

  it('archives and restores without losing the history or changing other goals', async () => {
    const api = request(app.getHttpServer());
    const id = randomUUID();
    const url = '/goals/' + id;
    const { body: goal } = await api
      .post('/goals')
      .send({ id, name: 'Run', currentValue: 4, targetSessions: 10 })
      .expect(201);
    const { body: records } = await api.get(url + '/progress').expect(200);
    await api.patch(url).send({ archived: true }).expect(200, goal);
    await api.patch(url).send({ archived: true }).expect(200, goal);
    expect((await api.get('/goals')).body).not.toContainEqual(goal);
    expect((await api.get('/goals/archived')).body).toContainEqual(goal);
    await api.patch(url).send({ name: 'No' }).expect(409);
    await api
      .post(url + '/progress')
      .send({ id: randomUUID(), value: 10 })
      .expect(409);
    await api.get(url + '/progress').expect(200, records);
    await api.patch(url).send({ archived: false }).expect(200, goal);
    expect((await api.get('/goals/archived')).body).not.toContainEqual(goal);
    expect((await api.get('/goals')).body).toContainEqual(goal);
    await api.get(url + '/progress').expect(200, records);
  });

  it('rejects malformed patches and distinguishes nonexistent goals', async () => {
    const api = request(app.getHttpServer());
    const url = '/goals/' + randomUUID();
    await api.get('/goals/bad/progress').expect(400);
    await api.get(url + '/progress').expect(404);
    await api
      .post(url + '/progress')
      .send({ id: randomUUID(), value: 1 })
      .expect(404);
    await api.patch(url).send({ name: 'New' }).expect(404);
    for (const body of [
      {},
      { currentValue: 7 },
      { archived: true, name: 'oops' },
      { targetSessions: 0 },
      { name: '  ' },
      { name: null },
    ]) {
      await api.patch(url).send(body).expect(400);
    }
  });
  it('plans two commitments independently and moves one across months', async () => {
    const api = request(app.getHttpServer());
    const goalId = randomUUID(),
      other = randomUUID();
    for (const id of [goalId, other])
      await api
        .post('/goals')
        .send({ id, name: 'Test', targetSessions: 8 })
        .expect(201);
    const url = '/activities';
    const { body: plan } = await api.get(url).expect(200);
    expect(plan.goals).toContainEqual(
      expect.objectContaining({
        id: goalId,
        targetSessions: 8,
        archived: false,
      }),
    );
    const first = {
      id: randomUUID(),
      goalId,
      scheduledOn: '2096-02-29',
      commitment: 'committed',
    };
    const second = {
      ...first,
      id: randomUUID(),
      goalId: other,
      commitment: 'flexible',
    };
    for (const item of [first, first, second])
      await api
        .post(url)
        .send(item)
        .expect(201, { ...item, checkedAt: null });
    await api
      .post(url)
      .send({ ...first, commitment: 'flexible' })
      .expect(409);
    const feb = url + '?month=2096-02';
    expect((await api.get(feb).expect(200)).body.activities).toHaveLength(2);
    const key = url + '/' + first.id;
    const change = {
      goalId: other,
      scheduledOn: '2096-03-01',
      commitment: 'flexible',
    };
    await api.put(key).send(change).expect(200);
    expect((await api.get(feb)).body.activities).toEqual([
      { ...second, checkedAt: null },
    ]);
    expect((await api.get(url + '?month=2096-03')).body.activities).toEqual([
      { ...change, id: first.id, checkedAt: null },
    ]);
    await api.delete(key).expect(200);
    await api.delete(key).expect(404);
  });
  it('protects old days, completed sessions and archived destinations', async () => {
    const api = request(app.getHttpServer());
    const goalId = randomUUID(),
      id = randomUUID();
    const data = { goalId, scheduledOn: '2097-01-01', commitment: 'committed' };
    const url = '/activities';
    await api.get(url + '?month=2026-13').expect(400);
    await api
      .post(url)
      .send({ ...data, id })
      .expect(404);
    await api.post('/goals').send({ id: goalId, name: 'Run' }).expect(201);
    await api
      .post(url)
      .send({ ...data, id, scheduledOn: '2097-02-29' })
      .expect(400);
    await api
      .post(url)
      .send({ ...data, id, scheduledOn: '2000-01-01' })
      .expect(409);
    await api
      .post(url)
      .send({ ...data, id })
      .expect(201);
    await api
      .patch('/goals/' + goalId)
      .send({ archived: true })
      .expect(200);
    const key = url + '/' + id;
    await api.put(key).send(data).expect(409);
    await client.query('UPDATE activities SET checked_at=now() WHERE id=$1', [
      id,
    ]);
    await api.delete(key).expect(409);
    await client.query(
      "UPDATE activities SET checked_at=null, scheduled_on='2000-01-01' WHERE id=$1",
      [id],
    );
    await api.delete(key).expect(409);
  });
  it('checks and undoes one session without changing its neighbours or measurements', async () => {
    const api = request(app.getHttpServer());
    const goalId = randomUUID(),
      id = randomUUID(),
      other = randomUUID();
    await api
      .post('/goals')
      .send({ id: goalId, name: 'Run', currentValue: 4 })
      .expect(201);
    const {
      body: { today },
    } = await api.get('/activities').expect(200);
    const session = { goalId, scheduledOn: today, commitment: 'committed' };
    await api
      .post('/activities')
      .send({ ...session, id })
      .expect(201);
    await api
      .post('/activities')
      .send({ ...session, id: other, commitment: 'flexible' })
      .expect(201);
    const url = '/activities/' + id + '/completion';
    const check = { ...session, completed: true };
    await api
      .patch(url)
      .send({ ...check, completed: 1 })
      .expect(400);
    await api
      .patch(url)
      .send({ ...check, commitment: 'flexible' })
      .expect(409);
    const { body } = await api.patch(url).send(check).expect(200);
    expect(body).toEqual({ ...session, id, checkedAt: expect.any(String) });
    await api.patch(url).send(check).expect(200, body);
    await api.delete('/activities/' + id).expect(409);
    const { body: plan } = await api.get('/activities');
    expect(plan.activities).toContainEqual(body);
    expect(plan.activities).toContainEqual(
      expect.objectContaining({ id: other, checkedAt: null }),
    );
    expect((await api.get('/goals/' + goalId + '/progress')).body).toHaveLength(
      1,
    );
    await api
      .patch(url)
      .send({ ...check, completed: false })
      .expect(200, { ...body, checkedAt: null });
    await api.delete('/activities/' + id).expect(200);
    await api.patch(url).send(check).expect(404);
  });
  it('rejects future checks and attributes late entries to their scheduled month', async () => {
    const api = request(app.getHttpServer());
    const id = randomUUID(),
      goalId = randomUUID();
    await api.post('/goals').send({ id: goalId, name: 'Study' }).expect(201);
    const data = { goalId, scheduledOn: '2098-01-01', commitment: 'flexible' };
    await api
      .post('/activities')
      .send({ ...data, id })
      .expect(201);
    const url = '/activities/' + id + '/completion';
    await api
      .patch(url)
      .send({ ...data, completed: true })
      .expect(409);
    await client.query(
      "UPDATE activities SET scheduled_on='2020-01-31' WHERE id=$1",
      [id],
    );
    const { body } = await api
      .patch(url)
      .send({ ...data, scheduledOn: '2020-01-31', completed: true })
      .expect(200);
    expect(body.checkedAt).toBeTruthy();
    expect(
      (await api.get('/activities?month=2020-01')).body.activities,
    ).toContainEqual(body);
  });
  it('prepares January targets independently and reads goal groups', async () => {
    const api = request(app.getHttpServer());
    const goalId = randomUUID();
    const {
      body: [category],
    } = await api.get('/categories');
    await api
      .post('/goals')
      .send({
        id: goalId,
        name: 'Run',
        categoryId: category.id,
        targetSessions: 3,
      })
      .expect(201);
    const url = '/activities/targets/' + goalId;
    const body = { month: '2099-01', targetSessions: 8 };
    await api
      .put(url)
      .send(body)
      .expect(200, { goalId, ...body });
    await api
      .put(url)
      .send({ ...body, targetSessions: 0 })
      .expect(400);
    await api
      .put(url)
      .send({ ...body, month: '2020-12' })
      .expect(409);
    const read = async (month: string) =>
      (await api.get('/activities' + month).expect(200)).body.goals.find(
        (g: { id: string }) => g.id === goalId,
      );
    expect(await read('?month=2099-01')).toMatchObject({
      category: category.name,
      targetSessions: 8,
    });
    expect((await read('')).targetSessions).toBe(3);
    await api
      .put(url)
      .send({ ...body, targetSessions: null })
      .expect(200);
    expect((await read('?month=2099-01')).targetSessions).toBeNull();
  });
  it('creates weekly sessions atomically and allows moving a single occurrence', async () => {
    const api = request(app.getHttpServer());
    const goalId = randomUUID(),
      id = randomUUID();
    await api.post('/goals').send({ id: goalId, name: 'Weekly' }).expect(201);
    const url = '/activities/weekly';
    const session = {
      goalId,
      scheduledOn: '2099-01-02',
      commitment: 'flexible',
    };
    const body = {
      ...session,
      id,
      repeatIds: [randomUUID(), randomUUID(), randomUUID(), randomUUID()],
    };
    const { body: saved } = await api.post(url).send(body).expect(201);
    expect(
      saved.map((row: { scheduledOn: string }) => row.scheduledOn),
    ).toEqual([
      '2099-01-02',
      '2099-01-09',
      '2099-01-16',
      '2099-01-23',
      '2099-01-30',
    ]);
    await api.post(url).send(body).expect(201, saved);
    await api
      .post(url)
      .send({ ...body, repeatIds: [id] })
      .expect(400);
    await api
      .post(url)
      .send({ ...body, scheduledOn: '2099-01-06' })
      .expect(400);
    await api
      .post(url)
      .send({ ...body, repeatIds: [randomUUID()], commitment: 'committed' })
      .expect(409);
    await api
      .put('/activities/' + id)
      .send({ ...session, scheduledOn: '2099-01-04' })
      .expect(200);
    const plan = await api.get('/activities?month=2099-01').expect(200);
    expect(plan.body.activities).toHaveLength(5);
    expect(plan.body.activities.slice(1)).toEqual(saved.slice(1));
  });
});
