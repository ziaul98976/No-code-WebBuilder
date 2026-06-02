import { BaseRepository } from "./base.repository.js";
import { ComponentsRegistry } from "../entities/ComponentsRegistry.entity.js";
import type { EntityManager } from "@mikro-orm/postgresql";

export class ComponentRepository extends BaseRepository<ComponentsRegistry> {
  constructor(em?: EntityManager) {
    super(ComponentsRegistry, em);
  }

  async createComponent(data: Partial<ComponentsRegistry>): Promise<ComponentsRegistry> {
    return this.create(data as any);
  }

  async getComponentById(id: string): Promise<ComponentsRegistry | null> {
    return this.findOne({ id });
  }

  async getAllComponents(): Promise<ComponentsRegistry[]> {
    return this.findAll();
  }

  async updateComponent(id: string, data: Partial<ComponentsRegistry>): Promise<ComponentsRegistry | null> {
    const component = await this.findOne({ id });
    if (!component) return null;
    return this.update(id, data as any);
  }
}
