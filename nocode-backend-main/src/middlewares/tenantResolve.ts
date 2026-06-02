import type { Request, Response, NextFunction } from "express";
import { SiteRepository } from "../repositories/site.repository.js";
import { Compiler } from "../webEngine/Compiler.js";
import { logger } from "../utils/logger.js";
export const tenantResolveMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  const tenantSubdomain = req.headers["x-tenant"] as string | undefined;
  const forwardedSecret = req.headers["x-forwarded-secret"] as string | undefined;
  if (!tenantSubdomain || !forwardedSecret) {
    next();
    return;
  }
  if (tenantSubdomain && forwardedSecret) {
    // Process the tenant resolution logic here
    if (forwardedSecret !== process.env.X_FORWARDED_SECRET) {
      return res.status(401).json({ message: "Request Origin Unauthorized" });
    }
    const siteRepo = new SiteRepository(req.em);
    try {
      const pathName = req.path;
      if (pathName.startsWith("/tp-api")) {
        siteRepo
          .findOne({ subdomain: tenantSubdomain }, { populate: ["project", "project.tenantsDB"] })
          .then((site) => {
            if (!site) {
              return res.status(404).json({ message: "Site not found" });
            }
            req.tenantDBName = site.project.tenantsDB?.DBName
            next();
          })
          .catch((err) => {
            logger.error("Error resolving tenant for tp-api:", err);
            return res.status(500).json({ message: "Internal Server Error" });
          });
        return;
      }

      logger.info(`Resolving tenant for subdomain: ${tenantSubdomain}, path: ${pathName}`);
      // populate pageSchema for the page
      const site = await siteRepo.findOne({ subdomain: tenantSubdomain }, { populate: ["pages", "pages.schema"] });
      if (!site) {
        return res.status(404).json({ message: "Site not found" });
      }
      const page = site.pages.getItems().find((p) => p.url === pathName);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      logger.info(`Found page for subdomain: ${tenantSubdomain}, path: ${pathName}`);
      const breakpoints = site.breakpoints || [576, 768, 992];
      // @ts-ignore
      const html = await Compiler.compileToHTML(page.schema.schemaJson.children as any[], breakpoints, site.project.id!);
      return res.send(html);
    } catch (err) {
      logger.error("Error reading static CSS file:", err);
      return res.status(500).send("Internal Server Error");
    }
  }
};
