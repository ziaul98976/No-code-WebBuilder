import { BaseRepository } from "./base.repository.js";
import { User } from "../entities/User.entity.js";
import type { EntityManager } from "@mikro-orm/postgresql";

export class UserRepository extends BaseRepository<User> {
  constructor(em?: EntityManager) {
    super(User, em);
  }

  async createUser(data: Partial<User>): Promise<User> {
    return this.create(data as any);
  }
  
  async findByEmail(email: string, emailVerified?: boolean): Promise<User | null> {
    if (emailVerified !== undefined) {
      return this.findOne({ email, emailVerified });
    }
    return this.findOne({ email });
  }
}