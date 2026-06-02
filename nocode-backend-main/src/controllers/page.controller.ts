import type { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import { PageRepository } from "../repositories/page.repository.js";
import { SiteRepository } from "../repositories/site.repository.js";
import { dbLogger, logger } from "../utils/logger.js";
import {
  ConstraintViolationException,
  UniqueConstraintViolationException,
  ForeignKeyConstraintViolationException
} from "@mikro-orm/postgresql";

import z from "zod";
import { Compiler } from "..//webEngine/Compiler.js";
import { TenantsDBRepository } from "../repositories/tenantsDB.repository.js";
import { TpFormRepository } from "../repositories/tp_form.repository.js";
import { TpCollectionRepository } from "../repositories/tp_collection.repository.js";

const PageSchema = z.object({
  title: z.string().min(3, "Page title is required"),
  slug: z
    .string()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    .optional(),
  url: z
    .string()
    .superRefine((val, ctx) => {
      if (val !== "/" && !/^\/[a-z0-9]+(?:(\/|-)[a-z0-9]+)*$/.test(val)) {
        ctx.addIssue({
          code: "custom",
          message: "URL must be in valid format ( e.g., /about, /blog/post-1, etc. ) or be just '/' for home page "
        });
      }
    })
    .optional(),
  isHome: z.boolean().optional(),
  schemaJson: z.object({}).loose().optional()
});

const createPage = async (req: Request, res: Response, next: NextFunction) => {
  const createPageSchema = PageSchema.partial().required({ title: true, isHome: true }).strip();
  if (!req.body.slug) {
    req.body.slug = req.body?.title?.toLowerCase().replace(/\s+/g, "-");
  }
  if (!req.body.url) {
    req.body.url = `/${req.body.slug}`;
  }
  if (req.body.isHome) {
    req.body.url = "/";
  }
  const parseResult = createPageSchema.safeParse(req.body);
  if (!parseResult.success) {
    return new ApiResponse(res, 400, parseResult.error.message);
  }
  const data = parseResult.data;
  const pageRepo = new PageRepository(req.em);
  const siteId = req.params.siteId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  try {
    const siteRepo = new SiteRepository(req.em);
    const site = await siteRepo.findOne({ id: siteId, project: { owner: userId } });
    if (!site) {
      return new ApiResponse(res, 404, "Site not found or you don't have permission to access it");
    }
    if (data.isHome) {
      data.url = "/";
    }
    const page = await pageRepo.createNewPage(data, site);
    const pageSchema = { pageId: page.id, children: [] };
    await pageRepo.updatePageSchemaJson(page.id, userId, pageSchema);
    return new ApiResponse(res, 201, "Page created successfully", { page });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 404, "Site not found or you don't have permission to access it");
    }
    if (error instanceof UniqueConstraintViolationException) {
      return new ApiResponse(res, 400, "Page with same slug or name already exists in this site or already home page exists");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("createPage", [data, siteId], error);
    }
    logger.error("Error creating page:", error);
    return new ApiResponse(res, 500, "Error creating page");
  }
};

const getPages = async (req: Request, res: Response, next: NextFunction) => {
  const pageRepo = new PageRepository(req.em);
  const siteId = req.params.siteId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }

  try {
    const pages = await pageRepo.getSitePages(siteId, userId);
    return new ApiResponse(res, 200, "Pages fetched successfully", { pages });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 404, "Site not found or you don't have permission to access it");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("getPages", [siteId, userId], error);
    }
    logger.error("Error fetching pages:", error);
    return new ApiResponse(res, 500, "Error fetching pages");
  }
};

const getPageById = async (req: Request, res: Response, next: NextFunction) => {
  const pageRepo = new PageRepository(req.em);
  const pageId = req.params.pageId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }

  try {
    const page = await pageRepo.getPageById(pageId, userId);
    if (!page) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    return new ApiResponse(res, 200, "Page fetched successfully", { page });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 404, "Site not found or you don't have permission to access it");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("getPageById", [pageId, userId], error);
    }
    logger.error("Error fetching page:", error);
    return new ApiResponse(res, 500, "Error fetching page");
  }
};

