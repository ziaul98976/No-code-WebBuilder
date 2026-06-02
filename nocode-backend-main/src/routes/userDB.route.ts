import { getCollectionDocuments, getCollections } from "../controllers/userDB.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { Router } from "express";

const userDBRouter = Router();
userDBRouter.get("/:dbName/collections", asyncHandler(getCollections))
userDBRouter.get("/:dbName/:collectionName/documents", asyncHandler(getCollectionDocuments))
export { userDBRouter };