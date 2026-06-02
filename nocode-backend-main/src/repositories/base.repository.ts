import { EntityRepository, type FilterQuery, EntityManager, type EntityData, type RequiredEntityData } from "@mikro-orm/postgresql";
import { RequestContext } from "@mikro-orm/postgresql";
import { orm } from "../utils/orm.js";

export abstract class BaseRepository<T extends object> {
  protected repository: EntityRepository<T>;
  protected em: EntityManager;

  constructor(entity: new () => T, em?: EntityManager) {
    const contextEm = RequestContext.getEntityManager() as EntityManager | undefined;

    // Priority:
    // 1) explicit em (e.g., passed from service/controller or transaction)
    // 2) request-scoped em from RequestContext (per-request fork)
    // 3) global fallback (non-request contexts like scripts)
    this.em = em ?? contextEm ?? orm.em;

    this.repository = this.em.getRepository(entity);
  }

  async findById(id: string): Promise<T | null> {
    return this.repository.findOne(id as any) as Promise<T | null>;
  }

  async findAll(options?: any): Promise<T[]> {
    return this.repository.findAll(options) as Promise<T[]>;
  }

  async findOne(filter: FilterQuery<T>, options?: any): Promise<T | null> {
    return this.repository.findOne(filter, options) as Promise<T | null>;
  }

  async find(filter: FilterQuery<T>, options?: any): Promise<T[]> {
    return this.repository.find(filter, options) as Promise<T[]>;
  }

  async create(data: RequiredEntityData<T>): Promise<T> {
    const entity = this.repository.create(data);
    await this.em.persist(entity).flush();
    return entity;
  }

  async update(id: string, data: EntityData<T>): Promise<T | null> {
    const entity = await this.repository.findOne(id as any);
    if (!entity) return null;

    this.em.assign(entity, data as any);
    await this.em.persist(entity).flush();
    return entity;
  }

  async delete(id: string): Promise<boolean> {
    const entityName = this.repository.getEntityName();
    const meta = this.repository.getEntityManager().getMetadata().get(entityName);
    const deletedAtProp = meta.properties["deletedAt"];
    if(deletedAtProp) {
      return this.softDelete(id);
    } else {
      const deleted = await this.repository.nativeDelete({ id } as FilterQuery<T>);
      return deleted > 0;
    }
  }

  private async softDelete(id: string): Promise<boolean> {
    const deleted = await this.update(id, { deletedAt: new Date() } as any);
    return deleted !== null;
  }

  async count(filter?: FilterQuery<T>): Promise<number> {
    return this.repository.count(filter);
  }

  async findAndCount(filter: FilterQuery<T>, options?: any): Promise<[T[], number]> {
    return this.repository.findAndCount(filter, options) as Promise<[T[], number]>;
  }

  async exists(filter: FilterQuery<T>): Promise<boolean> {
    const count = await this.repository.count(filter);
    return count > 0;
  }

  async upsert(filter: FilterQuery<T>, data: EntityData<T>): Promise<T> {
    const existing = await this.repository.findOne(filter);
    if (existing) {
      this.em.assign(existing, data as any);
      await this.em.persist(existing).flush();
      return existing;
    } else {
      const entity = this.repository.create(data as RequiredEntityData<T>);
      await this.em.persist(entity).flush();
      return entity;
    }
  }

  async bulkInsert(data: RequiredEntityData<T>[]): Promise<T[]> {
    const entities = data.map((item) => this.repository.create(item));
    await this.em.persist(entities).flush();
    return entities;
  }

  async bulkUpdate(filter: FilterQuery<T>, data: EntityData<T>): Promise<number> {
    return this.repository.nativeUpdate(filter, data);
  }

  async bulkDelete(filter: FilterQuery<T>): Promise<number> {
    return this.repository.nativeDelete(filter);
  }
}
