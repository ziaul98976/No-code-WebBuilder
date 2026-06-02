import { Migration } from '@mikro-orm/migrations';

export class Migration20260213092249 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "no_code"."image_uploads" add constraint "image_uploads_url_unique" unique ("url");`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."image_uploads" drop constraint "image_uploads_url_unique";`);
  }

}
