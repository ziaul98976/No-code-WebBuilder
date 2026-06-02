import { Router } from "express";
import type { Request, Response } from "express";
import { projectRouter } from "./project.route.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { upload } from "../middlewares/multer.middleware.js";
import { imageUploadRouter } from "../routes/image_upload.route.js";
import { componentRouter } from "./component.route.js";
import { templateRouter } from "./template.route.js";
import { pageRouter } from "./page.route.js";
import { siteRouter } from "./site.route.js";
import { userDBRouter } from "./userDB.route.js";
import { aiEditorRouter } from "./aiEditor.route.js";
const apiRouter = Router();

apiRouter.use("/component", componentRouter);
apiRouter.use("/template", templateRouter);
apiRouter.use('/upload', upload.single("image"), imageUploadRouter);
apiRouter.use("/project", projectRouter);
apiRouter.use("/site", siteRouter);
apiRouter.use("/page", pageRouter);
apiRouter.use("/userdb", userDBRouter);
apiRouter.use("/ai-editor", aiEditorRouter);
apiRouter.use("/", async (req: Request, res: Response) => {
  return new ApiResponse(res, 403, "Forbidden", { });
});

export { apiRouter };
