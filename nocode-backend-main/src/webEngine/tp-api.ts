import { TenantsDB } from "./tenantsDb.js";
import { Router } from "express";
import argon2 from "argon2";
import { logger } from "../utils/logger.js";
import crypto from "crypto";
import type { Request, Response } from "express";
import { TpFormRepository } from "../repositories/tp_form.repository.js";
import { TenantsDBRepository } from "../repositories/tenantsDB.repository.js";
import { Compiler, ValidationError } from "./Compiler.js";
const tpRouter = Router();

export const handleSignUpEmail = async (req: Request, res: Response) => {
  logger.debug("Received sign-up request with body:" + JSON.stringify(req.body));
  const { email, password, ...restData } = req.body;
  const formName = "authSignUpEmail";
  const collectionName = "user";
  const tpFormRepo = new TpFormRepository();
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  try {
    if (req.tenantDBName) {
      logger.debug(`Handling sign-up for tenantDB: ${req.tenantDBName}, email: ${email}`);
      const tenantDB = TenantsDB.getInstance().getDb(req.tenantDBName);
      console.log("Checking if user already exists with email:", email);
      const existingUser = await tenantDB.collection(collectionName).findOne({ email });
      if (existingUser) {
        return res.status(400).json({ message: "Email already exists" });
      }
      console.log("No existing user found, proceeding to create new user");
      const hashedPassword = await getHashedPassword(password);
      const newUser = { email, password: hashedPassword, ...restData, createdAt: new Date() };
      await tenantDB.collection(collectionName).insertOne(newUser);
      console.log("New user created successfully with email:", email);
      return res.status(201).json({ message: "Signup successful" });
    }
  } catch (error) {
    console.error("Error during sign-up process:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
  return res.status(400).json({ message: "Tenant database not found" });
};

export const handleSignInEmail = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const collectionName = "user";
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }
  try {
    if (req.tenantDBName) {
      const tenantDB = TenantsDB.getInstance().getDb(req.tenantDBName);
      const user = await tenantDB.collection(collectionName).findOne({ email });
      if (!user) {
        return res.status(400).json({ message: "Invalid email or password" });
      }
      // Here you would typically verify the password
      const isMatch = await verifyPassword(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: "Invalid email or password" });
      }
      const sessionToken = crypto.randomBytes(64).toString("hex");
      const expiryTime = getTokenExpiryTime();
      const cookieOptions: any = {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: expiryTime
      };
      res.cookie("tp_session", sessionToken, cookieOptions);
      if (tenantDB.collection("sessions") === undefined) {
        await tenantDB.createCollection("sessions");
      }
      await tenantDB
        .collection("sessions")
        .insertOne({ userId: user._id, sessionToken, expiry: new Date(Date.now() + expiryTime), createdAt: new Date() });
      return res.status(200).json({ message: "Sign-in successful" });
    }
  } catch (error) {
    console.log("Error during sign-in process:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const handleDynamicFormSubmission = async (req: Request, res: Response) => {
  const userId = req.tpUserId ? req.tpUserId : null;
  if (!userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const tenantDBName = req.tenantDBName;
  if (!tenantDBName) {
    logger.error(`Tenant database name not found in request for ${tenantDBName}`);
    return res.status(500).json({ message: "Internal Server Error" });
  }
  const formName = req.params.formName as string;
  const tenantsDBRepo = new TenantsDBRepository();
  try {
    const tenantsDBRecord = await tenantsDBRepo.getTenantDBByDBName(tenantDBName, {
      populate: ["project", "project.tpForms", "project.tenantsDB", "project.tenantsDB.tpCollections"]
    });
    if (!tenantsDBRecord) {
      logger.error(`TenantsDB record not found for database name: ${tenantDBName}`);
      return res.status(500).json({ message: "Internal Server Error" });
    }
    const project = tenantsDBRecord.project;
    const tpForm = project.tpForms.getItems().find((form) => form.formName === formName);
    const tpCollection = tpForm.tpCollection;
    if (Compiler.restrictedForms.includes(formName)) {
      logger.error(`Form name ${formName} is reserved for platform routes`);
      return res.status(400).json({ message: "Invalid form name" });
    }
    if (!tpForm || !tpCollection) {
      logger.error(`Form or collection not found for form name: ${formName} in project: ${project.name}`);
      return res.status(404).json({ message: "Form not found" });
    }
    const data = req.body;
    const schema = tpForm.formSchema;
    const collectionName = tpCollection.collectionName ;
    const validatedData = Compiler.validateDataAgainstSchema(data, schema);
    await Compiler.insertDataIntoTenantDB(tenantDBName, collectionName, { ...validatedData, userId });
    return res.status(200).json({ message: "Form submission received" });
  } catch (error) {
    if(error instanceof ValidationError) {
      logger.warn(`Validation error during form submission for form ${formName} in tenantDB ${tenantDBName}: ${error.message}`);
      return res.status(400).json({ message: `Validation error: ${error.message}` });
    }
    logger.error("Error during dynamic form submission:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const handleStaticFormSubmission = async (req: Request, res: Response) => {
  const tenantDBName = req.tenantDBName;
  if (!tenantDBName) {
    logger.error(`Tenant database name not found in request for static form submission`);
    return res.status(500).json({ message: "Internal Server Error" });
  }
  const formName = req.params.formName as string;
  if (Compiler.restrictedForms.includes(formName)) {
    logger.error(`Form name ${formName} is reserved for platform routes`);
    return res.status(400).json({ message: "Invalid form name" });
  }
  const tenantsDBRepo = new TenantsDBRepository();
  try {
    const tenantsDBRecord = await tenantsDBRepo.getTenantDBByDBName(tenantDBName, {
      populate: ["project", "project.tpForms", "project.tpForms.tpCollection"]
    });
    if (!tenantsDBRecord) {
      logger.error(`TenantsDB record not found for database name: ${tenantDBName}`);
      return res.status(500).json({ message: "Internal Server Error" });
    }
    const project = tenantsDBRecord.project;
    const tpForm = project.tpForms.getItems().find((form) => form.formName === formName);
    const tpCollection = tpForm.tpCollection;
    if (Compiler.restrictedForms.includes(formName)) {
      logger.error(`Form name ${formName} is reserved for platform routes`);
      return res.status(400).json({ message: "Invalid form name" });
    }
    if (!tpForm || !tpCollection) {
      logger.error(`Form or collection not found for form name: ${formName} in project: ${project.name}`);
      return res.status(404).json({ message: "Form not found" });
    }
    const data = req.body;
    const schema = tpForm.formSchema;
    const collectionName = tpCollection.collectionName;
    const validatedData = Compiler.validateDataAgainstSchema(data, schema);
    await Compiler.insertDataIntoTenantDB(tenantDBName, collectionName, { ...validatedData });
    return res.status(200).json({ message: "Form submission received" });
  } catch (error) {
    logger.error("Error during static form submission:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

export const authMiddleware = async (req: Request, res: Response, next: Function) => {
  const sessionToken = req.cookies.tp_session;
  if (!sessionToken) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    if (req.tenantDBName) {
      const tenantDB = TenantsDB.getInstance().getDb(req.tenantDBName);
      if (tenantDB.collection("sessions") === undefined) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      const session = await tenantDB.collection("sessions").findOne({ sessionToken });
      if (!session || new Date(session.expiry) < new Date()) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      // update session document and extend expiry time also update cookie expiry time
      const newExpiryTime = getTokenExpiryTime();
      await tenantDB.collection("sessions").updateOne({ sessionToken }, { $set: { expiry: new Date(Date.now() + newExpiryTime) } });
      res.cookie("tp_session", sessionToken, {
        httpOnly: true,
        secure: true,
        sameSite: "none",
        maxAge: newExpiryTime
      });
      req.tpUserId = session.userId;
      next();
    } else {
      return res.status(400).json({ message: "Tenant database not found" });
    }
  } catch (error) {
    console.log("Error during authentication process:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
export const getSecretKey = () => {
  return process.env.TP_API_SECRET_KEY || "default_secret_key";
};

export const getHashedPassword = async (password: string) => {
  return await argon2.hash(password);
};

export const verifyPassword = async (password: string, hashedPassword: string) => {
  return await argon2.verify(hashedPassword, password);
};

export const getTokenExpiryTime = () => {
  return 60 * 60 * 1000; // 1 hour
};
tpRouter.post("/auth/signUp/email", handleSignUpEmail);
tpRouter.post("/auth/signIn/email", handleSignInEmail);
tpRouter.post("/submit-form/:formName", handleStaticFormSubmission);
const protectedRouter = Router();
protectedRouter.use(authMiddleware);
protectedRouter.get("/", (req: Request, res: Response) => {
  res.status(200).json({ message: "Protected route accessed successfully" });
});
protectedRouter.post("/submit-form/:formName", handleDynamicFormSubmission);
tpRouter.use("/protected", protectedRouter);
export { tpRouter };
