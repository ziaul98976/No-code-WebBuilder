import { Entity, PrimaryKey, Property, ManyToOne, Filter, Unique } from "@mikro-orm/postgresql";
import type { Site } from "../entities/Site.entity.js";

@Entity({ tableName: "domains" })
@Filter({
  name: "isDeletedFilter",
  cond: { deletedAt: null },
  default: true
})
@Unique({ properties: ["domainName"], options: { where: { deletedAt: null } } })
export class Domain {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Property()
  domainName!: string;

  @Property({ default: false })
  verified = false;

  @Property({ default: false })
  sslEnabled = false;

  @ManyToOne({ entity: "Site", inversedBy: "domains" })
  site!: Site;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: Domain) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;

  @Property({ nullable: true, default: null })
  deletedAt?: Date;
}
