-- =============================================================================
-- RECONSTRUCTED DATABASE SCHEMA
-- No-Code Platform – PostgreSQL (schema: no_code)
-- Generated from 17 migration files (Migration20260210 → Migration20260429)
-- Run this entire file against a fresh database to recreate the schema.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 0. SCHEMA
-- ---------------------------------------------------------------------------
CREATE SCHEMA IF NOT EXISTS "no_code";

-- ---------------------------------------------------------------------------
-- 1. MIGRATION TRACKING TABLE (MikroORM)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS "no_code"."mikro_orm_migrations" (
  "id"         serial       NOT NULL,
  "name"       varchar(255) NULL,
  "executed_at" timestamptz NULL DEFAULT now(),
  CONSTRAINT "mikro_orm_migrations_pkey" PRIMARY KEY ("id")
);

-- ---------------------------------------------------------------------------
-- 2. USERS  (auth table – owned by this app, replaces the old better_auth.user)
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."users" (
  "id"             uuid         NOT NULL DEFAULT gen_random_uuid(),
  "name"           varchar(255) NOT NULL,
  "email"          varchar(255) NOT NULL,
  "email_verified" boolean      NOT NULL DEFAULT false,
  "image"          varchar(255) NULL,
  "created_at"     timestamptz  NOT NULL,
  "updated_at"     timestamptz  NULL,
  "deleted_at"     timestamptz  NULL,
  CONSTRAINT "users_pkey"         PRIMARY KEY ("id"),
  CONSTRAINT "users_email_unique" UNIQUE      ("email")
);

-- ---------------------------------------------------------------------------
-- 3. ACCOUNTS  (auth – one per provider per user)
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."accounts" (
  "id"            uuid         NOT NULL DEFAULT gen_random_uuid(),
  "account_id"    uuid         NOT NULL,
  "provider_id"   varchar(255) NOT NULL,
  "user_id"       uuid         NOT NULL,
  "password_hash" varchar(255) NULL,
  "created_at"    timestamptz  NOT NULL,
  "updated_at"    timestamptz  NULL,
  "deleted_at"    timestamptz  NULL,
  CONSTRAINT "accounts_pkey"           PRIMARY KEY ("id"),
  CONSTRAINT "accounts_account_id_unique" UNIQUE  ("account_id"),
  CONSTRAINT "accounts_user_id_foreign" FOREIGN KEY ("user_id")
      REFERENCES "no_code"."users" ("id") ON UPDATE CASCADE
);

-- ---------------------------------------------------------------------------
-- 4. SESSIONS
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."sessions" (
  "id"         uuid         NOT NULL DEFAULT gen_random_uuid(),
  "token"      varchar(255) NOT NULL,
  "expires_at" timestamptz  NOT NULL,
  "ip_address" varchar(255) NULL,
  "user_agent" varchar(255) NULL,
  "account_id" uuid         NOT NULL,
  "user_id"    uuid         NOT NULL,
  "created_at" timestamptz  NOT NULL,
  "updated_at" timestamptz  NULL,
  CONSTRAINT "sessions_pkey"         PRIMARY KEY ("id"),
  CONSTRAINT "sessions_token_unique" UNIQUE      ("token"),
  CONSTRAINT "sessions_account_id_foreign" FOREIGN KEY ("account_id")
      REFERENCES "no_code"."accounts" ("id") ON UPDATE CASCADE,
  CONSTRAINT "sessions_user_id_foreign"    FOREIGN KEY ("user_id")
      REFERENCES "no_code"."users"    ("id") ON UPDATE CASCADE
);

CREATE INDEX "sessions_token_index" ON "no_code"."sessions" ("token");