const updatePage = async (req: Request, res: Response, next: NextFunction) => {
  const pageRepo = new PageRepository(req.em);
  const pageId = req.params.pageId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  const updatePageSchema = PageSchema.partial().strip();
  const parseResult = updatePageSchema.safeParse(req.body);
  if (!parseResult.success) {
    return new ApiResponse(res, 400, parseResult.error.message);
  }
  if (parseResult.data.isHome) {
    parseResult.data.url = "/";
  }
  const data = parseResult.data;
  try {
    const page = await pageRepo.findOne({ id: pageId, site: { project: { owner: userId } } });
    const updatedPage = await pageRepo.updatePage(pageId, userId, data);
    if (!updatedPage) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    return new ApiResponse(res, 200, "Page updated successfully", { page });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 404, "Site not found or you don't have permission to access it");
    }
    if (error instanceof UniqueConstraintViolationException) {
      return new ApiResponse(res, 400, "Page with same slug already exists in this site");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("updatePage", [pageId, userId, data], error);
    }
    logger.error("Error updating page:", error);
    return new ApiResponse(res, 500, "Error updating page");
  }
};

const savePageSchema = async (req: Request, res: Response, next: NextFunction) => {
  const pageRepo = new PageRepository(req.em);
  const tpFormRepo = new TpFormRepository(req.em);
  const tpCollectionRepo = new TpCollectionRepository(req.em);
  const pageId = req.params.pageId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  const updatePageSchema = PageSchema.partial().required({ schemaJson: true }).strip();
  const pageSchemaData = updatePageSchema.safeParse(req.body);
  if (!pageSchemaData.success) {
    return new ApiResponse(res, 400, pageSchemaData.error.message);
  }
  const data = pageSchemaData.data.schemaJson;
  const children = data.children as any[];
  try {
    // iteratively find htmlTag == "form" in this tree chindren:[{ htmlTag: "form", htmlAttributes : {}, cssStyles: {}},{},...] and give back any number of {htmltag="form"} elements
    const formElements = Compiler.findFormElements(children);
    let formSchemas: any[] = [];
    formElements.forEach((formElement) => {
      formSchemas.push(Compiler.parseForm(formElement));
    });
    const project = await pageRepo
      .findOne(
        { id: pageId },
        { populate: ["site", "site.project", "site.project.tpForms", "site.project.tenantsDB", "site.project.tenantsDB.tpCollections"] }
      )
      .then((page) => page?.site.project);
    if (!project) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    const projectForms = project?.tpForms.getItems() || [];

    for (let i = 0; i < formSchemas.length; i++) {
      const formSchema = formSchemas[i];

      console.log("Processed form schema:", formSchema);
      if (Compiler.restrictedForms.includes(formSchema.name)) {
        logger.error(`Form name ${formSchema.name} is reserved for platform routes and cannot be used`);
        return new ApiResponse(res, 400, `Form name ${formSchema.name} is reserved for platform routes and cannot be used`);
      }
      let existingForm = projectForms.find((form) => form.formName === formSchema.name);
      if (!existingForm) {
        let newCollection;
        if (formSchema.name === "authSignUpEmail") {
          newCollection = await tpCollectionRepo.createNewCollection({
            collectionName: "user",
            collectionSchema: formSchema.schema,
            db: project.tenantsDB
          } as any);
        } else {
          newCollection = await tpCollectionRepo.createNewCollection({
            collectionName: formSchema.name,
            collectionSchema: formSchema.schema,
            db: project.tenantsDB
          } as any);
        }
        existingForm = await tpFormRepo.create({
          formName: formSchema.name,
          formType: formSchema.type,
          formSchema: formSchema.schema,
          tpCollection: newCollection,
          project: project
        } as any);
      } else if (existingForm) {
        existingForm.formSchema = formSchema.schema;
        await tpFormRepo.update(existingForm.id, existingForm);
      }

      let existingCollection = existingForm.tpCollection;
      if (existingCollection && existingCollection.schemaAutoMigrationStrategy === "auto") {
        existingCollection.collectionSchema = formSchema.schema;
        await tpCollectionRepo.update(existingCollection.id, existingCollection);
      } else if (existingCollection && existingCollection.schemaAutoMigrationStrategy === "hold") {
        // do nothing, just keep the old schema until user manually updates it
      } else if (!existingCollection) {
        existingCollection = await tpCollectionRepo.createNewCollection({
          collectionName: formSchema.name,
          collectionSchema: formSchema.schema,
          db: project.tenantsDB
        } as any);
      }
    }
    const page = await pageRepo.updatePageSchemaJson(pageId, userId, data);
    if (!page) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    return new ApiResponse(res, 200, "Page schema updated successfully", { page });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("updatePageSchema", [pageId, data], error);
    }
    logger.error("Error updating page schema:", error);
    return new ApiResponse(res, 500, "Error updating page schema");
  }
};

