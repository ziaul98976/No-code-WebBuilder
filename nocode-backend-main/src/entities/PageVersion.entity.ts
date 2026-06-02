import { Entity, PrimaryKey, Property, ManyToOne, Filter } from "@mikro-orm/postgresql";
import type { Page } from "../entities/Page.entity.js";
import type { User } from "../entities/User.entity.js";

@Entity({ tableName: "page_versions" })
@Filter({
  name: "isDeletedFilter",
  cond: { deletedAt: null },
  default: true
})
export class PageVersion {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @ManyToOne({ entity: "Page", inversedBy: "versions" })
  page!: Page;

  @Property()
  versionNumber!: number;

  @Property({ type: "json" })
  schemaSnapshot!: object;

  @ManyToOne({ entity: "User" })
  createdBy!: User;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: PageVersion) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;

  @Property({ nullable: true, default: null })
  deletedAt?: Date;
}
