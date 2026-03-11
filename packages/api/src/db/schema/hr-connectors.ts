import { pgTable, uuid, varchar, boolean, timestamp, jsonb, integer } from 'drizzle-orm/pg-core';

export const hrConnectorConfigs = pgTable('hr_connector_configs', {
  configId: uuid('config_id').primaryKey().defaultRandom(),
  platformName: varchar('platform_name', { length: 100 }).notNull(),
  authType: varchar('auth_type', { length: 20 }).notNull(),
  credentialsRef: varchar('credentials_ref', { length: 255 }),
  baseUrl: varchar('base_url', { length: 500 }),
  fieldMapping: jsonb('field_mapping'),
  syncSchedule: varchar('sync_schedule', { length: 100 }),
  isActive: boolean('is_active').notNull().default(true),
  lastSyncAt: timestamp('last_sync_at'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const hrSyncLogs = pgTable('hr_sync_logs', {
  logId: uuid('log_id').primaryKey().defaultRandom(),
  configId: uuid('config_id').notNull().references(() => hrConnectorConfigs.configId),
  syncType: varchar('sync_type', { length: 20 }).notNull(),
  status: varchar('status', { length: 20 }).notNull(),
  recordsTotal: integer('records_total').default(0),
  recordsOk: integer('records_ok').default(0),
  recordsFailed: integer('records_failed').default(0),
  errorDetail: jsonb('error_detail'),
  startedAt: timestamp('started_at').notNull().defaultNow(),
  completedAt: timestamp('completed_at'),
});

export type HrConnectorConfig = typeof hrConnectorConfigs.$inferSelect;
export type NewHrConnectorConfig = typeof hrConnectorConfigs.$inferInsert;
export type HrSyncLog = typeof hrSyncLogs.$inferSelect;
export type NewHrSyncLog = typeof hrSyncLogs.$inferInsert;
