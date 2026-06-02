import {Router } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import { uploadImage, getImages, deleteImage } from "../controllers/image_upload.controller.js";

const imageUploadRouter = Router({mergeParams: true});

imageUploadRouter.post("/", asyncHandler(uploadImage));
imageUploadRouter.get("/", asyncHandler(getImages));
imageUploadRouter.delete("/", asyncHandler(deleteImage));

export { imageUploadRouter };