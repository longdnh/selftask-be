import { existsSync } from 'node:fs';

export function connection() {
  if (existsSync('.env')) process.loadEnvFile('.env');
  const password = process.env.POSTGRES_PASSWORD;
  if (!password) throw new Error('Set POSTGRES_PASSWORD or run pnpm db:setup');
  return {
    host: '127.0.0.1',
    port: Number(process.env.POSTGRES_PORT ?? 5433),
    user: 'selftask',
    database: 'selftask',
    password,
  };
}
