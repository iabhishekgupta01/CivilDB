import { asyncHandler } from "../utils/asyncHandler.js";
import { ok } from "../utils/response.js";
import * as captureService from "../services/capture.service.js";

export const createSession = asyncHandler(async (req, res) => {
  const data = await captureService.createCaptureSession(req.user._id);
  return ok(res, data, "Capture session created", 201);
});

export const verifySession = asyncHandler(async (req, res) => {
  await captureService.verifyCaptureSession({
    userId: req.user._id,
    captureSessionId: req.body.captureSessionId,
    nonce: req.body.nonce,
    consume: false
  });

  return ok(res, { valid: true }, "Capture session is valid");
});
