import { ComponentRepository } from "../repositories/component.repository.js";
import type { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import { z } from "zod";


// Zod schema for component validation
const createComponentSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().optional(),
  htmlTag: z.string().min(1, "HTML tag is required"),
  selfClosing: z.boolean().optional(),
  innerTextAllowed: z.boolean().optional(),
  htmlAttributes: z.record(z.string(), z.any()),
  cssStyles: z.record(z.string(), z.any()),
  defaultInnerText: z.string().optional(),
  previewImage: z.string().optional(),
  isActive: z.boolean().optional().default(true),
  version: z.string().min(1, "Version is required"),
});

type CreateComponentInput = z.infer<typeof createComponentSchema>;

const getAllComponents = async (req: Request, res: Response, next: NextFunction) => {
  const componentRepo = new ComponentRepository(req.em);
  try {
    const components = await componentRepo.getAllComponents();
    return new ApiResponse(res, 200, "Components retrieved successfully", { components });
  } catch (error) {
    console.error("Error fetching components:", error);
    return new ApiResponse(res, 500, "Error fetching components");
  }
};

const getComponentById = async (req: Request, res: Response, next: NextFunction) => {
  const componentRepo = new ComponentRepository(req.em);
  const componentId = req.params.componentId as string;
  try {
    const component = await componentRepo.getComponentById(componentId);
    if (!component) {
      return new ApiResponse(res, 404, "Component not found");
    }
    return new ApiResponse(res, 200, "Component retrieved successfully", { component });
  } catch (error) {
    console.error("Error fetching component:", error);
    return new ApiResponse(res, 500, "Error fetching component");
  }
};

const createComponent = async (req: Request, res: Response, next: NextFunction) => {
  const componentRepo = new ComponentRepository(req.em);
  
  try {

    // Validate request body with Zod
    const validationResult = createComponentSchema.safeParse(req.body);
    
    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((err) => ({
        field: err.path.join('.'),
        message: err.message
      }));
      return new ApiResponse(res, 400, "Validation failed", null, errors);
    }

    const componentData = validationResult.data;

    const newComponent = await componentRepo.createComponent(componentData);
    
    return new ApiResponse(res, 201, "Component created successfully", { component: newComponent });
  } catch (error) {
    console.error("Error creating component:", error);
    return new ApiResponse(res, 500, "Error creating component");
  }
};

export {getAllComponents, getComponentById, createComponent};