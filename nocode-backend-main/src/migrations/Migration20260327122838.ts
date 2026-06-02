import { Migration } from '@mikro-orm/migrations';

export class Migration20260327122838 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "no_code"."sites" add column "breakpoints" jsonb not null default '{"mobile": 576, "tablet": 768, "desktop": 992}';`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."sites" drop column "breakpoints";`);
  }

}
