import { pgTable, uuid, varchar, text, timestamp, jsonb } from 'drizzle-orm/pg-core';

export const applications = pgTable('applications', {
  appId: uuid('app_id').primaryKey().defaultRandom(),
  appName: varchar('app_name', { length: 150 }).notNull(),
  description: text('description'),
  status: varchar('status', { length: 20 }).notNull().default('Active'),
  property: varchar('property', { length: 100 }),
  fulfiller: varchar('fulfiller', { length: 150 }),
  ssoType: varchar('sso_type', { length: 20 }),
  createdDate: timestamp('created_date').notNull().defaultNow(),
  createdBy: uuid('created_by'),
  updatedDate: timestamp('updated_date').notNull().defaultNow(),
  updatedBy: uuid('updated_by'),
});

export const appSsoConfigs = pgTable('app_sso_configs', {
  ssoConfigId: uuid('sso_config_id').primaryKey().defaultRandom(),
  appId: uuid('app_id').notNull().references(() => applications.appId),
  ssoType: varchar('sso_type', { length: 20 }).notNull(),
  clientId: varchar('client_id', { length: 255 }),
  clientSecretRef: varchar('client_secret_ref', { length: 255 }),
  redirectUris: jsonb('redirect_uris'),
  entityId: varchar('entity_id', { length: 255 }),
  acsUrl: varchar('acs_url', { length: 255 }),
  idpMetadataUrl: varchar('idp_metadata_url', { length: 255 }),
  spCertificate: text('sp_certificate'),
  attributeMapping: jsonb('attribute_mapping'),
  createdAt: timestamp('created_at').notNull().defaultNow(),
  updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const userAppAccess = pgTable('user_app_access', {
  accessId: uuid('access_id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull(),
  appId: uuid('app_id').notNull().references(() => applications.appId),
  accessStatus: varchar('access_status', { length: 20 }).notNull().default('active'),
  grantedBy: varchar('granted_by', { length: 50 }),
  grantedAt: timestamp('granted_at').notNull().defaultNow(),
  revokedAt: timestamp('revoked_at'),
  revokedBy: varchar('revoked_by', { length: 50 }),
  ruleId: uuid('rule_id'),
  notes: text('notes'),
});

export type Application = typeof applications.$inferSelect;
export type NewApplication = typeof applications.$inferInsert;
export type AppSsoConfig = typeof appSsoConfigs.$inferSelect;
export type NewAppSsoConfig = typeof appSsoConfigs.$inferInsert;
export type UserAppAccess = typeof userAppAccess.$inferSelect;
export type NewUserAppAccess = typeof userAppAccess.$inferInsert;