const getPageSchema = async (req: Request, res: Response, next: NextFunction) => {
  const pageRepo = new PageRepository(req.em);
  const pageId = req.params.pageId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  try {
    const page = await pageRepo.findOne({ id: pageId, site: { project: { owner: userId } } }, { populate: ["schema"] });
    if (!page) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    return new ApiResponse(res, 200, "Page schema fetched successfully", { schema: page.schema });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("getPageSchema", [pageId, userId], error);
    }
    logger.error("Error fetching page schema:", error);
    return new ApiResponse(res, 500, "Error fetching page schema");
  }
};

const previewPage = async (req: Request, res: Response, next: NextFunction) => {
  const pageId = req.params.pageId as string;
  const pageRepo = new PageRepository(req.em);
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  try {
    const page = await pageRepo.findOne({ id: pageId, site: { project: { owner: userId } } }, { populate: ["schema", "site"] });
    if (!page) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    // @ts-ignore
    const children = page.schema.schemaJson.children as any[];
    const compiledHtml = Compiler.getHTMLFileFromJsonElementsArray(children);
    const compiledCSS = Compiler.getCSSFileFromJsonElementsArray(children, page.site.breakpoints);
    return new ApiResponse(res, 200, "Page preview generated successfully", { html: compiledHtml, css: compiledCSS });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("previewPage", [pageId, userId], error);
    }
    logger.error("Error previewing page:", error);
    return new ApiResponse(res, 500, "Error previewing page");
  }
};

const deletePage = async (req: Request, res: Response, next: NextFunction) => {
  const pageRepo = new PageRepository(req.em);
  const pageId = req.params.pageId as string;
  const siteId = req.params.siteId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  try {
    const deleted = await pageRepo.deletePage(pageId, userId);
    if (!deleted) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    return new ApiResponse(res, 200, "Page deleted successfully", { pageId });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 404, "Site not found or you don't have permission to access it");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("deletePage", [pageId, userId], error);
    }
    logger.error("Error deleting page:", error);
    return new ApiResponse(res, 500, "Error deleting page");
  }
};

const getBreakpoints = async (req: Request, res: Response, next: NextFunction) => {
  const siteRepo = new SiteRepository(req.em);
  const pageId = req.params.pageId as string;
  const userId = req.user?.id;
  if (!userId) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  try {
    const site = await siteRepo.findOne({ pages: { id: pageId }, project: { owner: userId } });
    if (!site) {
      return new ApiResponse(res, 404, "Site not found or you don't have permission to access it");
    }
    return new ApiResponse(res, 200, "Breakpoints fetched successfully", { breakpoints: site.breakpoints });
  } catch (error) {
    if (error instanceof ForeignKeyConstraintViolationException) {
      return new ApiResponse(res, 404, "Page not found or you don't have permission to access it");
    }
    if (error instanceof ConstraintViolationException) {
      dbLogger.logQueryError("getBreakpoints", [pageId, userId], error);
    }
    logger.error("Error fetching breakpoints:", error);
    return new ApiResponse(res, 500, "Error fetching breakpoints");
  }
};

const createPageFromTemplate = async (req: Request, res: Response, next: NextFunction) => {
  const pageTemplateId = req.body.pageTemplateId as string;
  const pageRepo = new PageRepository(req.em);
  try {
    const adminProjectId = process.env.ADMIN_PROJECT_ID;
    if (!adminProjectId) return new ApiResponse(res, 500, "Admin project not configured");
    const templatePage = await pageRepo.findOne({ id: pageTemplateId, site: { project: { id: adminProjectId } } });
    if (!templatePage) {
      return new ApiResponse(res, 404, "Page template not found");
    }
    req.body.title = templatePage.title + " Copy";
    req.body.schemaJson = templatePage.schema?.schemaJson || {};
    return await savePageSchema(req, res, next);
  } catch (error) {
    logger.error("Error creating page from template:", error);
    return new ApiResponse(res, 500, "Error creating page from template");
  }
};

const getPageTemplates = async (req: Request, res: Response, next: NextFunction) => {
  const pageRepo = new PageRepository(req.em);
  try {
    const adminProjectId = process.env.ADMIN_PROJECT_ID;
    if (!adminProjectId) return new ApiResponse(res, 500, "Admin project not configured");
    const templatePages = await pageRepo.find({ isHome: false, site: { project: { id: adminProjectId } } });
    return new ApiResponse(res, 200, "Page templates fetched successfully", { templates: templatePages });
  } catch (error) {
    logger.error("Error fetching page templates:", error);
    return new ApiResponse(res, 500, "Error fetching page templates");
  }
};

export {
  createPageFromTemplate,
  getPageTemplates,
  createPage,
  getPages,
  getPageById,
  updatePage,
  deletePage,
  savePageSchema,
  getPageSchema,
  previewPage,
  getBreakpoints
};
