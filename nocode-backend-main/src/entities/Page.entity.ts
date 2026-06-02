import { Entity, PrimaryKey, Property, ManyToOne, OneToOne, OneToMany, Collection, Filter, Unique, Index } from "@mikro-orm/postgresql";
import type { Site } from "../entities/Site.entity.js";
import type { PageSchema } from "../entities/PageSchema.entity.js";
import type { PageVersion } from "../entities/PageVersion.entity.js";

@Entity({ tableName: "pages" })
@Filter({
  name: "isDeletedFilter",
  cond: { deletedAt: null },
  default: true
})
@Unique({ properties: ["slug", "site"], options: { where: { deletedAt: null } } })
export class Page {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Property()
  title!: string;

  @Property()
  slug!: string;

  @Property()
  url!: string;

  @Property({ default: false })
  isHome = false;

  @ManyToOne({ entity: "Site", inversedBy: "pages" })
  site!: Site;
  // do not include schema in default queries to avoid circular reference and performance issues, fetch it separately when needed
  @OneToOne({ entity: "PageSchema", mappedBy: "page", eager: false })
  schema!: PageSchema;

  @OneToMany({ entity: "PageVersion", mappedBy: "page" })
  versions = new Collection<PageVersion>(this);

  @Property({ nullable: true })
  publishedVersionId?: string;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: Page) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;

  @Property({ nullable: true, default: null })
  deletedAt?: Date;
  // unique index on site and and isHome to allow only one home page per site migration modifications are there
  @Index({ properties: ["site", "isHome"], options: { where: 'deleted_at is null and is_home is true', unique: true } })
  homePageIndex?: string;
}
