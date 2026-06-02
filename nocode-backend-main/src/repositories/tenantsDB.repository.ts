import { BaseRepository } from "./base.repository.js";
import type { EntityManager } from "@mikro-orm/postgresql";
import { TenantsDB } from "../entities/TenantsDB.entity.js";

export class TenantsDBRepository extends BaseRepository<TenantsDB> {
  constructor(em?: EntityManager) {
    super(TenantsDB, em);
  }

  async createTenantDB(data: Partial<TenantsDB>): Promise<TenantsDB> {
    return this.create(data as any);
  }

  async getTenantDBByProjectId(projectId: string): Promise<TenantsDB | null> {
    return this.findOne({ project: { id: projectId } }, { populate: ["project"] });
  }

  async getTenantDBByDBName(DBName: string, options?: any): Promise<TenantsDB | null> {
    return this.findOne({ DBName }, options);
  }
}
