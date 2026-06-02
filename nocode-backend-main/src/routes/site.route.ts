import { Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createSite, deleteSite, updateSite, getSites, getSiteById } from "../controllers/site.controller.js";
import { createPage, getPages } from "../controllers/page.controller.js";

const siteRouter = Router({ mergeParams: true });

siteRouter.get("/:siteId", asyncHandler(getSiteById));
siteRouter.post("/:siteId", asyncHandler(createPage)); 
siteRouter.patch("/:siteId", asyncHandler(updateSite));
siteRouter.delete("/:siteId", asyncHandler(deleteSite));

export { siteRouter };