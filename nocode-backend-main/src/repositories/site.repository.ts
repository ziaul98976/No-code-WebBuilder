import { BaseRepository } from "./base.repository.js";
import { Site } from "../entities/Site.entity.js";
import type { EntityManager } from "@mikro-orm/postgresql";
import type { Project } from "../entities/Project.entity.js";

class SiteRepository extends BaseRepository<Site> {
  constructor(em?: EntityManager) {
    super(Site, em);
  }

  async createNewSite(data: Partial<Site>, project: Project): Promise<Site> {
    return this.create({ ...data, project } as any);
  }

  async getUserSites(owner: string): Promise<Site[]> {
    return this.find({ project: { owner } }, { populate: ["project"] });
  }

  async getProjectSites(projectId: string, owner: string): Promise<Site[]> {
    return this.find({ project: { id: projectId, owner } }, { populate: ["project"] });
  }

  async getSiteById(siteId: string, owner: string): Promise<Site | null> {
    const filter = { id: siteId, project: { owner } };
    return this.findOne(filter, { populate: ["pages"] });
  }

  async updateSite(siteId: string, owner: string, data: Partial<Site>): Promise<Site | null> {
    const filter = { id: siteId, project: { owner } };
    const site = await this.findOne(filter);
    if (!site) return null;
    return this.update(siteId, data as any);
  }

  async deleteSite(siteId: string, owner: string): Promise<boolean> {
    const filter = { id: siteId, project: { owner } };
    const site = await this.findOne(filter);
    if (!site) return false;
    const deleted = await this.delete(siteId);
    return deleted;
  }
}

export { SiteRepository };
