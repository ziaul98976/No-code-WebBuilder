import {Router} from "express";
import { getPageById, updatePage, deletePage, savePageSchema, getPageSchema, previewPage, getBreakpoints } from "../controllers/page.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
const pageRouter  = Router({ mergeParams: true });

pageRouter.get("/:pageId", asyncHandler(getPageById));
pageRouter.get("/:pageId/preview", asyncHandler(previewPage));
pageRouter.get("/:pageId/schema", asyncHandler(getPageSchema));
pageRouter.patch("/:pageId", asyncHandler(updatePage));
pageRouter.patch("/:pageId/schema", asyncHandler(savePageSchema));
pageRouter.delete("/:pageId", asyncHandler(deletePage));
pageRouter.get("/:pageId/breakpoints", asyncHandler(getBreakpoints));

export { pageRouter };