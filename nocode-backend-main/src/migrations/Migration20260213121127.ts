import { Migration } from '@mikro-orm/migrations';

export class Migration20260213121127 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "no_code"."components_registry" alter column "version" type varchar(255) using ("version"::varchar(255));`);
    this.addSql(`alter table "no_code"."components_registry" alter column "version" drop not null;`);

  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."components_registry" alter column "version" type varchar(255) using ("version"::varchar(255));`);
    this.addSql(`alter table "no_code"."components_registry" alter column "version" set not null;`);
  }

}
