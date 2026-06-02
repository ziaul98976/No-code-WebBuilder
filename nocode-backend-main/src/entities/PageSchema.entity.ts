import { Entity, PrimaryKey, Property, OneToOne, Filter } from "@mikro-orm/postgresql";
import type { Page } from "../entities/Page.entity.js";

@Entity({tableName: "page_schemas"})
@Filter({
  name: "isDeletedFilter",
  cond: { deletedAt: null },
  default: true
})
export class PageSchema {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @OneToOne({ entity: "Page", inversedBy: "schema" })
  page!: Page;

  @Property({ type: "json" })
  schemaJson!: object;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: PageSchema) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;

  @Property({ nullable: true, default: null })
  deletedAt?: Date;
}
