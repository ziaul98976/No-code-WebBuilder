import type { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ProjectRepository } from "../repositories/project.repository.js";
import { dbLogger, logger } from "../utils/logger.js";
import {
  ConstraintViolationException,
  UniqueConstraintViolationException,
  ForeignKeyConstraintViolationException
} from "@mikro-orm/postgresql";

import z from "zod";
import { TenantsDBRepository } from "../repositories/tenantsDB.repository.js";
const ProjectSchema = z.object({
  name: z.string().min(3, "Project name is required")
});

const getUserProjects = async (req: Request, res: Response, next: NextFunction) => {
  const projectRepo = new ProjectRepository(req.em);
  try {
    const projects = await projectRepo.getUserProjects(req.user.id);
    new ApiResponse(res, 200, "Projects fetched successfully", { projects });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 401, "Invalid user, Please login");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("getUserProjects", [req.user.id], error);
    }
    logger.error("Error fetching projects:", error);
    return new ApiResponse(res, 500, "Error fetching projects");
  }
};

const getProjectById = async (req: Request, res: Response, next: NextFunction) => {
  const projectId = req.params.projectId as string;
  const projectRepo = new ProjectRepository(req.em);
  try {
    const project = await projectRepo.findOne({ id: projectId, owner: req.user.id }, { populate: ["sites", "tenantsDB"] });
    if (!project) {
      return new ApiResponse(res, 404, "Project not found or you don't have permission to access it");
    }
    new ApiResponse(res, 200, "Project fetched successfully", { project });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 401, "Invalid user, Please login");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("getProjectById", [projectId, req.user.id], error);
    }
    logger.error("Error fetching project:", error);
    return new ApiResponse(res, 500, "Error fetching project");
  }
};

const createProject = async (req: Request, res: Response, next: NextFunction) => {
  const createProjectSchema = ProjectSchema.pick({ name: true }).strip();
  const parseResult = createProjectSchema.safeParse(req.body);
  if (!parseResult.success) {
    return new ApiResponse(res, 400, parseResult.error.message);
  }
  const { name } = parseResult.data;
  const projectRepo = new ProjectRepository(req.em);
  const tenantDBRepo = new TenantsDBRepository(req.em);
  try {
    const newProject = await projectRepo.createNewProject({ name, owner: req.user.id });
    const tenantDBName = `${newProject.name.toLowerCase().replace(/\s+/g, "_")}_${newProject.id.split("-")[4]}`;
    await tenantDBRepo.createTenantDB({ DBName: tenantDBName, project: newProject });
    new ApiResponse(res, 201, "Project created successfully", { project: { ...newProject } });
  } catch (error) {
    if (error instanceof UniqueConstraintViolationException) {
      return new ApiResponse(res, 409, "You already have a project with this name. Please choose a different name.");
    }
    logger.error("Error creating project:", error);
    return new ApiResponse(res, 500, "Error creating project");
  }
};

const updateProject = async (req: Request, res: Response, next: NextFunction) => {
  const updateProjectSchema = ProjectSchema.partial().strip();

  const projectId = req.params.projectId as string;
  const parseData = updateProjectSchema.safeParse(req.body);
  if (!parseData.success) {
    return new ApiResponse(res, 400, parseData.error.message);
  }

  if (Object.keys(parseData.data).length === 0) {
    return new ApiResponse(res, 400, "At least one field is required to update the project");
  }
  const { name } = parseData.data;
  const projectRepo = new ProjectRepository(req.em);
  try {
    const project = await projectRepo.findOne({ id: projectId, owner: req.user.id });
    if (!project) {
      return new ApiResponse(res, 404, "Project not found or you don't have permission to update it");
    }
    projectRepo.update(projectId, { name });
    new ApiResponse(res, 200, "Project updated successfully", { project });
  } catch (error) {
    if (error instanceof UniqueConstraintViolationException) {
      return new ApiResponse(res, 409, "You already have a project with this name. Please choose a different name.");
    }
    logger.error("Error updating project:", error);
    return new ApiResponse(res, 500, "Error updating project");
  }
};

const deleteProject = async (req: Request, res: Response, next: NextFunction) => {
  const projectId = req.params.projectId as string;
  const projectRepo = new ProjectRepository(req.em);
  try {
    const success = await projectRepo.deleteProject(projectId, req.user.id);
    if (!success) {
      return new ApiResponse(res, 404, "Project not found or you don't have permission to delete it");
    }
    new ApiResponse(res, 200, "Project deleted successfully");
  } catch (error) {
    logger.error("Error deleting project:", error);
    return new ApiResponse(res, 500, "Error deleting project");
  }
};

const getProjectForms = async (req: Request, res: Response, next: NextFunction) => {
  const projectId = req.params.projectId as string;
  const projectRepo = new ProjectRepository(req.em);
  try {
    const project = await projectRepo.findOne({ id: projectId, owner: req.user.id }, { populate: ["tpForms"] });
    if (!project) {
      return new ApiResponse(res, 404, "Project not found or you don't have permission to access it");
    }
    const formNames = project.tpForms.getItems().map(form => ({ id: form.id, formName: form.formName }));
    new ApiResponse(res, 200, "Form names fetched successfully", { formNames });
  } catch (error) {
    logger.error("Error fetching form names:", error);
    return new ApiResponse(res, 500, "Error fetching form names");
  }
};
export { getUserProjects, getProjectById, createProject, updateProject, deleteProject, getProjectForms};
