import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { upload } from "../middlewares/upload.js";
import { validate } from "../middlewares/validate.js";
import { mediaUploadBodySchema } from "../validators/media.validator.js";
import * as mediaController from "../controllers/media.controller.js";

const router = Router();

router.post(
  "/upload",
  requireAuth,
  upload.single("file"),
  validate(mediaUploadBodySchema),
  mediaController.uploadMedia
);

export default router;
