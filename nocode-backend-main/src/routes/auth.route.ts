import { Router } from "express";
const authRouter = Router();
import { signUpEmail, signInEmail, signOut, getSession } from "../controllers/auth.controller.js";
import { asyncHandler } from "../utils/asyncHandler.js";
authRouter.post("/sign-up/email", asyncHandler(signUpEmail));
authRouter.post("/sign-in/email", asyncHandler(signInEmail));
authRouter.post("/sign-out", asyncHandler(signOut));
authRouter.get("/get-session", asyncHandler(getSession));
export { authRouter };