import { Migration } from '@mikro-orm/migrations';

export class Migration20260429045333 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "no_code"."tp_form" drop constraint "tp_form_tp_collection_id_foreign";`);

    this.addSql(`alter table "no_code"."tp_form" alter column "tp_collection_id" type int using ("tp_collection_id"::int);`);
    this.addSql(`alter table "no_code"."tp_form" alter column "tp_collection_id" drop not null;`);
    this.addSql(`alter table "no_code"."tp_form" add constraint "tp_form_tp_collection_id_foreign" foreign key ("tp_collection_id") references "no_code"."tp_collection" ("id") on update cascade on delete set null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."tp_form" drop constraint "tp_form_tp_collection_id_foreign";`);

    this.addSql(`alter table "no_code"."tp_form" alter column "tp_collection_id" type int4 using ("tp_collection_id"::int4);`);
    this.addSql(`alter table "no_code"."tp_form" alter column "tp_collection_id" set not null;`);
    this.addSql(`alter table "no_code"."tp_form" add constraint "tp_form_tp_collection_id_foreign" foreign key ("tp_collection_id") references "no_code"."tp_collection" ("id") on update cascade on delete no action;`);
  }

}
