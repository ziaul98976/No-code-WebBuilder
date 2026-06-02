import { Entity, ManyToOne, OneToMany, PrimaryKey, Property, Collection, Unique, Filter, OneToOne } from "@mikro-orm/postgresql";
import type { User } from "../entities/User.entity.js";
import type { Site } from "../entities/Site.entity.js";
import type { TenantsDB } from "./TenantsDB.entity.js";

@Entity({ tableName: "projects" })
@Filter({
  name: "isDeletedFilter",
  cond: { deletedAt: null },
  default: true
})
@Unique({ properties: ["name", "owner"], options: { where: { deletedAt: null } } })
export class Project {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Property()
  name!: string;

  @ManyToOne({ entity: "User", inversedBy: "projects" })
  owner!: User;

  @OneToMany({ entity: "Site", mappedBy: "project" })
  sites = new Collection<Site>(this);

  @OneToOne({ entity: "TenantsDB", mappedBy: "project", owner: false, nullable: true })
  tenantsDB?: TenantsDB;

  @OneToMany({ entity: "TpForm", mappedBy: "project" })
  tpForms = new Collection<any>(this);
  
  @Property({ onCreate: () => new Date() })
  createdAt!: Date;

  @Property({ onCreate: (entity: Project) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;

  @Property({ nullable: true, default: null })
  deletedAt?: Date;
}
