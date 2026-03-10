import { Router } from "express";
import { requireAuth } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import * as captureController from "../controllers/capture.controller.js";
import { createCaptureSessionSchema, verifyCaptureSchema } from "../validators/capture.validator.js";

const router = Router();

router.post("/session", requireAuth, validate(createCaptureSessionSchema), captureController.createSession);
router.post("/verify", requireAuth, validate(verifyCaptureSchema), captureController.verifySession);

export default router;
