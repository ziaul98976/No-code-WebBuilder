import { Migration } from '@mikro-orm/migrations';

export class Migration20260212051444 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "no_code"."projects" drop constraint "projects_name_owner_id_deleted_at_unique";`);

    this.addSql(`create unique index "projects_name_owner_id_unique" on "no_code"."projects" ("name", "owner_id") where deleted_at is null;`);

    this.addSql(`alter table "no_code"."sites" drop constraint "sites_name_project_id_deleted_at_unique";`);

    this.addSql(`create unique index "sites_name_project_id_unique" on "no_code"."sites" ("name", "project_id") where deleted_at is null;`);

    this.addSql(`alter table "no_code"."pages" drop constraint "pages_slug_site_id_deleted_at_unique";`);

    this.addSql(`create unique index "pages_slug_site_id_unique" on "no_code"."pages" ("slug", "site_id") where deleted_at is null;`);

    this.addSql(`alter table "no_code"."domains" drop constraint "domains_domain_name_deleted_at_unique";`);

    this.addSql(`create unique index "domains_domain_name_unique" on "no_code"."domains" ("domain_name") where deleted_at is null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop index "no_code"."projects_name_owner_id_unique";`);

    this.addSql(`alter table "no_code"."projects" add constraint "projects_name_owner_id_deleted_at_unique" unique ("name", "owner_id", "deleted_at");`);

    this.addSql(`drop index "no_code"."sites_name_project_id_unique";`);

    this.addSql(`alter table "no_code"."sites" add constraint "sites_name_project_id_deleted_at_unique" unique ("name", "project_id", "deleted_at");`);

    this.addSql(`drop index "no_code"."pages_slug_site_id_unique";`);

    this.addSql(`alter table "no_code"."pages" add constraint "pages_slug_site_id_deleted_at_unique" unique ("slug", "site_id", "deleted_at");`);

    this.addSql(`drop index "no_code"."domains_domain_name_unique";`);

    this.addSql(`alter table "no_code"."domains" add constraint "domains_domain_name_deleted_at_unique" unique ("domain_name", "deleted_at");`);
  }

}
