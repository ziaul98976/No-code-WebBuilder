import "express";
import type { EntityManager } from "@mikro-orm/postgresql";
import { auth } from "../utils/auth.js";
declare global {
  namespace Express {
    interface Request {
      em: EntityManager;
      session?: ReturnType<typeof auth.api.getSession>["session"];
      user?: ReturnType<typeof auth.api.getSession>["user"];
      tenantDBName?: string;
      tpUserId?: string;
    }
  }
}
export {};
