import { Entity, PrimaryKey, Property, Filter, Unique } from "@mikro-orm/postgresql";

@Entity({ tableName: "components_registry" })
@Filter({
  name: "isDeletedFilter",
  cond: { deletedAt: null },
  default: true
})
@Unique({ properties: ["name"], options: { where: { deletedAt: null } } })
export class ComponentsRegistry {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Property()
  name!: string;

  @Property({nullable: true, default: null})
  category?: string;

  @Property()
  htmlTag!: string;

  @Property({nullable: true, default: null})
  selfClosing?: boolean;

  @Property({nullable: true, default: null})
  innerTextAllowed?: boolean;

  @Property({ type: "json" })
  htmlAttributes!: object;

  @Property({ type: "json" })
  cssStyles!: object;

  @Property({ nullable: true, default: null })
  defaultInnerText?: string;

  @Property({ nullable: true, default: null })
  previewImage?: string;

  @Property({ default: true })
  isActive = true;

  @Property({nullable: true, default: null})
  version!: string;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: ComponentsRegistry) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;

  @Property({ nullable: true, default: null })
  deletedAt?: Date;
}
