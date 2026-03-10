import { z } from "zod";
import { CAPTURE_MODE, MEDIA_KIND } from "../constants/enums.js";

export const mediaUploadBodySchema = z.object({
  kind: z.enum([MEDIA_KIND.ISSUE_PHOTO, MEDIA_KIND.RESOLUTION_PROOF, MEDIA_KIND.PROFILE_PHOTO]),
  captureMode: z.enum([CAPTURE_MODE.LIVE_CAMERA, CAPTURE_MODE.FILE_UPLOAD]).default(CAPTURE_MODE.FILE_UPLOAD),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  accuracyM: z.coerce.number().optional(),
  deviceCapturedAt: z.string().datetime().optional(),
  captureSessionId: z.string().min(12),
  nonce: z.string().min(12)
});
