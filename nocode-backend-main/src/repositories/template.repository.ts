import { BaseRepository } from "./base.repository.js";
import { TemplateRegistry } from "../entities/TemplateRegistry.entity.js";
import type { EntityManager } from "@mikro-orm/postgresql";

export class TemplateRepository extends BaseRepository<TemplateRegistry> {
  constructor(em?: EntityManager) {
    super(TemplateRegistry, em);
  }

  async createTemplate(data: Partial<TemplateRegistry>): Promise<TemplateRegistry> {
    return this.create(data as any);
  }

  async getTemplateById(id: string): Promise<TemplateRegistry | null> {
    return this.findOne({ id });
  }

  async getAllTemplates(): Promise<TemplateRegistry[]> {
    return this.findAll();
  }

  async updateTemplate(id: string, data: Partial<TemplateRegistry>): Promise<TemplateRegistry | null> {
    const template = await this.findOne({ id });
    if (!template) return null;
    return this.update(id, data as any);
  }
}
