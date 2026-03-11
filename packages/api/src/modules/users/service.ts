import { eq, or, ilike, sql, and, ne } from 'drizzle-orm';
import { getDb } from '../../db/client.js';
import { users, type NewUser } from '../../db/schema/users.js';
import { auditLogs } from '../../db/schema/audit.js';
import { parsePagination, paginatedResponse } from '../../shared/pagination.js';
import { eventBus } from '../../shared/event-bus.js';

export async function listUsers(query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;

  const [data, countResult] = await Promise.all([
    db.select().from(users).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(users),
  ]);

  return paginatedResponse(data, Number(countResult[0].count), pagination);
}

export async function searchUsers(q: string, query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;
  const searchTerm = `%${q}%`;

  const [data, countResult] = await Promise.all([
    db.select().from(users).where(
      or(
        ilike(users.username, searchTerm),
        ilike(users.firstName, searchTerm),
        ilike(users.lastName, searchTerm),
        ilike(users.companyEmail, searchTerm),
        ilike(users.displayName, searchTerm),
        ilike(users.department, searchTerm),
      )
    ).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(users).where(
      or(
        ilike(users.username, searchTerm),
        ilike(users.firstName, searchTerm),
        ilike(users.lastName, searchTerm),
        ilike(users.companyEmail, searchTerm),
        ilike(users.displayName, searchTerm),
        ilike(users.department, searchTerm),
      )
    ),
  ]);

  return paginatedResponse(data, Number(countResult[0].count), pagination);
}

export async function getUserById(userId: string) {
  const db = getDb();
  const result = await db.select().from(users).where(eq(users.userId, userId)).limit(1);
  return result[0] ?? null;
}

export async function createUser(data: Omit<NewUser, 'userId' | 'createdAt' | 'updatedAt'>, actorId: string) {
  const db = getDb();

  // Check for conflicts
  if (data.companyEmail) {
    const existing = await db.select({ userId: users.userId }).from(users)
      .where(eq(users.companyEmail, data.companyEmail)).limit(1);
    if (existing.length > 0) {
      const err = new Error('Conflict') as Error & { field: string; statusCode: number };
      err.field = 'company_email';
      err.statusCode = 409;
      throw err;
    }
  }

  if (data.username) {
    const existing = await db.select({ userId: users.userId }).from(users)
      .where(eq(users.username, data.username)).limit(1);
    if (existing.length > 0) {
      const err = new Error('Conflict') as Error & { field: string; statusCode: number };
      err.field = 'username';
      err.statusCode = 409;
      throw err;
    }
  }

  if (data.employeeNumber) {
    const existing = await db.select({ userId: users.userId }).from(users)
      .where(eq(users.employeeNumber, data.employeeNumber)).limit(1);
    if (existing.length > 0) {
      const err = new Error('Conflict') as Error & { field: string; statusCode: number };
      err.field = 'employee_number';
      err.statusCode = 409;
      throw err;
    }
  }

  const result = await db.insert(users).values({
    ...data,
    createdBy: actorId,
    updatedBy: actorId,
  }).returning();

  const newUser = result[0];
  eventBus.emit('user.created', { userId: newUser.userId, user: newUser as unknown as Record<string, unknown> });
  return newUser;
}

export async function updateUser(userId: string, data: Partial<NewUser>, actorId: string) {
  const db = getDb();
  const existing = await getUserById(userId);
  if (!existing) return null;

  const result = await db.update(users)
    .set({ ...data, updatedAt: new Date(), updatedBy: actorId })
    .where(eq(users.userId, userId))
    .returning();

  const updated = result[0];
  eventBus.emit('user.updated', { userId, changes: data as Record<string, unknown> });

  if (data.employeeStatus && data.employeeStatus !== existing.employeeStatus) {
    eventBus.emit('user.status.changed', {
      userId,
      previousStatus: existing.employeeStatus,
      newStatus: data.employeeStatus,
    });

    if (data.employeeStatus === 'Terminated') {
      eventBus.emit('user.deactivated', { userId });
    }
  }

  return updated;
}

export async function deleteUser(userId: string, actorId: string) {
  const db = getDb();
  const existing = await getUserById(userId);
  if (!existing) return null;

  const result = await db.update(users)
    .set({ employeeStatus: 'Terminated', updatedAt: new Date(), updatedBy: actorId })
    .where(eq(users.userId, userId))
    .returning();

  const updated = result[0];
  eventBus.emit('user.status.changed', {
    userId,
    previousStatus: existing.employeeStatus,
    newStatus: 'Terminated',
  });
  eventBus.emit('user.deactivated', { userId });
  return updated;
}

export async function getUserHistory(userId: string, query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;

  const [data, countResult] = await Promise.all([
    db.select().from(auditLogs)
      .where(eq(auditLogs.entityId, userId))
      .limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(auditLogs)
      .where(eq(auditLogs.entityId, userId)),
  ]);

  return paginatedResponse(data, Number(countResult[0].count), pagination);
}