-- ---------------------------------------------------------------------------
-- 5. COMPONENTS REGISTRY  (global library of available HTML/UI components)
--    Final shape after migrations 1, 3, 8, 9
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."components_registry" (
  "id"                  uuid         NOT NULL DEFAULT gen_random_uuid(),
  "name"                varchar(255) NOT NULL,
  "category"            varchar(255) NULL,           -- nullable after mig-8
  "html_tag"            varchar(255) NOT NULL,
  "self_closing"        boolean      NULL,            -- nullable after mig-8
  "inner_text_allowed"  boolean      NULL,            -- nullable after mig-8
  "html_attributes"     jsonb        NOT NULL,
  "css_styles"          jsonb        NOT NULL,
  -- "default_htmlprops", "default_cssprops", "config_schema" REMOVED in mig-8
  "default_inner_text"  varchar(255) NULL,
  "preview_image"       varchar(255) NULL,
  "is_active"           boolean      NOT NULL DEFAULT true,
  "version"             varchar(255) NULL,            -- nullable after mig-9
  "created_at"          timestamptz  NOT NULL,
  "updated_at"          timestamptz  NULL,
  "deleted_at"          timestamptz  NULL,
  CONSTRAINT "components_registry_pkey" PRIMARY KEY ("id")
);

-- Soft-delete-aware unique on name (mig-4)
CREATE UNIQUE INDEX "components_registry_name_unique"
    ON "no_code"."components_registry" ("name")
    WHERE deleted_at IS NULL;

