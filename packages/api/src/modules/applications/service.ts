import { eq, sql, and } from 'drizzle-orm';
import { getDb } from '../../db/client.js';
import { applications, appSsoConfigs, userAppAccess } from '../../db/schema/applications.js';
import { auditLogs } from '../../db/schema/audit.js';
import { parsePagination, paginatedResponse } from '../../shared/pagination.js';
import { eventBus } from '../../shared/event-bus.js';
import type { NewApplication, NewAppSsoConfig } from '../../db/schema/applications.js';

export async function listApplications(query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;
  const [data, countResult] = await Promise.all([
    db.select().from(applications).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(applications),
  ]);
  return paginatedResponse(data, Number(countResult[0].count), pagination);
}

export async function createApplication(data: Omit<NewApplication, 'appId' | 'createdDate' | 'updatedDate'>) {
  const db = getDb();
  const result = await db.insert(applications).values(data).returning();
  return result[0];
}

export async function getApplicationById(appId: string) {
  const db = getDb();
  const result = await db.select().from(applications).where(eq(applications.appId, appId)).limit(1);
  return result[0] ?? null;
}

export async function updateApplication(appId: string, data: Partial<NewApplication>) {
  const db = getDb();
  const result = await db.update(applications)
    .set({ ...data, updatedDate: new Date() })
    .where(eq(applications.appId, appId))
    .returning();
  return result[0] ?? null;
}

export async function deleteApplication(appId: string) {
  const db = getDb();
  const result = await db.update(applications)
    .set({ status: 'Inactive', updatedDate: new Date() })
    .where(eq(applications.appId, appId))
    .returning();
  return result[0] ?? null;
}

export async function getSsoConfig(appId: string) {
  const db = getDb();
  const result = await db.select().from(appSsoConfigs).where(eq(appSsoConfigs.appId, appId)).limit(1);
  return result[0] ?? null;
}

export async function upsertSsoConfig(appId: string, data: Omit<NewAppSsoConfig, 'ssoConfigId' | 'appId' | 'createdAt' | 'updatedAt'>) {
  const db = getDb();
  const existing = await getSsoConfig(appId);
  if (existing) {
    const result = await db.update(appSsoConfigs)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(appSsoConfigs.appId, appId))
      .returning();
    return result[0];
  }
  const result = await db.insert(appSsoConfigs).values({ ...data, appId }).returning();
  return result[0];
}

export async function listAppUsers(appId: string, query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;
  const [data, countResult] = await Promise.all([
    db.select().from(userAppAccess).where(eq(userAppAccess.appId, appId)).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(userAppAccess).where(eq(userAppAccess.appId, appId)),
  ]);
  return paginatedResponse(data, Number(countResult[0].count), pagination);
}

export async function grantAccess(appId: string, userId: string, actorId: string) {
  const db = getDb();
  // Check if already active
  const existing = await db.select().from(userAppAccess)
    .where(and(eq(userAppAccess.appId, appId), eq(userAppAccess.userId, userId), eq(userAppAccess.accessStatus, 'active')))
    .limit(1);

  if (existing.length > 0) {
    return existing[0];
  }

  const result = await db.insert(userAppAccess).values({
    userId,
    appId,
    accessStatus: 'active',
    grantedBy: 'manual',
    grantedAt: new Date(),
  }).returning();

  const access = result[0];
  eventBus.emit('access.granted', { userId, appId, accessId: access.accessId, grantedBy: actorId });
  return access;
}

export async function revokeAccess(appId: string, userId: string, actorId: string) {
  const db = getDb();
  const result = await db.update(userAppAccess)
    .set({ accessStatus: 'revoked', revokedAt: new Date(), revokedBy: actorId })
    .where(and(eq(userAppAccess.appId, appId), eq(userAppAccess.userId, userId), eq(userAppAccess.accessStatus, 'active')))
    .returning();

  if (result.length > 0) {
    const access = result[0];
    eventBus.emit('access.revoked', { userId, appId, accessId: access.accessId, revokedBy: actorId });
    return access;
  }
  return null;
}

export async function getAppAuditLog(appId: string, query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;
  const [data, countResult] = await Promise.all([
    db.select().from(auditLogs).where(eq(auditLogs.entityId, appId)).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(auditLogs).where(eq(auditLogs.entityId, appId)),
  ]);
  return paginatedResponse(data, Number(countResult[0].count), pagination);
}
