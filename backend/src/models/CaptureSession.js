import mongoose from "mongoose";

const captureSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    nonce: { type: String, required: true, unique: true },
    issuedAt: { type: Date, required: true },
    expiresAt: { type: Date, required: true, index: true },
    status: { type: String, enum: ["issued", "consumed", "expired"], default: "issued", index: true }
  },
  { timestamps: true }
);

captureSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const CaptureSession = mongoose.model("CaptureSession", captureSessionSchema);
