import mongoose from "mongoose";
import { CAPTURE_MODE, MEDIA_KIND } from "../constants/enums.js";

const issueMediaSchema = new mongoose.Schema(
  {
    issueId: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", index: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    kind: { type: String, enum: Object.values(MEDIA_KIND), required: true },
    storage: {
      provider: { type: String, default: "local" },
      key: { type: String, required: true },
      url: { type: String, required: true },
      mimeType: { type: String, required: true },
      sizeBytes: { type: Number, required: true }
    },
    hashSha256: { type: String, required: true, index: true },
    captureMeta: {
      captureMode: { type: String, enum: Object.values(CAPTURE_MODE), required: true },
      deviceCapturedAt: Date,
      serverReceivedAt: { type: Date, required: true },
      serverVerifiedAt: Date,
      latitude: Number,
      longitude: Number,
      accuracyM: Number,
      timeSkewMs: Number,
      captureSessionId: { type: mongoose.Schema.Types.ObjectId, ref: "CaptureSession" },
      captureNonce: String
    },
    watermark: {
      isEmbedded: { type: Boolean, default: false },
      watermarkText: String,
      processedUrl: String,
      processedKey: String
    }
  },
  { timestamps: true }
);

export const IssueMedia = mongoose.model("IssueMedia", issueMediaSchema);
