import { Migration } from '@mikro-orm/migrations';

export class Migration20260218050151 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "no_code"."template_registries" ("id" uuid not null default gen_random_uuid(), "name" varchar(255) not null, "category" varchar(255) null, "schema" jsonb not null, "preview_image" varchar(255) null, "is_active" boolean not null default true, "version" varchar(255) null, "created_at" timestamptz not null, "updated_at" timestamptz null, "deleted_at" timestamptz null, constraint "template_registries_pkey" primary key ("id"));`);
    this.addSql(`create unique index "template_registries_name_unique" on "no_code"."template_registries" ("name") where deleted_at is null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop index "no_code"."template_registries_name_unique";`);
    this.addSql(`drop table "no_code"."template_registries";`);
  }

}
