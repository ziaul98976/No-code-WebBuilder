import { Migration } from '@mikro-orm/migrations';

export class Migration20260406120556 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "no_code"."tenants_db" ("id" uuid not null default gen_random_uuid(), "provider" text check ("provider" in ('platform', 'user')) not null default 'platform', "dbname" varchar(255) not null, "connection_uri" varchar(255) null, "project_id" uuid not null, "created_at" timestamptz not null, "updated_at" timestamptz null, constraint "tenants_db_pkey" primary key ("id"));`);
    this.addSql(`alter table "no_code"."tenants_db" add constraint "tenants_db_dbname_unique" unique ("dbname");`);
    this.addSql(`alter table "no_code"."tenants_db" add constraint "tenants_db_project_id_unique" unique ("project_id");`);

    this.addSql(`alter table "no_code"."tenants_db" add constraint "tenants_db_project_id_foreign" foreign key ("project_id") references "no_code"."projects" ("id") on update cascade;`);

  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."tenants_db" drop constraint "tenants_db_project_id_foreign";`);
    this.addSql(`drop table "no_code"."tenants_db";`);
  }

}
