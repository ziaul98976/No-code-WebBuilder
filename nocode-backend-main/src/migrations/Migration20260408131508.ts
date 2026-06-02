import { Migration } from '@mikro-orm/migrations';

export class Migration20260408131508 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "no_code"."tp_collection" ("id" serial primary key, "collection_name" varchar(255) not null, "collection_schema" jsonb not null, "schema_auto_migration_strategy" varchar(255) not null default 'auto', "project_id" uuid not null, "created_at" timestamptz not null, "updated_at" timestamptz null);`);

    this.addSql(`create table "no_code"."tp_form" ("id" serial primary key, "form_type" varchar(255) not null, "form_name" varchar(255) not null, "form_schema" jsonb not null, "tp_collection_id" int not null, "project_id" uuid not null, "created_at" timestamptz not null, "updated_at" timestamptz null);`);
    this.addSql(`alter table "no_code"."tp_form" add constraint "tp_form_tp_collection_id_unique" unique ("tp_collection_id");`);

    this.addSql(`alter table "no_code"."tp_collection" add constraint "tp_collection_project_id_foreign" foreign key ("project_id") references "no_code"."projects" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."tp_form" add constraint "tp_form_tp_collection_id_foreign" foreign key ("tp_collection_id") references "no_code"."tp_collection" ("id") on update cascade;`);
    this.addSql(`alter table "no_code"."tp_form" add constraint "tp_form_project_id_foreign" foreign key ("project_id") references "no_code"."projects" ("id") on update cascade;`);

    this.addSql(`alter table "no_code"."sites" add column "dynamic_content" boolean not null default false;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."sites" drop column "dynamic_content";`);

    this.addSql(`alter table "no_code"."tp_form" drop constraint "tp_form_project_id_foreign";`);
    this.addSql(`alter table "no_code"."tp_form" drop constraint "tp_form_tp_collection_id_foreign";`);
    this.addSql(`alter table "no_code"."tp_collection" drop constraint "tp_collection_project_id_foreign";`);
    
    this.addSql(`drop table "no_code"."tp_form";`);

    this.addSql(`drop table "no_code"."tp_collection";`);
  }

}
