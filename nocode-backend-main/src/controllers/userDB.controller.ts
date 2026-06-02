import type { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import { logger } from "../utils/logger.js";
import { TenantsDBRepository } from "../repositories/tenantsDB.repository.js";
import { TpCollectionRepository } from "../repositories/tp_collection.repository.js";
import { TenantsDB } from "../webEngine/tenantsDb.js";

const getCollections = async (req: Request, res: Response, next: NextFunction) => {
  const dbName = req.params.dbName as string;
  const tenantDBRepo = new TenantsDBRepository(req.em);
  const tpCollectionRepo = new TpCollectionRepository();
  try {
    const tenantDB = await tenantDBRepo.getTenantDBByDBName(dbName, { populate: ["project"] });
    if (!tenantDB) {
      return new ApiResponse(res, 404, "Tenant database not found for this database name");
    }
    if (tenantDB.project.owner.id !== req.user.id) {
      return new ApiResponse(res, 403, "You don't have permission to access this database");
    }
    const collections = await tpCollectionRepo.getCollectionsByDb(tenantDB.id);
    const collectionNames = collections.map(col => col.collectionName);
    new ApiResponse(res, 200, "Collections fetched successfully", { collections: collectionNames });
  } catch (error) {
    logger.error("Error fetching collections:", error);
    return new ApiResponse(res, 500, "Error fetching collections");
  }
};

const getCollectionDocuments = async (req: Request, res: Response, next: NextFunction) => {
  const dbName = req.params.dbName as string;
  const collectionName = req.params.collectionName as string;
  const offset = parseInt(req.query.offset as string) || 0;
  const limit = parseInt(req.query.limit as string) || 20;
  const tenantDBRepo = new TenantsDBRepository(req.em);
  try {
    const tenantDB = await tenantDBRepo.getTenantDBByDBName(dbName, { populate: ["project", "project.owner", "tpCollections"] });
    if (!tenantDB) {
      return new ApiResponse(res, 404, "Tenant database not found for this database name");
    }
    if (tenantDB.project.owner.id !== req.user.id) {
      return new ApiResponse(res, 403, "You don't have permission to access this database");
    }
    const tenantsDb = TenantsDB.getInstance();
    const documents = await tenantsDb.getDocuments(tenantDB.DBName, collectionName, {}, { skip: offset, limit });
    const documentCount = await tenantsDb.getDocumentCount(tenantDB.DBName, collectionName);
    const collectionSchema = tenantDB.tpCollections.getItems().find(col => col.collectionName === collectionName)?.collectionSchema || {};
    new ApiResponse(res, 200, "Collection documents fetched successfully", { totalDocumentCount: documentCount, documents: documents, schema: collectionSchema });
  } catch (error) {
    logger.error("Error fetching collection documents:", error);
    return new ApiResponse(res, 500, "Error fetching collection documents");
  }
};

export { getCollections, getCollectionDocuments };