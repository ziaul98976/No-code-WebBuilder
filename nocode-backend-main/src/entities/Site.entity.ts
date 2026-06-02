import { Entity, PrimaryKey, Property, ManyToOne, OneToMany, Collection, Filter, Unique } from "@mikro-orm/postgresql";
import type { Project } from "../entities/Project.entity.js";
import type { Page } from "../entities/Page.entity.js";
import type { Domain } from "../entities/Domain.entity.js";

@Entity({ tableName: "sites" })
@Filter({
  name: "isDeletedFilter",
  cond: { deletedAt: null },
  default: true
})
@Unique({ properties: ["name", "project"], options: { where: { deletedAt: null } } })
export class Site {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Property()
  name!: string;

  @Property({ unique: true })
  subdomain!: string;

  @Property({ default: false })
  isPublished = false;

  @Property({ default: false })
  dynamicContent = false;
  
  @ManyToOne({ entity: "Project", inversedBy: "sites" })
  project!: Project;

  @OneToMany({ entity: "Page", mappedBy: "site" })
  pages = new Collection<Page>(this);

  @OneToMany({ entity: "Domain", mappedBy: "site" })
  domains = new Collection<Domain>(this);

  @Property({ type: "jsonb", default: '{"mobile": 576, "tablet": 768, "desktop": 992}' })
  breakpoints: {
    mobile: number;
    tablet: number;
    desktop: number;
  } = { mobile: 576, tablet: 768, desktop: 992 };
  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: Site) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;

  @Property({ nullable: true, default: null })
  deletedAt?: Date;
}
