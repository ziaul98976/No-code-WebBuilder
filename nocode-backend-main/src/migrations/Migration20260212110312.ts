import { Migration } from '@mikro-orm/migrations';

export class Migration20260212110312 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create unique index "pages_site_id_is_home_index" on "no_code"."pages" ("site_id", "is_home") where deleted_at is null and is_home is true;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop index "no_code"."pages_site_id_is_home_index";`);
  }

}
