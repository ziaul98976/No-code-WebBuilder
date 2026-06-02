import {Entity, PrimaryKey, Property, ManyToOne} from "@mikro-orm/postgresql";
import { User } from "./User.entity.js";
import type { Account } from "./Account.entity.js";

@Entity({schema: "no_code", tableName:"sessions"})
export class Session {
  @PrimaryKey({ type: "uuid", defaultRaw: "gen_random_uuid()" })
  id!: string;

  @Property({unique: true, index: true})
  token!: string;

  @Property()
  expiresAt!: Date;

  @Property({ nullable: true })
  ipAddress?: string;

  @Property({ nullable: true })
  userAgent?: string;
  
  @ManyToOne({ entity: "Account", inversedBy: "sessions" })
  account!: Account;

  @ManyToOne({ entity: "User", inversedBy: "sessions" })
  user!: User;

  @Property({ onCreate: () => new Date() })
  createdAt = new Date();

  @Property({ onCreate: (entity: Session) => entity.createdAt, onUpdate: () => new Date() })
  updatedAt?: Date;
}