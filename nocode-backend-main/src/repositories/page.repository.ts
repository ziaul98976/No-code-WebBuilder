import { BaseRepository } from "./base.repository.js";
import type { EntityManager } from "@mikro-orm/postgresql";
import { Page } from "../entities/Page.entity.js";
import type { Site } from "../entities/Site.entity.js";
import { PageSchema } from "../entities/PageSchema.entity.js";

class PageRepository extends BaseRepository<Page> {
  constructor(em?: EntityManager) {
    super(Page, em);
  }

  async createNewPage(data: Partial<Page>, site: Site): Promise<Page> {
    return this.create({ ...data, site } as any);
  }

  async getSitePages(siteId: string, owner: string): Promise<Page[]> {
    return this.find({ site: { id: siteId, project: { owner } } }, { populate: ["site"] });
  }

  async getPageById(pageId: string, owner: string): Promise<Page | null> {
    const filter = { id: pageId, site: { project: { owner } } };
    return this.findOne(filter, { populate: ["site"] });
  }

  async updatePage(pageId: string, owner: string, data: Partial<Page>): Promise<Page | null> {
    const filter = { id: pageId, site: { project: { owner } } };
    const page = await this.findOne(filter);
    if (!page) return null;
    return this.update(pageId, data as any);
  }

  async updatePageSchemaJson(pageId: string, owner: string, schemaJson: object): Promise<Page | null> {
    const filter = { id: pageId, site: { project: { owner } } };
    const page = await this.findOne(filter, { populate: ["schema"] });
    if (!page) return null;

    if (!page.schema) {
      // Create schema directly without calling another repository
      const schema = this.em.create(PageSchema, { page, schemaJson } as any);
      await this.em.persist(schema).flush();
    } else {
      page.schema.schemaJson = schemaJson;
      await this.em.persist(page.schema).flush();
    }
    return page;
  }

  async deletePage(pageId: string, owner: string): Promise<boolean> {
    const filter = { id: pageId, site: { project: { owner } } };
    const page = await this.findOne(filter);
    if (!page) return false;
    const deleted = await this.delete(pageId);
    return deleted;
  }
}

export { PageRepository };
