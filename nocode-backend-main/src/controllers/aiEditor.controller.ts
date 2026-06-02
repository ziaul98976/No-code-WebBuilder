import type { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import { logger } from "../utils/logger.js";
import { z } from "zod";
import { GeminiRequest } from "../services/llm.service.js";
import { AIEditorService } from "../services/editor.service.js";

// Recursive Node schema for Zod validation
const nodeSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    htmlTag: z.string().min(1, "htmlTag is required"),
    htmlAttributes: z.record(z.string(), z.string()).default({}).optional(),
    cssStyles: z.object({
      mobile: z.record(z.string(), z.string()).default({}),
      tablet: z.record(z.string(), z.string()).default({}),
      desktop: z.record(z.string(), z.string()).default({})
    }),
    scripts: z.record(z.string(), z.string()).default({}),
    innerText: z.string().default(""),
    children: z.array(nodeSchema).default([])
  })
);

// Request body schema
const aiEditorRequestSchema = z
  .object({
    message: z.string().min(1, "message is required"),
    type: z.enum(["edit", "create"], {
      error: 'type must be either "edit" or "create"'
    }),
    children: z.array(nodeSchema).optional()
  })
  .refine(
    (data) => {
      // If type is "edit", children (the existing component JSON) is required
      if (data.type === "edit" && (!data.children || data.children.length === 0)) {
        return false;
      }
      return true;
    },
    {
      message: 'children (Node[]) is required when type is "edit"',
      path: ["children"]
    }
  );

const aiEditorGenerate = async (req: Request, res: Response, next: NextFunction) => {
  try {
    // Validate request body
    const validationResult = aiEditorRequestSchema.safeParse(req.body);

    if (!validationResult.success) {
      const errors = validationResult.error.issues.map((err) => ({
        field: err.path.join("."),
        message: err.message
      }));
      return new ApiResponse(res, 400, "Validation failed", null, errors);
    }

    const { message, type, children } = validationResult.data;

    // Initialize service with Gemini LLM
    const geminiRequest = new GeminiRequest(process.env.GEMINI_MODEL || "gemini-3-flash-preview");
    const aiEditorService = new AIEditorService(geminiRequest, geminiRequest);

    let result: string;

    if (type === "create") {
      // Build the prompt — include children context if provided
      let prompt = message;
      if (children && children.length > 0) {
        prompt += `\n\nContext — existing children nodes on the page:\n${JSON.stringify(children)}`;
      }
      result = await aiEditorService.generateComponent(prompt);
    } else {
      // type === "edit"
      result = await aiEditorService.editComponent(children, message);
    }

    // Parse the LLM response to validate it's proper JSON
    let parsedResult: any;
    try {
      parsedResult = JSON.parse(result);
    } catch {
      return new ApiResponse(res, 502, "AI returned invalid JSON response", {
        raw: result
      });
    }

    return new ApiResponse(res, 200, `Component ${type === "create" ? "generated" : "edited"} successfully`, {
      children: parsedResult
    });
  } catch (error) {
    logger.error("Error in AI editor:", error);
    return new ApiResponse(res, 500, "Error processing AI editor request");
  }
};

export { aiEditorGenerate };