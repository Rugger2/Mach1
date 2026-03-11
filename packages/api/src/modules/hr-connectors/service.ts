import { eq, sql } from 'drizzle-orm';
import { getDb } from '../../db/client.js';
import { hrConnectorConfigs, hrSyncLogs } from '../../db/schema/hr-connectors.js';
import { parsePagination, paginatedResponse } from '../../shared/pagination.js';
import type { NewHrConnectorConfig } from '../../db/schema/hr-connectors.js';

export async function listHrConnectors(query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;
  const [data, countResult] = await Promise.all([
    db.select().from(hrConnectorConfigs).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(hrConnectorConfigs),
  ]);
  return paginatedResponse(data, Number(countResult[0].count), pagination);
}

export async function createHrConnector(data: Omit<NewHrConnectorConfig, 'configId' | 'createdAt' | 'updatedAt'>) {
  const db = getDb();
  const result = await db.insert(hrConnectorConfigs).values(data).returning();
  return result[0];
}

export async function updateHrConnector(configId: string, data: Partial<NewHrConnectorConfig>) {
  const db = getDb();
  const result = await db.update(hrConnectorConfigs)
    .set({ ...data, updatedAt: new Date() })
    .where(eq(hrConnectorConfigs.configId, configId))
    .returning();
  return result[0] ?? null;
}

export async function deleteHrConnector(configId: string) {
  const db = getDb();
  const result = await db.delete(hrConnectorConfigs)
    .where(eq(hrConnectorConfigs.configId, configId))
    .returning();
  return result[0] ?? null;
}

export async function getHrConnectorLogs(configId: string, query: Record<string, unknown>) {
  const db = getDb();
  const pagination = parsePagination(query);
  const offset = (pagination.page - 1) * pagination.limit;
  const [data, countResult] = await Promise.all([
    db.select().from(hrSyncLogs).where(eq(hrSyncLogs.configId, configId)).limit(pagination.limit).offset(offset),
    db.select({ count: sql<number>`count(*)` }).from(hrSyncLogs).where(eq(hrSyncLogs.configId, configId)),
  ]);
  return paginatedResponse(data, Number(countResult[0].count), pagination);
}

export async function triggerSync(configId: string) {
  const db = getDb();
  // Stub: create a sync log entry
  const result = await db.insert(hrSyncLogs).values({
    configId,
    syncType: 'manual',
    status: 'success',
    recordsTotal: 0,
    recordsOk: 0,
    recordsFailed: 0,
    completedAt: new Date(),
  }).returning();
  return result[0];
}

export async function testHrConnector(_configId: string) {
  // Stub: return ok
  return { status: 'ok' };
}
