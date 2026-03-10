import mongoose from "mongoose";
import { ISSUE_PRIORITY, ISSUE_STATUS } from "../constants/enums.js";

const issueSchema = new mongoose.Schema(
  {
    reporterId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    department: { type: String, required: true, trim: true },
    priority: {
      type: String,
      enum: Object.values(ISSUE_PRIORITY),
      default: ISSUE_PRIORITY.MEDIUM
    },
    status: {
      type: String,
      enum: Object.values(ISSUE_STATUS),
      default: ISSUE_STATUS.ISSUED,
      index: true
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
        default: "Point"
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: (value) => Array.isArray(value) && value.length === 2,
          message: "Coordinates must be [longitude, latitude]"
        }
      }
    },
    locationAccuracyM: Number,
    addressText: String,
    currentAssigneeId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    upvotesCount: { type: Number, default: 0 },
    verificationsCount: { type: Number, default: 0 },
    commentsCount: { type: Number, default: 0 },
    primaryMediaId: { type: mongoose.Schema.Types.ObjectId, ref: "IssueMedia" },
    resolutionProofMediaId: { type: mongoose.Schema.Types.ObjectId, ref: "IssueMedia" },
    authorityFeedback: String,
    verifiedAt: Date,
    resolvedAt: Date,
    disputeWindowEndsAt: Date,
    closedAt: Date
  },
  { timestamps: true }
);

issueSchema.index({ location: "2dsphere" });
issueSchema.index({ category: 1, status: 1 });
issueSchema.index({ createdAt: -1 });

export const Issue = mongoose.model("Issue", issueSchema);
