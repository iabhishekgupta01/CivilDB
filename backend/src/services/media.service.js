import path from "path";
import { env } from "../config/env.js";
import { IssueMedia } from "../models/IssueMedia.js";
import { ApiError } from "../utils/ApiError.js";
import { sha256File } from "../utils/file.js";
import { watermarkImage } from "./watermark.service.js";
import { verifyCaptureSession } from "./capture.service.js";

export const uploadMedia = async ({ userId, file, body }) => {
  if (!file) throw new ApiError(400, "Image file is required");

  await verifyCaptureSession({
    userId,
    captureSessionId: body.captureSessionId,
    nonce: body.nonce,
    consume: false
  });

  const serverReceivedAt = new Date();
  const deviceCapturedAt = body.deviceCapturedAt ? new Date(body.deviceCapturedAt) : null;
  const timeSkewMs = deviceCapturedAt ? serverReceivedAt.getTime() - deviceCapturedAt.getTime() : null;

  if (timeSkewMs !== null && Math.abs(timeSkewMs) > env.maxCaptureSkewSeconds * 1000) {
    throw new ApiError(400, "Capture timestamp skew too large. Please retake photo live.");
  }

  const hashSha256 = await sha256File(file.path);
  const serverVerifiedAt = new Date();
  const hashShort = hashSha256.slice(0, 12);

  const wm = await watermarkImage({
    originalAbsPath: file.path,
    issueId: "pending",
    latitude: body.latitude,
    longitude: body.longitude,
    serverVerifiedAt,
    hashShort
  });

  const baseUrl = `/uploads`;
  const originalUrl = `${baseUrl}/original/${path.basename(file.path)}`;
  const processedUrl = `${baseUrl}/processed/${wm.processedFileName}`;

  const media = await IssueMedia.create({
    uploadedBy: userId,
    kind: body.kind,
    storage: {
      provider: "local",
      key: path.basename(file.path),
      url: originalUrl,
      mimeType: file.mimetype,
      sizeBytes: file.size
    },
    hashSha256,
    captureMeta: {
      captureMode: body.captureMode,
      deviceCapturedAt,
      serverReceivedAt,
      serverVerifiedAt,
      latitude: body.latitude,
      longitude: body.longitude,
      accuracyM: body.accuracyM,
      timeSkewMs,
      captureSessionId: body.captureSessionId,
      captureNonce: body.nonce
    },
    watermark: {
      isEmbedded: true,
      watermarkText: `Lat:${Number(body.latitude).toFixed(5)} Lon:${Number(body.longitude).toFixed(5)} UTC:${serverVerifiedAt.toISOString()}`,
      processedUrl,
      processedKey: wm.processedFileName
    }
  });

  return media;
};
