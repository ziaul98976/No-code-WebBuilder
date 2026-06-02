import { Router } from "express";
import { createTemplate, getTemplates, getTemplateById, getFunctionText, getPageTemplates } from "../controllers/template.controller.js";
import { adminMiddleware } from "../middlewares/auth.middleware.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const templateRouter = Router();

templateRouter.post("/", adminMiddleware, asyncHandler(createTemplate));
templateRouter.get("/", asyncHandler(getTemplates));
templateRouter.get("/pages", asyncHandler(getPageTemplates));
templateRouter.get("/:templateId", asyncHandler(getTemplateById));
templateRouter.get("/function-text/:functionName", asyncHandler(getFunctionText));
export { templateRouter };