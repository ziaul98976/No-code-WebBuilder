import { Migration } from "@mikro-orm/migrations";

export class Migration20260213104016 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "no_code"."components_registry" alter column "category" type varchar(255) using ("category"::varchar(255));`);
    this.addSql(`alter table "no_code"."components_registry" alter column "category" drop not null;`);
    this.addSql(`alter table "no_code"."components_registry" alter column "self_closing" type boolean using ("self_closing"::boolean);`);
    this.addSql(`alter table "no_code"."components_registry" alter column "self_closing" drop not null;`);
    this.addSql(`alter table "no_code"."components_registry" alter column "inner_text_allowed" type boolean using ("inner_text_allowed"::boolean);`);
    this.addSql(`alter table "no_code"."components_registry" alter column "inner_text_allowed" drop not null;`);
    this.addSql(`alter table "no_code"."components_registry" drop column "default_htmlprops";`);
    this.addSql(`alter table "no_code"."components_registry" drop column "default_cssprops";`);
    this.addSql(`alter table "no_code"."components_registry" drop column "config_schema";`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."components_registry" add column "default_htmlprops" jsonb not null, add column "default_cssprops" jsonb not null, add column "config_schema" jsonb not null;`);
    this.addSql(`alter table "no_code"."components_registry" alter column "category" type varchar(255) using ("category"::varchar(255));`);
    this.addSql(`alter table "no_code"."components_registry" alter column "category" set not null;`);
    this.addSql(`alter table "no_code"."components_registry" alter column "self_closing" type boolean using ("self_closing"::boolean);`);
    this.addSql(`alter table "no_code"."components_registry" alter column "self_closing" set not null;`);
    this.addSql(`alter table "no_code"."components_registry" alter column "inner_text_allowed" type boolean using ("inner_text_allowed"::boolean);`);
    this.addSql(`alter table "no_code"."components_registry" alter column "inner_text_allowed" set not null;`);
  }

}
