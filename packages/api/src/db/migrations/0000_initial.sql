CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS "users" (
	"user_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"username" varchar(100) NOT NULL,
	"first_name" varchar(100) NOT NULL,
	"last_name" varchar(100) NOT NULL,
	"middle_name" varchar(100),
	"company_email" varchar(255) NOT NULL,
	"title" varchar(150),
	"display_name" varchar(255) NOT NULL,
	"secondary_email" varchar(255),
	"mobile_phone" varchar(30),
	"primary_phone" varchar(30),
	"home_phone" varchar(30),
	"street_address" varchar(255),
	"city" varchar(100),
	"state" varchar(100),
	"zip_code" varchar(20),
	"country_code" char(2),
	"postal_address" text,
	"employee_number" varchar(50),
	"organization" varchar(150),
	"division" varchar(150),
	"department" varchar(150),
	"department_id" varchar(50),
	"manager_id" uuid,
	"employee_status" varchar(20) DEFAULT 'Active' NOT NULL,
	"position_id" varchar(50),
	"position_level" varchar(50),
	"pay_type" varchar(30),
	"dir" varchar(100),
	"start_date" date,
	"source" varchar(50) DEFAULT 'manual' NOT NULL,
	"password_hash" varchar(255),
	"role" varchar(50) DEFAULT 'Read-Only' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_by" uuid,
	CONSTRAINT "users_username_unique" UNIQUE("username"),
	CONSTRAINT "users_company_email_unique" UNIQUE("company_email"),
	CONSTRAINT "users_employee_number_unique" UNIQUE("employee_number")
);

ALTER TABLE "users" ADD CONSTRAINT "users_manager_id_users_user_id_fk" FOREIGN KEY ("manager_id") REFERENCES "public"."users"("user_id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "users" ADD CONSTRAINT "users_created_by_users_user_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("user_id") ON DELETE no action ON UPDATE no action;
ALTER TABLE "users" ADD CONSTRAINT "users_updated_by_users_user_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("user_id") ON DELETE no action ON UPDATE no action;

CREATE TABLE IF NOT EXISTS "hr_connector_configs" (
	"config_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"platform_name" varchar(100) NOT NULL,
	"auth_type" varchar(20) NOT NULL,
	"credentials_ref" varchar(255),
	"base_url" varchar(500),
	"field_mapping" jsonb,
	"sync_schedule" varchar(100),
	"is_active" boolean DEFAULT true NOT NULL,
	"last_sync_at" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "hr_sync_logs" (
	"log_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"config_id" uuid NOT NULL,
	"sync_type" varchar(20) NOT NULL,
	"status" varchar(20) NOT NULL,
	"records_total" integer DEFAULT 0,
	"records_ok" integer DEFAULT 0,
	"records_failed" integer DEFAULT 0,
	"error_detail" jsonb,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp
);

ALTER TABLE "hr_sync_logs" ADD CONSTRAINT "hr_sync_logs_config_id_hr_connector_configs_config_id_fk" FOREIGN KEY ("config_id") REFERENCES "public"."hr_connector_configs"("config_id") ON DELETE no action ON UPDATE no action;

CREATE TABLE IF NOT EXISTS "applications" (
	"app_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"app_name" varchar(150) NOT NULL,
	"description" text,
	"status" varchar(20) DEFAULT 'Active' NOT NULL,
	"property" varchar(100),
	"fulfiller" varchar(150),
	"sso_type" varchar(20),
	"created_date" timestamp DEFAULT now() NOT NULL,
	"created_by" uuid,
	"updated_date" timestamp DEFAULT now() NOT NULL,
	"updated_by" uuid
);

CREATE TABLE IF NOT EXISTS "app_sso_configs" (
	"sso_config_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"app_id" uuid NOT NULL,
	"sso_type" varchar(20) NOT NULL,
	"client_id" varchar(255),
	"client_secret_ref" varchar(255),
	"redirect_uris" jsonb,
	"entity_id" varchar(255),
	"acs_url" varchar(255),
	"idp_metadata_url" varchar(255),
	"sp_certificate" text,
	"attribute_mapping" jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

ALTER TABLE "app_sso_configs" ADD CONSTRAINT "app_sso_configs_app_id_applications_app_id_fk" FOREIGN KEY ("app_id") REFERENCES "public"."applications"("app_id") ON DELETE no action ON UPDATE no action;

CREATE TABLE IF NOT EXISTS "user_app_access" (
	"access_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"app_id" uuid NOT NULL,
	"access_status" varchar(20) DEFAULT 'active' NOT NULL,
	"granted_by" varchar(50),
	"granted_at" timestamp DEFAULT now() NOT NULL,
	"revoked_at" timestamp,
	"revoked_by" varchar(50),
	"rule_id" uuid,
	"notes" text
);

ALTER TABLE "user_app_access" ADD CONSTRAINT "user_app_access_app_id_applications_app_id_fk" FOREIGN KEY ("app_id") REFERENCES "public"."applications"("app_id") ON DELETE no action ON UPDATE no action;

CREATE TABLE IF NOT EXISTS "access_rules" (
	"rule_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rule_name" varchar(150) NOT NULL,
	"trigger_event" varchar(50) NOT NULL,
	"conditions" jsonb NOT NULL,
	"actions" jsonb NOT NULL,
	"priority" integer DEFAULT 100 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"created_by" uuid,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "rule_execution_logs" (
	"log_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"rule_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"trigger_event" varchar(50) NOT NULL,
	"result" varchar(20) NOT NULL,
	"actions_taken" jsonb,
	"error_detail" jsonb,
	"executed_at" timestamp DEFAULT now() NOT NULL
);

ALTER TABLE "rule_execution_logs" ADD CONSTRAINT "rule_execution_logs_rule_id_access_rules_rule_id_fk" FOREIGN KEY ("rule_id") REFERENCES "public"."access_rules"("rule_id") ON DELETE no action ON UPDATE no action;

CREATE TABLE IF NOT EXISTS "ad_connection_configs" (
	"config_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"target_type" varchar(20) NOT NULL,
	"connection_name" varchar(100) NOT NULL,
	"host" varchar(255),
	"port" integer,
	"base_dn" varchar(255),
	"bind_user_ref" varchar(255),
	"attribute_mapping" jsonb,
	"conflict_policy" jsonb,
	"sync_schedule" varchar(50),
	"is_active" boolean DEFAULT true NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "ad_sync_logs" (
	"log_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"config_id" uuid NOT NULL,
	"sync_direction" varchar(20) NOT NULL,
	"records_synced" integer DEFAULT 0,
	"conflicts_detected" integer DEFAULT 0,
	"conflicts_resolved" integer DEFAULT 0,
	"errors" jsonb,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp
);

ALTER TABLE "ad_sync_logs" ADD CONSTRAINT "ad_sync_logs_config_id_ad_connection_configs_config_id_fk" FOREIGN KEY ("config_id") REFERENCES "public"."ad_connection_configs"("config_id") ON DELETE no action ON UPDATE no action;

CREATE TABLE IF NOT EXISTS "audit_logs" (
	"log_id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" uuid,
	"action" varchar(255) NOT NULL,
	"entity_type" varchar(100),
	"entity_id" varchar(255),
	"changes" jsonb,
	"ip_address" varchar(45),
	"created_at" timestamp DEFAULT now() NOT NULL
);