-- ---------------------------------------------------------------------------
-- 6. TEMPLATE REGISTRIES  (page/section layout templates)
--    Added in mig-10; column renamed schema→children in mig-11
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."template_registries" (
  "id"            uuid         NOT NULL DEFAULT gen_random_uuid(),
  "name"          varchar(255) NOT NULL,
  "category"      varchar(255) NULL,
  "children"      jsonb        NOT NULL,   -- was "schema" before mig-11
  "preview_image" varchar(255) NULL,
  "is_active"     boolean      NOT NULL DEFAULT true,
  "version"       varchar(255) NULL,
  "created_at"    timestamptz  NOT NULL,
  "updated_at"    timestamptz  NULL,
  "deleted_at"    timestamptz  NULL,
  CONSTRAINT "template_registries_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "template_registries_name_unique"
    ON "no_code"."template_registries" ("name")
    WHERE deleted_at IS NULL;

-- ---------------------------------------------------------------------------
-- 7. PROJECTS  (top-level container owned by a user)
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."projects" (
  "id"         uuid         NOT NULL DEFAULT gen_random_uuid(),
  "name"       varchar(255) NOT NULL,
  "owner_id"   uuid         NOT NULL,
  "created_at" timestamptz  NOT NULL,
  "updated_at" timestamptz  NULL,
  "deleted_at" timestamptz  NULL,
  CONSTRAINT "projects_pkey"             PRIMARY KEY ("id"),
  CONSTRAINT "projects_owner_id_foreign" FOREIGN KEY ("owner_id")
      REFERENCES "no_code"."users" ("id") ON UPDATE CASCADE
);

-- Soft-delete-aware composite unique: one name per owner while not deleted (mig-4)
CREATE UNIQUE INDEX "projects_name_owner_id_unique"
    ON "no_code"."projects" ("name", "owner_id")
    WHERE deleted_at IS NULL;

-- ---------------------------------------------------------------------------
-- 8. TENANTS DB  (one optional external/internal DB per project)
--    Added in mig-14
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."tenants_db" (
  "id"             uuid         NOT NULL DEFAULT gen_random_uuid(),
  "provider"       text         NOT NULL DEFAULT 'platform'
                       CHECK ("provider" IN ('platform', 'user')),
  "dbname"         varchar(255) NOT NULL,
  "connection_uri" varchar(255) NULL,
  "project_id"     uuid         NOT NULL,
  "created_at"     timestamptz  NOT NULL,
  "updated_at"     timestamptz  NULL,
  CONSTRAINT "tenants_db_pkey"              PRIMARY KEY ("id"),
  CONSTRAINT "tenants_db_dbname_unique"     UNIQUE ("dbname"),
  CONSTRAINT "tenants_db_project_id_unique" UNIQUE ("project_id"),
  CONSTRAINT "tenants_db_project_id_foreign" FOREIGN KEY ("project_id")
      REFERENCES "no_code"."projects" ("id") ON UPDATE CASCADE
);

-- ---------------------------------------------------------------------------
-- 9. SITES  (a project can have multiple sites / sub-sites)
--    Adds breakpoints (mig-13) and dynamic_content (mig-15)
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."sites" (
  "id"              uuid         NOT NULL DEFAULT gen_random_uuid(),
  "name"            varchar(255) NOT NULL,
  "subdomain"       varchar(255) NOT NULL,
  "is_published"    boolean      NOT NULL DEFAULT false,
  "dynamic_content" boolean      NOT NULL DEFAULT false,   -- added mig-15
  "project_id"      uuid         NOT NULL,
  "breakpoints"     jsonb        NOT NULL
                        DEFAULT '{"mobile": 576, "tablet": 768, "desktop": 992}',  -- added mig-13
  "created_at"      timestamptz  NOT NULL,
  "updated_at"      timestamptz  NULL,
  "deleted_at"      timestamptz  NULL,
  CONSTRAINT "sites_pkey"              PRIMARY KEY ("id"),
  CONSTRAINT "sites_subdomain_unique"  UNIQUE ("subdomain"),
  CONSTRAINT "sites_project_id_foreign" FOREIGN KEY ("project_id")
      REFERENCES "no_code"."projects" ("id") ON UPDATE CASCADE
);

-- Soft-delete-aware composite unique: one name per project (mig-4)
CREATE UNIQUE INDEX "sites_name_project_id_unique"
    ON "no_code"."sites" ("name", "project_id")
    WHERE deleted_at IS NULL;

-- ---------------------------------------------------------------------------
-- 10. PAGES  (each site has multiple pages)
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."pages" (
  "id"                  uuid         NOT NULL DEFAULT gen_random_uuid(),
  "title"               varchar(255) NOT NULL,
  "slug"                varchar(255) NOT NULL,
  "url"                 varchar(255) NOT NULL,
  "is_home"             boolean      NOT NULL DEFAULT false,
  "site_id"             uuid         NOT NULL,
  "published_version_id" varchar(255) NULL,
  "created_at"          timestamptz  NOT NULL,
  "updated_at"          timestamptz  NULL,
  "deleted_at"          timestamptz  NULL,
  CONSTRAINT "pages_pkey"           PRIMARY KEY ("id"),
  CONSTRAINT "pages_site_id_foreign" FOREIGN KEY ("site_id")
      REFERENCES "no_code"."sites" ("id") ON UPDATE CASCADE
);

-- Soft-delete-aware composite unique: one slug per site (mig-4)
CREATE UNIQUE INDEX "pages_slug_site_id_unique"
    ON "no_code"."pages" ("slug", "site_id")
    WHERE deleted_at IS NULL;

-- Only one home page per site (mig-5)
CREATE UNIQUE INDEX "pages_site_id_is_home_index"
    ON "no_code"."pages" ("site_id", "is_home")
    WHERE deleted_at IS NULL AND is_home IS TRUE;

-- ---------------------------------------------------------------------------
-- 11. PAGE SCHEMAS  (live/current schema JSON for a page – 1-to-1 with pages)
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."page_schemas" (
  "id"          uuid        NOT NULL DEFAULT gen_random_uuid(),
  "page_id"     uuid        NOT NULL,
  "schema_json" jsonb       NOT NULL,
  "created_at"  timestamptz NOT NULL,
  "updated_at"  timestamptz NULL,
  "deleted_at"  timestamptz NULL,
  CONSTRAINT "page_schemas_pkey"           PRIMARY KEY ("id"),
  CONSTRAINT "page_schemas_page_id_unique" UNIQUE ("page_id"),
  CONSTRAINT "page_schemas_page_id_foreign" FOREIGN KEY ("page_id")
      REFERENCES "no_code"."pages" ("id") ON UPDATE CASCADE
);

-- ---------------------------------------------------------------------------
-- 12. PAGE VERSIONS  (snapshot history for pages)
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."page_versions" (
  "id"              uuid        NOT NULL DEFAULT gen_random_uuid(),
  "page_id"         uuid        NOT NULL,
  "version_number"  int         NOT NULL,
  "schema_snapshot" jsonb       NOT NULL,
  "created_by_id"   uuid        NOT NULL,
  "created_at"      timestamptz NOT NULL,
  "updated_at"      timestamptz NULL,
  "deleted_at"      timestamptz NULL,
  CONSTRAINT "page_versions_pkey"            PRIMARY KEY ("id"),
  CONSTRAINT "page_versions_page_id_foreign" FOREIGN KEY ("page_id")
      REFERENCES "no_code"."pages" ("id") ON UPDATE CASCADE,
  CONSTRAINT "page_versions_created_by_id_foreign" FOREIGN KEY ("created_by_id")
      REFERENCES "no_code"."users" ("id") ON UPDATE CASCADE
);

-- ---------------------------------------------------------------------------
-- 13. DOMAINS  (custom domains attached to a site)
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."domains" (
  "id"          uuid         NOT NULL DEFAULT gen_random_uuid(),
  "domain_name" varchar(255) NOT NULL,
  "verified"    boolean      NOT NULL DEFAULT false,
  "ssl_enabled" boolean      NOT NULL DEFAULT false,
  "site_id"     uuid         NOT NULL,
  "created_at"  timestamptz  NOT NULL,
  "updated_at"  timestamptz  NULL,
  "deleted_at"  timestamptz  NULL,
  CONSTRAINT "domains_pkey"           PRIMARY KEY ("id"),
  CONSTRAINT "domains_site_id_foreign" FOREIGN KEY ("site_id")
      REFERENCES "no_code"."sites" ("id") ON UPDATE CASCADE
);

-- Soft-delete-aware unique on domain name (mig-4)
CREATE UNIQUE INDEX "domains_domain_name_unique"
    ON "no_code"."domains" ("domain_name")
    WHERE deleted_at IS NULL;

-- ---------------------------------------------------------------------------
-- 14. IMAGE UPLOADS  (user-uploaded images stored in a bucket)
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."image_uploads" (
  "id"         uuid         NOT NULL DEFAULT gen_random_uuid(),
  "url"        varchar(255) NOT NULL,
  "owner_id"   uuid         NOT NULL,
  "created_at" timestamptz  NOT NULL,
  "updated_at" timestamptz  NULL,
  CONSTRAINT "image_uploads_pkey"       PRIMARY KEY ("id"),
  CONSTRAINT "image_uploads_url_unique" UNIQUE ("url"),
  CONSTRAINT "image_uploads_owner_id_foreign" FOREIGN KEY ("owner_id")
      REFERENCES "no_code"."users" ("id") ON UPDATE CASCADE
);

-- ---------------------------------------------------------------------------
-- 15. TP_COLLECTION  (tenant-specific data collections / tables)
--     Added mig-15; FK changed project→tenants_db in mig-16
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."tp_collection" (
  "id"                            serial       NOT NULL,
  "collection_name"               varchar(255) NOT NULL,
  "collection_schema"             jsonb        NOT NULL,
  "schema_auto_migration_strategy" varchar(255) NOT NULL DEFAULT 'auto',
  "db_id"                         uuid         NOT NULL,  -- renamed from project_id (mig-16)
  "created_at"                    timestamptz  NOT NULL,
  "updated_at"                    timestamptz  NULL,
  CONSTRAINT "tp_collection_pkey"    PRIMARY KEY ("id"),
  CONSTRAINT "tp_collection_db_id_foreign" FOREIGN KEY ("db_id")
      REFERENCES "no_code"."tenants_db" ("id") ON UPDATE CASCADE
);

-- ---------------------------------------------------------------------------
-- 16. TP_FORM  (form definitions linked to a tp_collection and a project)
--     Added mig-15; tp_collection_id made nullable in mig-17
-- ---------------------------------------------------------------------------
CREATE TABLE "no_code"."tp_form" (
  "id"               serial       NOT NULL,
  "form_type"        varchar(255) NOT NULL,
  "form_name"        varchar(255) NOT NULL,
  "form_schema"      jsonb        NOT NULL,
  "tp_collection_id" int          NULL,           -- nullable after mig-17
  "project_id"       uuid         NOT NULL,
  "created_at"       timestamptz  NOT NULL,
  "updated_at"       timestamptz  NULL,
  CONSTRAINT "tp_form_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "tp_form_tp_collection_id_unique" UNIQUE ("tp_collection_id"),
  CONSTRAINT "tp_form_tp_collection_id_foreign" FOREIGN KEY ("tp_collection_id")
      REFERENCES "no_code"."tp_collection" ("id")
      ON UPDATE CASCADE ON DELETE SET NULL,       -- SET NULL after mig-17
  CONSTRAINT "tp_form_project_id_foreign" FOREIGN KEY ("project_id")
      REFERENCES "no_code"."projects" ("id") ON UPDATE CASCADE
);

-- =============================================================================
-- END OF SCHEMA
-- =============================================================================
