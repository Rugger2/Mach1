import { pgTable, uuid, varchar, integer, boolean, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const adConnectionConfigs = pgTable('ad_connection_configs', {
  configId: uuid('config_id').primaryKey().defaultRandom(),
  targetType: varchar('target_type', { length: 20 }).notNull(),
  connectionName: varchar('connection_name', { length: 100 }).notNull(),
  host: varchar('host', { length: 255 }),
  port: integer('port'),
  baseDn: varchar('base_dn', { length: 255 }),
  bindUserRef: varchar('bind_user_ref', { length: 255 }),
  attributeMapping: jsonb('attribute_mapping'),
  conflictPolicy: jsonb('conflict_policy'),
  syncSchedule: varchar('sync_schedule', { length: 50 }),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const adSyncLogs = pgTable('ad_sync_logs', {
  logId: uuid('log_id').primaryKey().defaultRandom(),
  configId: uuid('config_id').notNull().references(() => adConnectionConfigs.configId),
  syncDirection: varchar('sync_direction', { length: 20 }).notNull(),
  recordsSynced: integer('records_synced').default(0),
  conflictsDetected: integer('conflicts_detected').default(0),
  conflictsResolved: integer('conflicts_resolved').default(0),
  errors: jsonb('errors'),
  startedAt: timestamp('started_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
});

export type AdConnectionConfig = typeof adConnectionConfigs.$inferSelect;
export type NewAdConnectionConfig = typeof adConnectionConfigs.$inferInsert;
export type AdSyncLog = typeof adSyncLogs.$inferSelect;
export type NewAdSyncLog = typeof adSyncLogs.$inferInsert;
