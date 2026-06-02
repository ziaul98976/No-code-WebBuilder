import { Router } from "express";
import { aiEditorGenerate } from "../controllers/aiEditor.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const aiEditorRouter = Router({ mergeParams: true });

aiEditorRouter.post("/", asyncHandler(aiEditorGenerate));

export { aiEditorRouter };
