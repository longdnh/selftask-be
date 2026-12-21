import { randomBytes } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';

if (!existsSync('.env') && !process.env.POSTGRES_PASSWORD) {
  writeFileSync('.env', `POSTGRES_PASSWORD=${randomBytes(32).toString('hex')}\n`, {
    flag: 'wx',
    mode: 0o600,
  });
}
