import type { Request, Response, NextFunction } from "express";
import { supabase } from "../utils/supabase.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { RandomString } from "../utils/randomString.js";
import { ImageUploadRepository } from "../repositories/image_upload.repository.js";
import { UserRepository } from "../repositories/user.repository.js";
const uploadImage = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }
    const bucket = process.env.IMAGE_BUCKET || "no_code_uploads";

    const file = req.file;
    const fileName = file.originalname.split(".");
    const fileExt = fileName[fileName.length - 1];
    const originalNameWithoutExt = fileName.slice(0, -1).join(".");
    const generatedFileName = `${originalNameWithoutExt}-${RandomString.random(8)}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from(bucket) // your bucket name
      .upload(generatedFileName, file.buffer, {
        contentType: file.mimetype,
        upsert: false
      });
    if (error) {
      console.error("Error uploading file to Supabase:", error);
      return new ApiResponse(res, 500, "Error uploading file");
    }
    const { data: publicUrlData } = supabase.storage.from(bucket).getPublicUrl(generatedFileName);
    const imageUploadRepo = new ImageUploadRepository(req.em);
    const userRepo = new UserRepository(req.em);
    const owner = await userRepo.findOne({ id: req.user.id });
    if (!owner) {
      return new ApiResponse(res, 401, "Unauthorized");
    }
    await imageUploadRepo.createImageUpload({
      url: publicUrlData.publicUrl,
      owner
    });

    return new ApiResponse(res, 200, "File uploaded successfully", { url: publicUrlData.publicUrl });
  } catch (error) {
    console.error("Error in uploadImage controller:", error);
    return new ApiResponse(res, 500, "Error uploading file");
  }
};

const getImages = async (req: Request, res: Response, next: NextFunction) => {
  const imageUploadRepo = new ImageUploadRepository(req.em);
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  try {
    const images = await imageUploadRepo.getUserImages(userId);
    return new ApiResponse(res, 200, "Images fetched successfully", { images });
  } catch (error) {
    console.error("Error in getImages controller:", error);
    return new ApiResponse(res, 500, "Error fetching images");
  }
};

const deleteImage = async (req: Request, res: Response, next: NextFunction) => {
  const imageUploadRepo = new ImageUploadRepository(req.em);
  const userId = req.user?.id;
  const imageUrl = req.body.imageUrl as string;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  try {
    const deleted = await imageUploadRepo.deleteImageUpload(imageUrl, userId);
    const filePath = imageUrl.split(process.env.IMAGE_BUCKET + "/")[1];
    const result = await supabase.storage.from(process.env.IMAGE_BUCKET as string).remove([filePath]);
    if (result.error) {
      console.error("Error deleting file from Supabase:", result.error);
      throw new Error("Error deleting file from storage");
    }
    if (!deleted) {
      return new ApiResponse(res, 404, "Image not found or you don't have permission to delete it");
    }
    return new ApiResponse(res, 200, "Image deleted successfully");
  } catch (error) {
    console.error("Error in deleteImage controller:", error);
    return new ApiResponse(res, 500, "Error deleting image");
  }
};

export { uploadImage, getImages, deleteImage };
