import { nanoid } from "nanoid";
import { env } from "../config/env.js";
import { CaptureSession } from "../models/CaptureSession.js";
import { ApiError } from "../utils/ApiError.js";

export const createCaptureSession = async (userId) => {
  const issuedAt = new Date();
  const expiresAt = new Date(issuedAt.getTime() + env.captureSessionTtlSeconds * 1000);
  const nonce = nanoid(24);

  const session = await CaptureSession.create({
    userId,
    nonce,
    issuedAt,
    expiresAt,
    status: "issued"
  });

  return {
    captureSessionId: session._id,
    nonce: session.nonce,
    serverTime: issuedAt,
    expiresAt: session.expiresAt
  };
};

export const verifyCaptureSession = async ({ userId, captureSessionId, nonce, consume = false }) => {
  const session = await CaptureSession.findById(captureSessionId);
  if (!session) throw new ApiError(400, "Invalid capture session");
  if (session.userId.toString() !== userId.toString()) throw new ApiError(403, "Capture session mismatch");
  if (session.nonce !== nonce) throw new ApiError(400, "Invalid capture nonce");
  if (session.status !== "issued") throw new ApiError(400, "Capture session already used");
  if (session.expiresAt.getTime() < Date.now()) {
    session.status = "expired";
    await session.save();
    throw new ApiError(400, "Capture session expired");
  }

  if (consume) {
    session.status = "consumed";
    await session.save();
  }

  return session;
};
