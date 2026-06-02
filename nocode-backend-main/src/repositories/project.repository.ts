import { Project } from "../entities/Project.entity.js";
import { BaseRepository } from "./base.repository.js";
import type { EntityManager } from "@mikro-orm/postgresql";

class ProjectRepository extends BaseRepository<Project> {
  constructor(em?: EntityManager) {
    super(Project, em);
  }

  async findByOwnerId(owner: string): Promise<Project[]> {
    return this.find({ owner });
  }

  async createNewProject(data: Partial<Project>): Promise<Project> {
    return this.create(data as any);
  }

  async getUserProjects(owner: string): Promise<Project[]> {
    return this.find({ owner });
  }

  async deleteProject(projectId: string, owner: string): Promise<boolean> {
    const project = await this.findOne({ id: projectId, owner });
    if (!project) return false;
    const deleted = await this.delete(projectId);
    return deleted;
  }
}

export { ProjectRepository };
