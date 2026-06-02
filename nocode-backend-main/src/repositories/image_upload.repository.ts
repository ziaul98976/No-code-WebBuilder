import { BaseRepository } from "./base.repository.js";
import { ImageUpload } from "../entities/ImageUpload.entity.js";
import type { EntityManager } from "@mikro-orm/postgresql";

class ImageUploadRepository extends BaseRepository<ImageUpload> {
  constructor(em?: EntityManager) {
    super(ImageUpload, em);
  }

  async createImageUpload(data: Partial<ImageUpload>): Promise<ImageUpload> {
    return this.create(data as any);
  }

  async getUserImages(ownerId: string): Promise<ImageUpload[]> {
    return this.find({ owner: { id: ownerId } }, { populate: ["owner"] });
  }

  async deleteImageUpload(imageUrl: string, ownerId: string): Promise<boolean> {
    const imageUpload = await this.findOne({ url: imageUrl, owner: { id: ownerId } });
    if (!imageUpload) return false;
    const deleted = await this.delete(imageUpload.id);
    return deleted;
  }
}

export { ImageUploadRepository };