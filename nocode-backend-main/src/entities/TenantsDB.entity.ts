import { Entity, Enum, OneToMany, OneToOne, PrimaryKey, Property, Collection } from "@mikro-orm/postgresql"
import type { Project } from "./Project.entity.js";

export enum DBProvider {
  PLATFORM = "platform",
  USER = "user"
}

@Entity({
  tableName: "tenants_db"
})
export class TenantsDB {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Enum(() => DBProvider)
  provider: DBProvider = DBProvider.PLATFORM;

  @Property({ unique: true })
  DBName!: string;

  @Property({ nullable: true })
  connectionURI?: string;

  @OneToMany({ entity: "TpCollection", mappedBy: "db" })
  tpCollections = new Collection<any>(this);

  @OneToOne({ entity: "Project", inversedBy: "tenantsDB"})
  project!: Project;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();
  
  @Property({ onCreate: (entity: TenantsDB) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;
}