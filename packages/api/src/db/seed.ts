import { Pool } from 'pg';
import { drizzle } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcrypt';
import * as schema from './schema/index.js';

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL environment variable is required');
  }

  const pool = new Pool({ connectionString: databaseUrl });
  const db = drizzle(pool, { schema });

  // Check if admin user already exists
  const existing = await db.select().from(schema.users).where(eq(schema.users.username, 'admin')).limit(1);

  if (existing.length > 0) {
    console.log('Admin user already exists, skipping seed');
    await pool.end();
    return;
  }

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

  console.log('Admin user created: username=admin, password=Admin@mach1!');
  await pool.end();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
