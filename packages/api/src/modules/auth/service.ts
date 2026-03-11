import bcrypt from 'bcrypt';
import { eq } from 'drizzle-orm';
import { getDb } from '../../db/client.js';
import { users } from '../../db/schema/users.js';
import type { JwtPayload, Role } from '../../shared/rbac.js';

export async function validateCredentials(username: string, password: string): Promise<JwtPayload | null> {
  const db = getDb();
  const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
  const user = result[0];
  if (!user || !user.passwordHash) return null;

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;

  return {
    userId: user.userId,
    username: user.username,
    role: user.role as Role,
  };
}
