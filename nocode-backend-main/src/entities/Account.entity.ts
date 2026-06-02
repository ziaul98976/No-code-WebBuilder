import { Entity, Property, PrimaryKey, ManyToOne, OneToMany, Collection } from "@mikro-orm/postgresql";
import type { User } from "./User.entity.js";
import type { Session } from "./Session.entity.js";

@Entity({ schema: "no_code", tableName: "accounts" })
export class Account {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Property({ type: "uuid", unique: true, nullable: false })
  accountId!: string;

  @Property()
  providerId!: string;

  @ManyToOne({ entity: "User", inversedBy: "accounts" })
  user!: User;

  @OneToMany({ entity: "Session", mappedBy: "account" })
  sessions = new Collection<Session>(this);

  @Property({ nullable: true })
  passwordHash?: string;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: Account) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;

  @Property({ nullable: true, default: null })
  deletedAt?: Date;
}
