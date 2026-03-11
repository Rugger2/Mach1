import 'dotenv/config';
import { buildApp } from './app.js';
import { runMigrations } from './db/migrate.js';
import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import bcrypt from 'bcrypt';
import * as schema from './db/schema/index.js';
import { eq } from 'drizzle-orm';

async function seedIfNeeded() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) return;

  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema });

  try {
    const existing = await db.select().from(schema.users).where(eq(schema.users.username, 'admin')).limit(1);
    if (existing.length === 0) {
      const passwordHash = await bcrypt.hash('Admin@mach1!', 12);
      await db.insert(schema.users).values({
        username: 'admin',
        firstName: 'System',
        lastName: 'Admin',
        companyEmail: 'admin@mach1.local',
        displayName: 'System Admin',
        employeeStatus: 'Active',
        source: 'manual',
        role: 'Super Admin',
        passwordHash,
      });
      console.log('Admin user seeded: username=admin, password=Admin@mach1!');
    }
  } finally {
    await pool.end();
  }
}

async function main() {
  const port = parseInt(process.env.PORT ?? '3000', 10);

  try {
    await runMigrations();
    await seedIfNeeded();
  } catch (err) {
    console.error('Startup initialization failed:', err);
    process.exit(1);
  }

  const app = await buildApp();

  await app.listen({ port, host: '0.0.0.0' });
  console.log(`Mach1 API running on port ${port}`);
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
