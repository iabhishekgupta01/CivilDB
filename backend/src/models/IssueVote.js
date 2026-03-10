import mongoose from "mongoose";
import { VOTE_TYPE } from "../constants/enums.js";

const issueVoteSchema = new mongoose.Schema(
  {
    issueId: { type: mongoose.Schema.Types.ObjectId, ref: "Issue", required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    voteType: { type: String, enum: Object.values(VOTE_TYPE), required: true }
  },
  { timestamps: true }
);

issueVoteSchema.index({ issueId: 1, userId: 1, voteType: 1 }, { unique: true });

export const IssueVote = mongoose.model("IssueVote", issueVoteSchema);
