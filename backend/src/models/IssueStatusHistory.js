import mongoose from "mongoose";

const issueStatusHistorySchema = new mongoose.Schema(
  {
    issueId: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", required: true, index: true },
    fromStatus: { type: String },
    toStatus: { type: String, required: true },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    note: String,
    proofMediaId: { type: mongoose.Schema.Types.ObjectId, ref: "IssueMedia" }
  },
  { timestamps: true }
);

export const IssueStatusHistory = mongoose.model("IssueStatusHistory", issueStatusHistorySchema);
