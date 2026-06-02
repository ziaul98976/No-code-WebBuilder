import { Entity, PrimaryKey, Property, ManyToOne, OneToOne } from "@mikro-orm/postgresql";
import type { Project } from "./Project.entity.js";
import type { TpForm } from "./TpForm.entity.js";
import type { TenantsDB } from "./TenantsDB.entity.js";
export enum SCHEMA_AUTO_MIGRATION_STRATEGY {
  HOLD = "hold",
  AUTO = "auto"
}

@Entity()
export class TpCollection {
  @PrimaryKey()
  id!: number;

  @Property()
  collectionName!: string;

  @Property({ type: "jsonb" })
  collectionSchema!: any;

  @OneToOne({ entity: "TpForm", mappedBy: "tpCollection", owner: false, nullable: true })
  tpForm!: TpForm;

  @Property()
  schemaAutoMigrationStrategy: SCHEMA_AUTO_MIGRATION_STRATEGY = SCHEMA_AUTO_MIGRATION_STRATEGY.AUTO;

  @ManyToOne({ entity: "TenantsDB", inversedBy: "tpCollections" })
  db!: TenantsDB;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: TpCollection) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;
}
