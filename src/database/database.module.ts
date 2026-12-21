import { Injectable, Module, type OnModuleDestroy } from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { connection } from './config.js';

@Injectable()
export class Database implements OnModuleDestroy {
  private readonly pool = new Pool({
    ...connection(),
    connectionTimeoutMillis: 3000,
  });
  readonly db = drizzle(this.pool);

  constructor() {
    this.pool.on('error', (error) =>
      console.error('Idle database connection failed', error.message),
    );
  }

  async onModuleDestroy() {
    await this.pool.end();
  }
}

@Module({ providers: [Database], exports: [Database] })
export class DatabaseModule {}
