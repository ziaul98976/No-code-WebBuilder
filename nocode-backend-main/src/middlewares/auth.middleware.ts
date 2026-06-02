import { asyncHandler } from "../utils/asyncHandler.js";
import type { Request, Response, NextFunction } from "express";
import { ApiResponse } from "../utils/ApiResponse.js";
import { SessionRepository } from "../repositories/session.repository.js";
const authMiddleware = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  const headers = req.headers;
  const cookies = req.cookies;
  if (!headers || !cookies) {
    return new ApiResponse(res, 400, "Bad Request: Missing headers or cookies");
  }
  const sessionRepo = new SessionRepository(req.em);
  const sessionToken = cookies.sessionToken;
  if (!sessionToken) {
    return new ApiResponse(res, 401, "Unauthorized: No session token provided");
  }
  const session = await sessionRepo.findByToken(sessionToken);

  if (!session) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  if (session.expiresAt < new Date()) {
    await sessionRepo.delete(session.id);
    res.clearCookie("sessionToken", {
      httpOnly: process.env.NODE_ENV == "production" || process.env.NODE_ENV == "test" ? true : false,
      secure: process.env.NODE_ENV == "production" || process.env.NODE_ENV == "test" ? true : false,
      sameSite: process.env.NODE_ENV == "production"? "lax" : process.env.NODE_ENV == "test" ? "none" : "none",
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    return new ApiResponse(res, 401, "Unauthorized: Session expired");
  } else {
    // Update session expiration on each request
    session.expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // Extend by 7 days
    res.cookie("sessionToken", sessionToken, {
      httpOnly: process.env.NODE_ENV == "production" || process.env.NODE_ENV == "test" ? true : false,
      secure: process.env.NODE_ENV == "production" || process.env.NODE_ENV == "test" ? true : false,
      sameSite: process.env.NODE_ENV == "production"? "lax" : process.env.NODE_ENV == "test" ? "none" : "none",
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    req.em.persist(session).flush();
  }
  //update session
  const { user, ...userSession } = session;
  req.session = userSession;
  req.user = user;
  next();
});

const adminMiddleware = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return new ApiResponse(res, 401, "Unauthorized");
  }
  if (req.user.id !== process.env.ADMIN_USER_ID) {
    return new ApiResponse(res, 403, "Forbidden: Admins only");
  }
  next();
});

export { authMiddleware, adminMiddleware };
