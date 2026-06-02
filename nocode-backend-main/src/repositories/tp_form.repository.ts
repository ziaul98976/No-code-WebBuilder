import { BaseRepository } from "./base.repository.js";
import { TpForm } from "../entities/TpForm.entity.js"
import type { EntityManager } from "@mikro-orm/postgresql";

export class TpFormRepository extends BaseRepository<TpForm> {
  constructor(em?: EntityManager) {
    super(TpForm, em);
  }

  async createNewForm(data: Partial<TpForm>): Promise<TpForm> {
    return this.create(data as any);
  }

  async getFormsByProject(projectId: string): Promise<TpForm[]> {
    return this.find({ project: { id: projectId } }, { populate: ["project"] });
  }
  
  async getFormByFormName(formName: string, projectId: string): Promise<TpForm | null> {
    return this.findOne({ formName, project: { id: projectId } }, { populate: ["project"] });
  }

  async updateForm(formId: string, data: Partial<TpForm>): Promise<TpForm | null> {
    const form = await this.findById(formId);
    if (!form) return null;
    return this.update(formId, data as any);
  }

  async deleteForm(formId: string): Promise<boolean> {
    const form = await this.findById(formId);
    if (!form) return false;
    const deleted = await this.delete(formId);
    return deleted;
  }
}