import { Migration } from '@mikro-orm/migrations';

export class Migration20260210075047 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create schema if not exists "no_code";`);
    this.addSql(`create table "no_code"."components_registry" ("id" uuid not null, "name" varchar(255) not null, "category" varchar(255) not null, "html_tag" varchar(255) not null, "self_closing" boolean not null, "inner_text_allowed" boolean not null, "html_attributes" jsonb not null, "css_styles" jsonb not null, "default_htmlprops" jsonb not null, "default_cssprops" jsonb not null, "default_inner_text" varchar(255) null, "config_schema" jsonb not null, "preview_image" varchar(255) null, "is_active" boolean not null default true, "version" varchar(255) not null, "created_at" timestamptz not null, "updated_at" timestamptz null, "deleted_at" timestamptz null, constraint "components_registry_pkey" primary key ("id"));`);
    this.addSql(`alter table "no_code"."components_registry" add constraint "components_registry_name_unique" unique ("name");`);

    this.addSql(`create table "no_code"."projects" ("id" uuid not null, "name" varchar(255) not null, "owner_id" text not null, "created_at" timestamptz not null, "updated_at" timestamptz null, "deleted_at" timestamptz null, constraint "projects_pkey" primary key ("id"));`);
    this.addSql(`alter table "no_code"."projects" add constraint "projects_name_owner_id_unique" unique ("name", "owner_id");`);

    this.addSql(`create table "no_code"."sites" ("id" uuid not null, "name" varchar(255) not null, "subdomain" varchar(255) not null, "is_published" boolean not null default false, "project_id" uuid not null, "created_at" timestamptz not null, "updated_at" timestamptz null, "deleted_at" timestamptz null, constraint "sites_pkey" primary key ("id"));`);
    this.addSql(`alter table "no_code"."sites" add constraint "sites_subdomain_unique" unique ("subdomain");`);
    this.addSql(`alter table "no_code"."sites" add constraint "sites_name_project_id_unique" unique ("name", "project_id");`);

    this.addSql(`create table "no_code"."pages" ("id" uuid not null, "title" varchar(255) not null, "slug" varchar(255) not null, "url" varchar(255) not null, "is_home" boolean not null default false, "site_id" uuid not null, "published_version_id" varchar(255) null, "created_at" timestamptz not null, "updated_at" timestamptz null, "deleted_at" timestamptz null, constraint "pages_pkey" primary key ("id"));`);
    this.addSql(`alter table "no_code"."pages" add constraint "pages_slug_site_id_unique" unique ("slug", "site_id");`);

    this.addSql(`create table "no_code"."page_schemas" ("id" uuid not null, "page_id" uuid not null, "schema_json" jsonb not null, "created_at" timestamptz not null, "updated_at" timestamptz null, "deleted_at" timestamptz null, constraint "page_schemas_pkey" primary key ("id"));`);
    this.addSql(`alter table "no_code"."page_schemas" add constraint "page_schemas_page_id_unique" unique ("page_id");`);

    this.addSql(`create table "no_code"."domains" ("id" uuid not null, "domain_name" varchar(255) not null, "verified" boolean not null default false, "ssl_enabled" boolean not null default false, "site_id" uuid not null, "created_at" timestamptz not null, "updated_at" timestamptz null, "deleted_at" timestamptz null, constraint "domains_pkey" primary key ("id"));`);
    this.addSql(`alter table "no_code"."domains" add constraint "domains_domain_name_unique" unique ("domain_name");`);

    this.addSql(`create table "no_code"."page_versions" ("id" uuid not null, "page_id" uuid not null, "version_number" int not null, "schema_snapshot" jsonb not null, "created_by_id" text not null, "created_at" timestamptz not null, "updated_at" timestamptz null, "deleted_at" timestamptz null, constraint "page_versions_pkey" primary key ("id"));`);

    this.addSql(`alter table "no_code"."projects" add constraint "projects_owner_id_foreign" foreign key ("owner_id") references "better_auth"."user" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."sites" add constraint "sites_project_id_foreign" foreign key ("project_id") references "no_code"."projects" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."pages" add constraint "pages_site_id_foreign" foreign key ("site_id") references "no_code"."sites" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."page_schemas" add constraint "page_schemas_page_id_foreign" foreign key ("page_id") references "no_code"."pages" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."domains" add constraint "domains_site_id_foreign" foreign key ("site_id") references "no_code"."sites" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."page_versions" add constraint "page_versions_page_id_foreign" foreign key ("page_id") references "no_code"."pages" ("id") on update cascade;`);
    this.addSql(`alter table "no_code"."page_versions" add constraint "page_versions_created_by_id_foreign" foreign key ("created_by_id") references "better_auth"."user" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`create schema if not exists "net";`);
    this.addSql(`create table "net"."_http_response" ("id" int8 null, "status_code" int4 null, "content_type" text null, "headers" jsonb null, "content" text null, "timed_out" bool null, "error_msg" text null, "created" timestamptz(6) not null default now());`);
    this.addSql(`create index "_http_response_created_idx" on "net"."_http_response" ("created");`);

    this.addSql(`create table "net"."http_request_queue" ("id" bigserial, "method" text not null, "url" text not null, "headers" jsonb null, "body" bytea null, "timeout_milliseconds" int4 not null);`);
  }

}
