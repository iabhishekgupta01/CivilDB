import { z } from "zod";

export const createCaptureSessionSchema = z.object({});

export const verifyCaptureSchema = z.object({
  captureSessionId: z.string().min(12),
  nonce: z.string().min(12)
});
