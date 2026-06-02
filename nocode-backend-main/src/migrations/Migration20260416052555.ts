import { Migration } from '@mikro-orm/migrations';

export class Migration20260416052555 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "no_code"."tp_collection" drop constraint "tp_collection_project_id_foreign";`);

    this.addSql(`alter table "no_code"."tp_collection" rename column "project_id" to "db_id";`);
    this.addSql(`alter table "no_code"."tp_collection" add constraint "tp_collection_db_id_foreign" foreign key ("db_id") references "no_code"."tenants_db" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."tp_collection" drop constraint "tp_collection_db_id_foreign";`);

    this.addSql(`alter table "no_code"."tp_collection" rename column "db_id" to "project_id";`);
    this.addSql(`alter table "no_code"."tp_collection" add constraint "tp_collection_project_id_foreign" foreign key ("project_id") references "no_code"."projects" ("id") on update cascade on delete no action;`);
  }

}
