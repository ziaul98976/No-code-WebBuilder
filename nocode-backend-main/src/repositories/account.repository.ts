import { BaseRepository } from "./base.repository.js";
import { Account } from "../entities/Account.entity.js";
import type { EntityManager } from "@mikro-orm/postgresql";

export class AccountRepository extends BaseRepository<Account> {
  constructor(em?: EntityManager) {
    super(Account, em);
  }

  async findByProviderId(userId: string, providerId: string): Promise<Account | null> {
    return this.findOne({ providerId, user: { id: userId } });
  }

  async createAccount(data: Partial<Account>): Promise<Account> {
    return this.create(data as any);
  }
}