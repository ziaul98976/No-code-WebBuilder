import { Entity, ManyToOne, OneToOne, PrimaryKey, Property } from "@mikro-orm/postgresql";
import type { Project } from "./Project.entity.js";
import type { TpCollection } from "./TpCollection.entity.js";
@Entity()
export class TpForm {
  @PrimaryKey()
  id!: number;

  @Property()
  formType!: string;

  @Property()
  formName!: string;

  @Property({ type: "jsonb" })
  formSchema!: any;

  @OneToOne({ entity: "TpCollection", inversedBy: "tpForm", owner: true , nullable: true})
  tpCollection!: TpCollection;

  @ManyToOne({ entity: "Project", inversedBy: "tpForms" })
  project!: Project;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: TpForm) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;
}
