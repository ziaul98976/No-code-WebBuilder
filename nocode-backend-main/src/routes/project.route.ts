import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getUserProjects, createProject, deleteProject, getProjectById, updateProject, getProjectForms } from "../controllers/project.controller.js";
import { createSite, getSites } from "../controllers/site.controller.js";

const projectRouter = Router();

projectRouter.get("/", asyncHandler(getUserProjects));
projectRouter.post("/", asyncHandler(createProject));
projectRouter.get("/:projectId", asyncHandler(getProjectById));
projectRouter.get("/:projectId/forms", asyncHandler(getProjectForms));
projectRouter.post("/:projectId", asyncHandler(createSite));
projectRouter.patch("/:projectId", asyncHandler(updateProject));
projectRouter.delete("/:projectId", asyncHandler(deleteProject));

export { projectRouter };
