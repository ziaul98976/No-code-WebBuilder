import { Migration } from '@mikro-orm/migrations';

export class Migration20260211093453 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table "no_code"."projects" drop constraint "projects_name_owner_id_unique";`);

    this.addSql(`alter table "no_code"."projects" add constraint "projects_name_owner_id_deleted_at_unique" unique ("name", "owner_id", "deleted_at");`);

    this.addSql(`alter table "no_code"."sites" drop constraint "sites_name_project_id_unique";`);

    this.addSql(`alter table "no_code"."sites" add constraint "sites_name_project_id_deleted_at_unique" unique ("name", "project_id", "deleted_at");`);

    this.addSql(`alter table "no_code"."pages" drop constraint "pages_slug_site_id_unique";`);

    this.addSql(`alter table "no_code"."pages" add constraint "pages_slug_site_id_deleted_at_unique" unique ("slug", "site_id", "deleted_at");`);

    this.addSql(`alter table "no_code"."domains" drop constraint "domains_domain_name_unique";`);

    this.addSql(`alter table "no_code"."domains" add constraint "domains_domain_name_deleted_at_unique" unique ("domain_name", "deleted_at");`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table "no_code"."projects" drop constraint "projects_name_owner_id_deleted_at_unique";`);

    this.addSql(`alter table "no_code"."projects" add constraint "projects_name_owner_id_unique" unique ("name", "owner_id");`);

    this.addSql(`alter table "no_code"."sites" drop constraint "sites_name_project_id_deleted_at_unique";`);

    this.addSql(`alter table "no_code"."sites" add constraint "sites_name_project_id_unique" unique ("name", "project_id");`);

    this.addSql(`alter table "no_code"."pages" drop constraint "pages_slug_site_id_deleted_at_unique";`);

    this.addSql(`alter table "no_code"."pages" add constraint "pages_slug_site_id_unique" unique ("slug", "site_id");`);

    this.addSql(`alter table "no_code"."domains" drop constraint "domains_domain_name_deleted_at_unique";`);

    this.addSql(`alter table "no_code"."domains" add constraint "domains_domain_name_unique" unique ("domain_name");`);
  }

}
