import { Migration } from '@mikro-orm/migrations';

export class Migration20260218053607 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "no_code"."template_registries" rename column "schema" to "children";`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."template_registries" rename column "children" to "schema";`);
  }

}
