import { Entity, PrimaryKey, Property, OneToMany, Filter, Unique } from "@mikro-orm/postgresql";

@Entity({ tableName: "template_registries" })
@Filter({
  name: "isDeletedFilter",
  cond: { deletedAt: null },
  default: true
})
@Unique({ properties: ["name"], options: { where: { deletedAt: null } } })
export class TemplateRegistry {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Property()
  name!: string;

  @Property({nullable: true, default: null})
  category?: string;

  @Property({ type: "json" })
  children!: object;

  @Property({ nullable: true, default: null })
  previewImage?: string;

  @Property({ default: true })
  isActive = true;

  @Property({nullable: true, default: null})
  version!: string;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: TemplateRegistry) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;

  @Property({ nullable: true, default: null })
  deletedAt?: Date;
}
