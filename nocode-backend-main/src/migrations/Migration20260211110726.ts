import { Migration } from '@mikro-orm/migrations';

export class Migration20260211110726 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "no_code"."components_registry" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."components_registry" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "no_code"."components_registry" alter column "id" set default gen_random_uuid();`);

    this.addSql(`alter table "no_code"."projects" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."projects" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "no_code"."projects" alter column "id" set default gen_random_uuid();`);

    this.addSql(`alter table "no_code"."sites" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."sites" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "no_code"."sites" alter column "id" set default gen_random_uuid();`);

    this.addSql(`alter table "no_code"."pages" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."pages" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "no_code"."pages" alter column "id" set default gen_random_uuid();`);

    this.addSql(`alter table "no_code"."page_schemas" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."page_schemas" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "no_code"."page_schemas" alter column "id" set default gen_random_uuid();`);

    this.addSql(`alter table "no_code"."domains" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."domains" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "no_code"."domains" alter column "id" set default gen_random_uuid();`);

    this.addSql(`alter table "no_code"."page_versions" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."page_versions" alter column "id" type uuid using ("id"::text::uuid);`);
    this.addSql(`alter table "no_code"."page_versions" alter column "id" set default gen_random_uuid();`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."components_registry" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."components_registry" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."components_registry" alter column "id" type uuid using ("id"::text::uuid);`);

    this.addSql(`alter table "no_code"."projects" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."projects" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."projects" alter column "id" type uuid using ("id"::text::uuid);`);

    this.addSql(`alter table "no_code"."sites" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."sites" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."sites" alter column "id" type uuid using ("id"::text::uuid);`);

    this.addSql(`alter table "no_code"."pages" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."pages" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."pages" alter column "id" type uuid using ("id"::text::uuid);`);

    this.addSql(`alter table "no_code"."page_schemas" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."page_schemas" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."page_schemas" alter column "id" type uuid using ("id"::text::uuid);`);

    this.addSql(`alter table "no_code"."domains" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."domains" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."domains" alter column "id" type uuid using ("id"::text::uuid);`);

    this.addSql(`alter table "no_code"."page_versions" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."page_versions" alter column "id" drop default;`);
    this.addSql(`alter table "no_code"."page_versions" alter column "id" type uuid using ("id"::text::uuid);`);
  }

}
