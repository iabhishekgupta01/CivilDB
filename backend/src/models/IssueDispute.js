import mongoose from "mongoose";

const issueDisputeSchema = new mongoose.Schema(
  {
    issueId: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", required: true, index: true },
    raisedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    reason: { type: String, required: true },
    evidenceMediaIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "IssueMedia" }],
    status: { type: String, enum: ["open", "reviewed", "accepted", "rejected"], default: "open", index: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
    adminNote: String
  },
  { timestamps: true }
);

export const IssueDispute = mongoose.model("IssueDispute", issueDisputeSchema);
