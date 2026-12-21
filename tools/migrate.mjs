import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { connection } from '../src/database/config.ts';

const db = drizzle({ connection: connection() });
try {
  await migrate(db, { migrationsFolder: './drizzle' });
  console.log('Selftask migrations complete.');
} finally {
  await db.$client.end();
}
