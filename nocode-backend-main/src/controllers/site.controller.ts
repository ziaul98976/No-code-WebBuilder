import { SiteRepository } from "../repositories/site.repository.js";
import { ProjectRepository } from "../repositories/project.repository.js";
import type { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import z from "zod";
import { logger } from "../utils/logger.js";
import { UniqueConstraintViolationException } from "@mikro-orm/postgresql";
import { RandomString } from "../utils/randomString.js";
import { TenantsDB } from "../webEngine/tenantsDb.js";

const SiteSchema = z.object({
  name: z.string().min(3, "Site name is required"),
  subdomain: z
    .string()
    .min(3, "Subdomain is required")
    .superRefine((value, ctx) => {
      if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(value)) {
        ctx.addIssue({
          code: "custom",
          message: "Subdomain must be lowercase, alphanumeric and can contain hyphens (but not start or end with a hyphen)"
        });
      }
    }),
  breakpoints: z
    .object({
      mobile: z.number().min(0),
      tablet: z.number().min(0),
      desktop: z.number().min(0)
    })
    .default({ mobile: 576, tablet: 768, desktop: 992 }),
  dynamicContent: z.boolean().optional(),
  auth: z
    .object({
      enabled: z.boolean().default(false),
      signUp: z
        .object({
          enabled: z.boolean().default(false),
          emailSignUp: z.boolean().default(false),
          emailVerification: z.boolean().default(false)
        })
        .default({ enabled: false, emailSignUp: false, emailVerification: false }),
      signIn: z
        .object({
          enabled: z.boolean().default(false),
          emailSignIn: z.boolean().default(false)
        })
        .default({ enabled: false, emailSignIn: false })
    })
    .default({
      enabled: false,
      signUp: { enabled: false, emailSignUp: false, emailVerification: false },
      signIn: { enabled: false, emailSignIn: false }
    }),
  forgotPassword: z
    .object({
      enabled: z.boolean().default(false)
    })
    .default({ enabled: false })
});

const createSite = async (req: Request, res: Response, next: NextFunction) => {
  const CreateSiteSchema = SiteSchema.partial().required({ name: true }).strip();
  const parsedData = CreateSiteSchema.safeParse(req.body);
  if (!parsedData.success) {
    return new ApiResponse(res, 400, parsedData.error.message);
  }
  const { name, subdomain, breakpoints, dynamicContent } = parsedData.data;
  const siteRepo = new SiteRepository(req.em);
  const projectId = req.params.projectId;
  logger.verbose(" req params:", req.params, "projectId:", projectId);
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  const projectRepo = new ProjectRepository(req.em);
  try {
    let subdomainBase: string;
    if (!subdomain) {
      subdomainBase = name.toLowerCase().replace(/\s+/g, "-") + "-" + RandomString.random(5).toLowerCase() + "-on";
      while (await siteRepo.findOne({ subdomain: subdomainBase })) {
        subdomainBase = name.toLowerCase().replace(/\s+/g, "-") + "-" + RandomString.random(5).toLowerCase() + "-on";
      }
    } else {
      subdomainBase = subdomain.split("-on")[0] + "-" + RandomString.random(5).toLowerCase() + "-on";
      while (await siteRepo.findOne({ subdomain: subdomainBase })) {
        subdomainBase = subdomain.split("-on")[0] + "-" + RandomString.random(5).toLowerCase() + "-on";
      }
    }
    const project = await projectRepo.findOne({ id: projectId, owner: userId });
    logger.verbose("project id:", projectId, "user id:", userId, "found project:", project);
    if (!project) {
      return new ApiResponse(res, 404, "Project not found");
    }
    const site = await siteRepo.createNewSite({ name, subdomain: subdomainBase, breakpoints }, project);
    return new ApiResponse(res, 201, "Site created successfully", { site });
  } catch (error) {
    if (error instanceof UniqueConstraintViolationException) {
      return new ApiResponse(res, 400, "Site with same name already exists in this project");
    }
    console.error("Error creating site:", error);
    return new ApiResponse(res, 500, "Error creating site");
  }
};

const getSites = async (req: Request, res: Response, next: NextFunction) => {
  const siteRepo = new SiteRepository(req.em);
  const projectId = req.params.projectId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }

  try {
    const sites = projectId ? await siteRepo.getProjectSites(projectId, userId) : await siteRepo.getUserSites(userId);
    return new ApiResponse(res, 200, "Sites fetched successfully", { sites });
  } catch (error) {
    logger.error("Error fetching sites:", error);
    return new ApiResponse(res, 500, "Error fetching sites");
  }
};

const getSiteById = async (req: Request, res: Response, next: NextFunction) => {
  const siteRepo = new SiteRepository(req.em);
  const siteId = req.params.siteId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }

  try {
    const site = await siteRepo.getSiteById(siteId, userId);
    if (!site) {
      return new ApiResponse(res, 404, "Site not found or you don't have permission to access it");
    }
    return new ApiResponse(res, 200, "Site fetched successfully", { site });
  } catch (error) {
    logger.error("Error fetching site:", error);
    return new ApiResponse(res, 500, "Error fetching site");
  }
};

const updateSite = async (req: Request, res: Response, next: NextFunction) => {
  const UpdateSiteSchema = SiteSchema.partial().strip();
  const parsedData = UpdateSiteSchema.safeParse(req.body);
  if (!parsedData.success) {
    return new ApiResponse(res, 400, parsedData.error.message);
  }

  if (Object.keys(parsedData.data).length === 0) {
    return new ApiResponse(res, 400, "At least one field is required to update the site");
  }

  const siteRepo = new SiteRepository(req.em);
  let subdomainBase: string | undefined;
  const subdomain = parsedData.data.subdomain;
  if (subdomain) {
    subdomainBase = subdomain.split("-on")[0] + "-" + RandomString.random(5).toLowerCase() + "-on";
    while (await siteRepo.findOne({ subdomain: subdomainBase })) {
      subdomainBase = subdomain.split("-on")[0] + "-" + RandomString.random(5).toLowerCase() + "-on";
    }
    parsedData.data.subdomain = subdomainBase;
  }
  const siteId = req.params.siteId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }

  try {
    const updatedSite = await siteRepo.updateSite(siteId, userId, parsedData.data);
    if (!updatedSite) {
      return new ApiResponse(res, 404, "Site not found or you don't have permission to update it");
    }
    return new ApiResponse(res, 200, "Site updated successfully", { site: updatedSite });
  } catch (error) {
    if (error instanceof UniqueConstraintViolationException) {
      return new ApiResponse(res, 400, "Site with same name already exists in this project");
    }
    logger.error("Error updating site:", error);
    return new ApiResponse(res, 500, "Error updating site");
  }
};

const deleteSite = async (req: Request, res: Response, next: NextFunction) => {
  const siteRepo = new SiteRepository(req.em);
  const siteId = req.params.siteId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }

  try {
    const success = await siteRepo.deleteSite(siteId, userId);
    if (!success) {
      return new ApiResponse(res, 404, "Site not found or you don't have permission to delete it");
    }
    return new ApiResponse(res, 200, "Site deleted successfully", { siteId });
  } catch (error) {
    logger.error("Error deleting site:", error);
    return new ApiResponse(res, 500, "Error deleting site");
  }
};

export { createSite, updateSite, deleteSite, getSites, getSiteById };
