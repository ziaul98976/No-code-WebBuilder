import { BaseRepository } from "./base.repository.js";
import { Session } from "../entities/Session.entity.js";
import type { EntityManager } from "@mikro-orm/postgresql";

export class SessionRepository extends BaseRepository<Session> {
  constructor(em?: EntityManager) {
    super(Session, em);
  }

  async createSession(data: Partial<Session>): Promise<Session> {
    return this.create(data as any);
  }

  async findByToken(token: string): Promise<Session | null> {
    return this.findOne({ token });
  }

  async deleteByToken(token: string): Promise<boolean> {
    const session = await this.findOne({ token });
    if (!session) return false;
    const deleted = await this.delete(session.id);
    return deleted;
  }
}