import { Router } from "express";
import { getAllComponents, getComponentById, createComponent } from "../controllers/component.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { adminMiddleware } from "../middlewares/auth.middleware.js";
const componentRouter = Router({ mergeParams: true });

componentRouter.get("/", asyncHandler(getAllComponents));

componentRouter.get("/:componentId", asyncHandler(getComponentById));

componentRouter.post("/", adminMiddleware, asyncHandler(createComponent));

export { componentRouter };
