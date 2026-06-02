import { Migration } from '@mikro-orm/migrations';

export class Migration20260213055310 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "no_code"."image_uploads" ("id" uuid not null default gen_random_uuid(), "url" varchar(255) not null, "owner_id" text not null, "created_at" timestamptz not null, "updated_at" timestamptz null, constraint "image_uploads_pkey" primary key ("id"));`);

    this.addSql(`alter table "no_code"."image_uploads" add constraint "image_uploads_owner_id_foreign" foreign key ("owner_id") references "better_auth"."user" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."image_uploads" drop constraint "image_uploads_owner_id_foreign";`);

    this.addSql(`drop table "no_code"."image_uploads";`);
  }

}
