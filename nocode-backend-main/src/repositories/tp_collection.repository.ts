import { BaseRepository } from "./base.repository.js";
import { TpCollection } from "../entities/TpCollection.entity.js";
import type { EntityManager } from "@mikro-orm/postgresql";

export class TpCollectionRepository extends BaseRepository<TpCollection> {
  constructor(em?: EntityManager) {
    super(TpCollection, em);
  }

  async createNewCollection(data: Partial<TpCollection>): Promise<TpCollection> {
    return this.create(data as any);
  }

  async getCollectionsByDb(userDbId: string): Promise<TpCollection[]> {
    return this.find({ db: { id: userDbId } });
  }

  async getCollectionByName(collectionName: string, userDbId: string): Promise<TpCollection | null> {
    return this.findOne({ collectionName, db: { id: userDbId } });
  }
  
  async updateCollection(collectionId: string, data: Partial<TpCollection>): Promise<TpCollection | null> {
    const collection = await this.findById(collectionId);
    if (!collection) return null;
    return this.update(collectionId, data as any);
  }

  async deleteCollection(collectionId: string): Promise<boolean> {
    const collection = await this.findById(collectionId);
    if (!collection) return false;
    const deleted = await this.delete(collectionId);
    return deleted;
  }
}