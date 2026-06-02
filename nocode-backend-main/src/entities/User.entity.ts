import { Entity, Property, PrimaryKey, OneToMany, Collection } from "@mikro-orm/postgresql";
import type { Account } from "./Account.entity.js";
import type { Session } from "./Session.entity.js";
import type { ImageUpload } from "./ImageUpload.entity.js";
import type { Project } from "./Project.entity.js";

@Entity({ schema: "no_code", tableName: "users" })
export class User {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Property()
  name!: string;

  @Property({ unique: true })
  email!: string;

  @Property({ default: false })
  emailVerified!: boolean;

  @Property({ nullable: true })
  image?: string;

  @OneToMany({ entity: "Account", mappedBy: "user" })
  accounts = new Collection<Account>(this);

  @OneToMany({ entity: "Session", mappedBy: "user" })
  sessions = new Collection<Session>(this);

  @OneToMany({ entity: "Project", mappedBy: "owner" })
  projects = new Collection<Project>(this);

  @OneToMany({ entity: "ImageUpload", mappedBy: "owner" })
  imageUploads = new Collection<ImageUpload>(this);

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: User) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;

  @Property({ nullable: true, default: null })
  deletedAt?: Date;
}
