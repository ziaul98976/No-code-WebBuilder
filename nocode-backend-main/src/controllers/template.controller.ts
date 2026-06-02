import type { Request, Response, NextFunction } from "express";
import { ConstraintViolationException, GroupOperator } from "@mikro-orm/postgresql";
import z from "zod";
import { ApiResponse } from "../utils/ApiResponse.js";
import { TemplateRepository } from "../repositories/template.repository.js";
import { Compiler } from "../webEngine/Compiler.js";
import { PageRepository } from "../repositories/page.repository.js";

const TemplateSchema = z.object({
  name: z.string().min(3, "Template name is required"),
  // zod schema for valid json with looseObject method
  children: z.array(z.object({}).loose()).optional(),
  category: z.string().optional(),
  version: z.string().optional()
});

const createTemplate = async (req: Request, res: Response, next: NextFunction) => {
  const createTemplateSchema = TemplateSchema.partial().required({ name: true, children: true }).strip();
  const templateRepo = new TemplateRepository(req.em);
  try {
    const templateData = createTemplateSchema.safeParse(req.body);
    if (!templateData.success) {
      return new ApiResponse(res, 400, templateData.error.message);
    }
    const newTemplate = await templateRepo.createTemplate(templateData.data);
    return new ApiResponse(res, 201, "Template created successfully", { template: newTemplate });
  } catch (error) {
    if (error instanceof ConstraintViolationException) {
      return new ApiResponse(res, 400, "A template with this name already exists");
    }
    return new ApiResponse(res, 500, "Error creating template", null, error instanceof Error ? error.stack : null);
  }
};
const getTemplates = async (req: Request, res: Response, next: NextFunction) => {
  const templateRepo = new TemplateRepository(req.em);
  try {
    const templates = await templateRepo.getAllTemplates();
    return new ApiResponse(res, 200, "Templates retrieved successfully", { templates });
  } catch (error) {
    return new ApiResponse(res, 500, "Error fetching templates", null, error instanceof Error ? error.stack : null);
  }
};

const getTemplateById = async (req: Request, res: Response, next: NextFunction) => {
  const templateRepo = new TemplateRepository(req.em);
  const templateId = req.params.templateId as string;
  try {
    const template = await templateRepo.getTemplateById(templateId);
    if (!template) {
      return new ApiResponse(res, 404, "Template not found");
    }
    return new ApiResponse(res, 200, "Template retrieved successfully", { template });
  } catch (error) {
    return new ApiResponse(res, 500, "Error fetching template", null, error instanceof Error ? error.stack : null);
  }
};

const getFunctionText = async (req: Request, res: Response, next: NextFunction) => {
  const functionName = req.params.functionName as string;
  const functionText = Compiler.getFunctionText(functionName);
  const iifeText = Compiler.getIIFEText(functionText);
  return new ApiResponse(res, 200, "Function text retrieved successfully", { functionText, iifeText });
};

const getPageTemplates = async (req: Request, res: Response, next: NextFunction) => {
  const pageRepo = new PageRepository(req.em);
  const templateProjectId = process.env.ADMIN_PROJECT_ID as string;
  try {
    const pages = await pageRepo.find({ site: { project: { id: templateProjectId } } }, { populate: ["schema"]});
    const templates = pages.map(page => ({
      id: page.id,
      name: page.title,
      schema: page.schema
    }));
    return new ApiResponse(res, 200, "Page templates retrieved successfully", { templates });
  }
  catch (error) {
    return new ApiResponse(res, 500, "Error fetching page templates", null, error instanceof Error ? error.stack : null);
  }
}

export { createTemplate, getTemplates, getTemplateById, getFunctionText, getPageTemplates };
