import { pgTable, uuid, varchar, jsonb, integer, boolean, timestamp } from 'drizzle-orm/pg-core';

export const accessRules = pgTable('access_rules', {
  ruleId: uuid('rule_id').primaryKey().defaultRandom(),
  ruleName: varchar('rule_name', { length: 150 }).notNull(),
  triggerEvent: varchar('trigger_event', { length: 50 }).notNull(),
  conditions: jsonb('conditions').notNull(),
  actions: jsonb('actions').notNull(),
  priority: integer('priority').notNull().default(100),
  isActive: boolean('is_active').notNull().default(true),
  createdBy: uuid('created_by'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const ruleExecutionLogs = pgTable('rule_execution_logs', {
  logId: uuid('log_id').primaryKey().defaultRandom(),
  ruleId: uuid('rule_id').notNull().references(() => accessRules.ruleId),
  userId: uuid('user_id').notNull(),
  triggerEvent: varchar('trigger_event', { length: 50 }).notNull(),
  result: varchar('result', { length: 20 }).notNull(),
  actionsTaken: jsonb('actions_taken'),
  errorDetail: jsonb('error_detail'),
  executedAt: timestamp('executed_at').notNull().defaultNow(),
});

export type AccessRule = typeof accessRules.$inferSelect;
export type NewAccessRule = typeof accessRules.$inferInsert;
export type RuleExecutionLog = typeof ruleExecutionLogs.$inferSelect;
export type NewRuleExecutionLog = typeof ruleExecutionLogs.$inferInsert;
