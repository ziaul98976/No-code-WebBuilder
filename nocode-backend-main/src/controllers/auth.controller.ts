import { UserRepository } from "../repositories/user.repository.js";
import { AccountRepository } from "../repositories/account.repository.js";
import { SessionRepository } from "../repositories/session.repository.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import type { Request, Response, NextFunction } from "express";
import z from "zod";
import { hashPassword, verifyPassword, generateRandomToken } from "../utils/crypto.js";
import { logger } from "../utils/logger.js";

/*
{
    "session": {
      "id": "DzRq9RsyIC0KxRk6Z7wQCZ5frepmd8Qp",
      "userId": "TPUx5lADqkVPJQzHzawU2rVE7z8CnwHq",
      "token": "GpVZoFPRMdiaMQbXorQ1HJtw2zzeS7DZ",
      "expiresAt": "2026-03-17T07:54:17.431Z",
      "ipAddress": "223.225.57.91",
      "userAgent": "PostmanRuntime/7.51.1",
      "createdAt": "2026-03-05T07:52:28.200Z",
      "updatedAt": "2026-03-10T07:54:17.431Z",
    },
    "user": {
      "id": "TPUx5lADqkVPJQzHzawU2rVE7z8CnwHq",
      "name": "Aftab Ansari",
      "email": "aftabansarisat7@gmail.com",
      "emailVerified": true,
      "image": null,
      "createdAt": "2026-02-05T07:53:26.860Z",
      "updatedAt": "2026-02-05T07:54:46.485Z",
    }
}
 */
const SessionSchema = z.object({
  id: z.string(),
  userId: z.string(),
  token: z.string(),
  expiresAt: z.string(),
  ipAddress: z.string().nullable(),
  userAgent: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string()
});

const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  emailVerified: z.boolean(),
  image: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string()
});

const SignUpSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long"),
  image: z.url("Invalid image URL").nullable().optional()
});

const SignInSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters long")
});

type SignUpInput = z.infer<typeof SignUpSchema>;
type SignInInput = z.infer<typeof SignInSchema>;

export async function signUpEmail(req: Request, res: Response, next: NextFunction) {
  const { name, email, password, image } = req.body as SignUpInput;
  const userRepo = new UserRepository(req.em);
  const accountRepo = new AccountRepository(req.em);
  try {
    // Validate input
    const validationResult = SignUpSchema.safeParse({ name, email, password, image });
    if (!validationResult.success) {
      const errors = validationResult.error.issues;
      const message = validationResult.error.message;
      return new ApiResponse(res, 400, message, null, errors);
    }

    // Check if user already exists
    const existingUser = await userRepo.findByEmail(email);
    if (existingUser) {
      return new ApiResponse(res, 400, "Email is already registered");
    }

    // Create new user
    // @fixme implement email verification flow instead of directly marking email as verified, for now we will mark it as verified to simplify the flow and testing
    const user = await userRepo.createUser({ name, email, image: image || undefined, emailVerified: true });

    // Create account for the user
    const accountId = generateRandomToken(16);
    const passwordHash = await hashPassword(password);
    await accountRepo.createAccount({ accountId, user: user, providerId: "email", passwordHash });
    return new ApiResponse(res, 201, "User registered successfully", { user });
  } catch (error) {
    console.error("Error during sign up:", error);
    return new ApiResponse(res, 500, "Error during sign up");
  }
}
export async function signInEmail(req: Request, res: Response, next: NextFunction) {
  console.log("Sign in request body:", req.body);
  const { email, password } = req.body as SignInInput;
  const userRepo = new UserRepository(req.em);
  const accountRepo = new AccountRepository(req.em);
  try {
    // Validate input
    const validationResult = SignInSchema.safeParse({ email, password });
    if (!validationResult.success) {
      const errors = validationResult.error.issues;
      const message = validationResult.error.message;
      return new ApiResponse(res, 400, message, null, errors);
    }

    // Find user by email
    const user = await userRepo.findByEmail(email, true);
    console.log(typeof user, user);
    if (!user) {
      return new ApiResponse(res, 400, "Invalid email or password");
    } else if (!user.emailVerified) {
      return new ApiResponse(res, 400, "Email not verified. Please verify your email before signing in.");
    }

    // Find account for the user
    const account = await accountRepo.findOne({ user: user, providerId: "email" });
    if (!account || !account.passwordHash) {
      return new ApiResponse(res, 400, "Invalid email or password");
    }

    // Verify password
    const isPasswordValid = await verifyPassword(account.passwordHash, password);
    if (!isPasswordValid) {
      return new ApiResponse(res, 400, "Invalid email or password");
    }
    const sessionToken = generateRandomToken(16);
    const sessionRepo = new SessionRepository(req.em);
    const session = await sessionRepo.createSession({
      user: user,
      account: account,
      token: sessionToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      ipAddress: req.ip,
      userAgent: req.headers["user-agent"] || undefined
    });
    res.cookie("sessionToken", sessionToken, {
      httpOnly: process.env.NODE_ENV == "production" || process.env.NODE_ENV == "test" ? true : false,
      secure: process.env.NODE_ENV == "production" || process.env.NODE_ENV == "test" ? true : false,
      sameSite: process.env.NODE_ENV == "production"? "lax" : process.env.NODE_ENV == "test" ? "none" : "none",
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    return new ApiResponse(res, 200, "Sign in successful", { session: session, user: user });
  } catch (error) {
    console.error("Error during sign in:", error);
    return new ApiResponse(res, 500, "Error during sign in");
  }
}
export async function signOut(req: Request, res: Response, next: NextFunction) {
  const sessionRepo = new SessionRepository(req.em);
  try {
    const sessionToken = req.cookies.sessionToken;
    if (!sessionToken) {
      return new ApiResponse(res, 400, "No session token provided");
    }
    const deleted = await sessionRepo.deleteByToken(sessionToken);
    if (!deleted) {
      return new ApiResponse(res, 400, "Invalid session token");
    }
    res.clearCookie("sessionToken", { httpOnly: true, secure: true, sameSite: "none" });
    return new ApiResponse(res, 200, "Sign out successful");
  } catch (error) {
    console.error("Error during sign out:", error);
    return new ApiResponse(res, 500, "Error during sign out");
  }
}
export async function getSession(req: Request, res: Response, next: NextFunction) {
  const sessionRepo = new SessionRepository(req.em);
  try {
    const sessionToken = req.cookies.sessionToken;
    if (!sessionToken) {
      return new ApiResponse(res, 400, "No session token provided");
    }
    const session = await sessionRepo.findByToken(sessionToken);
    if (!session) {
      return new ApiResponse(res, 400, "Invalid session token");
    }
    const userRepo = new UserRepository(req.em);
    const user = await userRepo.findOne({ id: session.user.id });
    if (!user) {
      return new ApiResponse(res, 400, "User not found for the session");
    }
    return new ApiResponse(res, 200, "Session retrieved successfully", { session, user });
  } catch (error) {
    console.error("Error retrieving session:", error);
    return new ApiResponse(res, 500, "Error retrieving session");
  }
}
