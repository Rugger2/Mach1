import { eq, sql } from 'drizzle-orm';
import { getDb } from '../../db/client.js';
import { adConnectionConfigs, adSyncLogs } from '../../db/schema/ad-connections.js';
import { parsePagination, paginatedResponse } from '../../shared/pagination.js';
import type { NewAdConnectionConfig } from '../../db/schema/ad-connections.js';

export async function listAdConnections(query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;
  const [data, countResult] = await Promise.all([
    db.select().from(adConnectionConfigs).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(adConnectionConfigs),
  ]);
  return paginatedResponse(data, Number(countResult[0].count), pagination);
}

export async function createAdConnection(data: Omit<NewAdConnectionConfig, 'configId' | 'createdAt' | 'updatedAt'>) {
  const db = getDb();
  const result = await db.insert(adConnectionConfigs).values(data).returning();
  return result[0];
}

export async function updateAdConnection(configId: string, data: Partial<NewAdConnectionConfig>) {
  const db = getDb();
  const result = await db.update(adConnectionConfigs)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(adConnectionConfigs.configId, configId))
    .returning();
  return result[0] ?? null;
}

export async function testAdConnection(_configId: string) {
  return { status: 'ok' };
}

export async function triggerAdSync(configId: string) {
  const db = getDb();
  const result = await db.insert(adSyncLogs).values({
    configId,
    syncDirection: 'outbound',
    recordsSynced: 0,
    conflictsDetected: 0,
    conflictsResolved: 0,
    completedAt: new Date(),
  }).returning();
  return result[0];
}

export async function getAdSyncLogs(configId: string, query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;
  const [data, countResult] = await Promise.all([
    db.select().from(adSyncLogs).where(eq(adSyncLogs.configId, configId)).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(adSyncLogs).where(eq(adSyncLogs.configId, configId)),
  ]);
  return paginatedResponse(data, Number(countResult[0].count), pagination);
}

export async function getAdConflicts(_configId: string) {
  // Stub: return empty conflicts list
  return { data: [], total: 0, page: 1, limit: 20 };
}
