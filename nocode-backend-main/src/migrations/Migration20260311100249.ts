import { Migration } from '@mikro-orm/migrations';

export class Migration20260311100249 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "no_code"."users" ("id" uuid not null default gen_random_uuid(), "name" varchar(255) not null, "email" varchar(255) not null, "email_verified" boolean not null default false, "image" varchar(255) null, "created_at" timestamptz not null, "updated_at" timestamptz null, "deleted_at" timestamptz null, constraint "users_pkey" primary key ("id"));`);
    this.addSql(`alter table "no_code"."users" add constraint "users_email_unique" unique ("email");`);

    this.addSql(`create table "no_code"."accounts" ("id" uuid not null default gen_random_uuid(), "account_id" uuid not null, "provider_id" varchar(255) not null, "user_id" uuid not null, "password_hash" varchar(255) null, "created_at" timestamptz not null, "updated_at" timestamptz null, "deleted_at" timestamptz null, constraint "accounts_pkey" primary key ("id"));`);
    this.addSql(`alter table "no_code"."accounts" add constraint "accounts_account_id_unique" unique ("account_id");`);

    this.addSql(`create table "no_code"."sessions" ("id" uuid not null default gen_random_uuid(), "token" varchar(255) not null, "expires_at" timestamptz not null, "ip_address" varchar(255) null, "user_agent" varchar(255) null, "account_id" uuid not null, "user_id" uuid not null, "created_at" timestamptz not null, "updated_at" timestamptz null, constraint "sessions_pkey" primary key ("id"));`);
    this.addSql(`create index "sessions_token_index" on "no_code"."sessions" ("token");`);
    this.addSql(`alter table "no_code"."sessions" add constraint "sessions_token_unique" unique ("token");`);

    this.addSql(`alter table "no_code"."accounts" add constraint "accounts_user_id_foreign" foreign key ("user_id") references "no_code"."users" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."sessions" add constraint "sessions_account_id_foreign" foreign key ("account_id") references "no_code"."accounts" ("id") on update cascade;`);
    this.addSql(`alter table "no_code"."sessions" add constraint "sessions_user_id_foreign" foreign key ("user_id") references "no_code"."users" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."projects" drop constraint "projects_owner_id_foreign";`);

    this.addSql(`alter table "no_code"."page_versions" drop constraint "page_versions_created_by_id_foreign";`);

    this.addSql(`alter table "no_code"."image_uploads" drop constraint "image_uploads_owner_id_foreign";`);

    this.addSql(`alter table "no_code"."projects" alter column "owner_id" drop default;`);
    this.addSql(`alter table "no_code"."projects" alter column "owner_id" type uuid using ("owner_id"::text::uuid);`);
    this.addSql(`alter table "no_code"."projects" add constraint "projects_owner_id_foreign" foreign key ("owner_id") references "no_code"."users" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."page_versions" alter column "created_by_id" drop default;`);
    this.addSql(`alter table "no_code"."page_versions" alter column "created_by_id" type uuid using ("created_by_id"::text::uuid);`);
    this.addSql(`alter table "no_code"."page_versions" add constraint "page_versions_created_by_id_foreign" foreign key ("created_by_id") references "no_code"."users" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."image_uploads" alter column "owner_id" drop default;`);
    this.addSql(`alter table "no_code"."image_uploads" alter column "owner_id" type uuid using ("owner_id"::text::uuid);`);
    this.addSql(`alter table "no_code"."image_uploads" add constraint "image_uploads_owner_id_foreign" foreign key ("owner_id") references "no_code"."users" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`create schema if not exists "net";`);
    this.addSql(`create schema if not exists "better_auth";`);
    this.addSql(`create table "net"."_http_response" ("id" int8 null, "status_code" int4 null, "content_type" text null, "headers" jsonb null, "content" text null, "timed_out" bool null, "error_msg" text null, "created" timestamptz(6) not null default now());`);
    this.addSql(`create index "_http_response_created_idx" on "net"."_http_response" ("created");`);

    this.addSql(`create table "better_auth"."account" ("id" text not null, "accountId" text not null, "providerId" text not null, "userId" text not null, "accessToken" text null, "refreshToken" text null, "idToken" text null, "accessTokenExpiresAt" timestamptz(6) null, "refreshTokenExpiresAt" timestamptz(6) null, "scope" text null, "password" text null, "createdAt" timestamptz(6) not null default CURRENT_TIMESTAMP, "updatedAt" timestamptz(6) not null, constraint "account_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX "account_userId_idx" ON better_auth.account USING btree ("userId");`);

    this.addSql(`create table "net"."http_request_queue" ("id" bigserial, "method" text not null, "url" text not null, "headers" jsonb null, "body" bytea null, "timeout_milliseconds" int4 not null);`);

    this.addSql(`create table "better_auth"."session" ("id" text not null, "expiresAt" timestamptz(6) not null, "token" text not null, "createdAt" timestamptz(6) not null default CURRENT_TIMESTAMP, "updatedAt" timestamptz(6) not null, "ipAddress" text null, "userAgent" text null, "userId" text not null, constraint "session_pkey" primary key ("id"));`);
    this.addSql(`alter table "better_auth"."session" add constraint "session_token_key" unique ("token");`);
    this.addSql(`CREATE INDEX "session_userId_idx" ON better_auth.session USING btree ("userId");`);

    this.addSql(`create table "better_auth"."user" ("id" text not null, "name" text not null, "email" text not null, "emailVerified" bool not null, "image" text null, "createdAt" timestamptz(6) not null default CURRENT_TIMESTAMP, "updatedAt" timestamptz(6) not null default CURRENT_TIMESTAMP, constraint "user_pkey" primary key ("id"));`);
    this.addSql(`alter table "better_auth"."user" add constraint "user_email_key" unique ("email");`);

    this.addSql(`create table "better_auth"."verification" ("id" text not null, "identifier" text not null, "value" text not null, "expiresAt" timestamptz(6) not null, "createdAt" timestamptz(6) not null default CURRENT_TIMESTAMP, "updatedAt" timestamptz(6) not null default CURRENT_TIMESTAMP, constraint "verification_pkey" primary key ("id"));`);
    this.addSql(`create index "verification_identifier_idx" on "better_auth"."verification" ("identifier");`);

    this.addSql(`alter table "better_auth"."account" add constraint "account_userId_fkey" foreign key ("userId") references "better_auth"."user" ("id") on update no action on delete cascade;`);

    this.addSql(`alter table "better_auth"."session" add constraint "session_userId_fkey" foreign key ("userId") references "better_auth"."user" ("id") on update no action on delete cascade;`);

    this.addSql(`alter table "no_code"."image_uploads" alter column "owner_id" type text using ("owner_id"::text);`);

    this.addSql(`alter table "no_code"."image_uploads" drop constraint "image_uploads_owner_id_foreign";`);

    this.addSql(`alter table "no_code"."page_versions" alter column "created_by_id" type text using ("created_by_id"::text);`);

    this.addSql(`alter table "no_code"."page_versions" drop constraint "page_versions_created_by_id_foreign";`);

    this.addSql(`alter table "no_code"."projects" alter column "owner_id" type text using ("owner_id"::text);`);

    this.addSql(`alter table "no_code"."projects" drop constraint "projects_owner_id_foreign";`);

    this.addSql(`alter table "no_code"."image_uploads" alter column "owner_id" type text using ("owner_id"::text);`);
    this.addSql(`alter table "no_code"."image_uploads" add constraint "image_uploads_owner_id_foreign" foreign key ("owner_id") references "better_auth"."user" ("id") on update cascade on delete no action;`);

    this.addSql(`alter table "no_code"."page_versions" alter column "created_by_id" type text using ("created_by_id"::text);`);
    this.addSql(`alter table "no_code"."page_versions" add constraint "page_versions_created_by_id_foreign" foreign key ("created_by_id") references "better_auth"."user" ("id") on update cascade on delete no action;`);

    this.addSql(`alter table "no_code"."projects" alter column "owner_id" type text using ("owner_id"::text);`);
    this.addSql(`alter table "no_code"."projects" add constraint "projects_owner_id_foreign" foreign key ("owner_id") references "better_auth"."user" ("id") on update cascade on delete no action;`);
  }

}
