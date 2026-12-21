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
});
