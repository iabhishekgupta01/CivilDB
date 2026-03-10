import mongoose from "mongoose";
import { env } from "../config/env.js";
import { ISSUE_STATUS, MEDIA_KIND, VOTE_TYPE } from "../constants/enums.js";
import { Issue } from "../models/Issue.js";
import { IssueMedia } from "../models/IssueMedia.js";
import { IssueVote } from "../models/IssueVote.js";
import { IssueStatusHistory } from "../models/IssueStatusHistory.js";
import { IssueDispute } from "../models/IssueDispute.js";
import { ApiError } from "../utils/ApiError.js";
import { toGeoPoint } from "../utils/geo.js";
import { verifyCaptureSession } from "./capture.service.js";

const asObjectIdArray = (ids) => {
  for (const id of ids) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new ApiError(400, `Invalid media id: ${id}`);
    }
  }
  return ids.map((id) => new mongoose.Types.ObjectId(id));
};

const getDisputeWindowEnd = (fromDate = new Date()) => {
  const ms = env.resolutionDisputeWindowHours * 60 * 60 * 1000;
  return new Date(fromDate.getTime() + ms);
};

const getResolutionProof = async ({ proofMediaId, userId }) => {
  if (!proofMediaId) {
    throw new ApiError(400, "Resolution proof is required when marking issue as resolved");
  }

  if (!mongoose.Types.ObjectId.isValid(proofMediaId)) {
    throw new ApiError(400, "Invalid proof media id");
  }

  const media = await IssueMedia.findById(proofMediaId);
  if (!media) throw new ApiError(404, "Resolution proof media not found");
  if (media.uploadedBy.toString() !== userId.toString()) {
    throw new ApiError(403, "Resolution proof media must be uploaded by the acting staff");
  }
  if (media.kind !== MEDIA_KIND.RESOLUTION_PROOF) {
    throw new ApiError(400, "Proof media must be uploaded with kind 'resolution_proof'");
  }

  return media;
};

const autoCloseExpiredResolvedIssues = async () => {
  const now = new Date();
  const candidates = await Issue.find({
    status: ISSUE_STATUS.RESOLVED,
    disputeWindowEndsAt: { $lte: now }
  });

  for (const issue of candidates) {
    const hasOpenDispute = await IssueDispute.exists({
      issueId: issue._id,
      status: { $in: ["open", "reviewed"] }
    });

    if (hasOpenDispute) continue;

    const fromStatus = issue.status;
    issue.status = ISSUE_STATUS.CLOSED;
    issue.closedAt = now;
    await issue.save();

    await IssueStatusHistory.create({
      issueId: issue._id,
      fromStatus,
      toStatus: ISSUE_STATUS.CLOSED,
      changedBy: issue.currentAssigneeId || issue.reporterId,
      note: "Auto-closed after dispute window elapsed with no active dispute",
      proofMediaId: issue.resolutionProofMediaId || undefined
    });
  }
};

export const createIssue = async ({ user, payload }) => {
  await verifyCaptureSession({
    userId: user._id,
    captureSessionId: payload.captureContext.captureSessionId,
    nonce: payload.captureContext.nonce,
    consume: true
  });

  const mediaIds = payload.mediaIds || [];
  const objectMediaIds = asObjectIdArray(mediaIds);

  if (!objectMediaIds.length) {
    throw new ApiError(400, "At least one issue photo is required");
  }

  const mediaDocs = await IssueMedia.find({
    _id: { $in: objectMediaIds },
    uploadedBy: user._id
  });

  if (mediaDocs.length !== objectMediaIds.length) {
    throw new ApiError(400, "Some media IDs are invalid or not owned by user");
  }

  const issue = await Issue.create({
    reporterId: user._id,
    title: payload.title,
    description: payload.description,
    category: payload.category,
    department: payload.department,
    priority: payload.priority,
    location: toGeoPoint(payload.location.lat, payload.location.lon),
    locationAccuracyM: payload.location.accuracyM,
    primaryMediaId: objectMediaIds[0]
  });

  await IssueMedia.updateMany(
    { _id: { $in: objectMediaIds } },
    { $set: { issueId: issue._id } }
  );

  await IssueStatusHistory.create({
    issueId: issue._id,
    fromStatus: null,
    toStatus: ISSUE_STATUS.ISSUED,
    changedBy: user._id,
    note: "Issue reported"
  });

  return issue;
};

export const findDuplicates = async ({ lat, lon, category, radiusM }) => {
  const radius = Number(radiusM || env.duplicateRadiusMeters);

  const query = {
    location: {
      $near: {
        $geometry: toGeoPoint(lat, lon),
        $maxDistance: radius
      }
    },
    status: { $in: [ISSUE_STATUS.ISSUED, ISSUE_STATUS.VERIFIED, ISSUE_STATUS.IN_PROGRESS] }
  };

  if (category) query.category = category;

  return Issue.find(query)
    .select("title category status location upvotesCount createdAt")
    .limit(10)
    .lean();
};

export const listIssues = async ({ user, query }) => {
  await autoCloseExpiredResolvedIssues();

  const { status, category, my, lat, lon, radiusM, page, limit } = query;
  const filter = {};

  if (status) filter.status = status;
  if (category) filter.category = category;
  if (my) filter.reporterId = user._id;

  if (lat !== undefined && lon !== undefined) {
    filter.location = {
      $near: {
        $geometry: toGeoPoint(lat, lon),
        $maxDistance: Number(radiusM || 2000)
      }
    };
  }

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Issue.find(filter)
      .populate("reporterId", "name role")
      .populate("primaryMediaId", "storage.url watermark.processedUrl")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Issue.countDocuments(filter)
  ]);

  return {
    items,
    pagination: {
      total,
      page,
      limit,
      pages: Math.ceil(total / limit)
    }
  };
};

export const getIssueById = async (issueId) => {
  await autoCloseExpiredResolvedIssues();

  const issue = await Issue.findById(issueId)
    .populate("reporterId", "name role")
    .populate("primaryMediaId", "storage.url watermark.processedUrl captureMeta")
    .populate("resolutionProofMediaId", "storage.url watermark.processedUrl kind")
    .lean();

  if (!issue) throw new ApiError(404, "Issue not found");

  const [timeline, disputes] = await Promise.all([
    IssueStatusHistory.find({ issueId }).sort({ createdAt: -1 }).lean(),
    IssueDispute.find({ issueId }).sort({ createdAt: -1 }).lean()
  ]);

  return { issue, timeline, disputes };
};

export const upvoteIssue = async ({ issueId, userId }) => {
  const issue = await Issue.findById(issueId);
  if (!issue) throw new ApiError(404, "Issue not found");

  try {
    await IssueVote.create({ issueId, userId, voteType: VOTE_TYPE.UPVOTE });
  } catch (_err) {
    throw new ApiError(409, "Issue already upvoted by this user");
  }

  issue.upvotesCount += 1;
  await issue.save();

  return issue;
};

export const verifyIssue = async ({ issueId, userId }) => {
  const issue = await Issue.findById(issueId);
  if (!issue) throw new ApiError(404, "Issue not found");

  try {
    await IssueVote.create({ issueId, userId, voteType: VOTE_TYPE.VERIFY });
  } catch (_err) {
    throw new ApiError(409, "Issue already verified by this user");
  }

  issue.verificationsCount += 1;
  if (issue.status === ISSUE_STATUS.ISSUED) {
    issue.status = ISSUE_STATUS.VERIFIED;
    issue.verifiedAt = new Date();
    await IssueStatusHistory.create({
      issueId: issue._id,
      fromStatus: ISSUE_STATUS.ISSUED,
      toStatus: ISSUE_STATUS.VERIFIED,
      changedBy: userId,
      note: "Verified by community"
    });
  }
  await issue.save();

  return issue;
};

export const updateIssueStatus = async ({ issueId, userId, payload }) => {
  await autoCloseExpiredResolvedIssues();

  const issue = await Issue.findById(issueId);
  if (!issue) throw new ApiError(404, "Issue not found");

  if (payload.toStatus === ISSUE_STATUS.CLOSED) {
    throw new ApiError(403, "Issues are closed automatically after dispute window");
  }

  const fromStatus = issue.status;
  issue.status = payload.toStatus;

  if (payload.toStatus === ISSUE_STATUS.RESOLVED) {
    const proofMedia = await getResolutionProof({ proofMediaId: payload.proofMediaId, userId });
    issue.resolvedAt = new Date();
    issue.closedAt = null;
    issue.resolutionProofMediaId = proofMedia._id;
    issue.disputeWindowEndsAt = getDisputeWindowEnd(issue.resolvedAt);
    proofMedia.issueId = issue._id;
    await proofMedia.save();
  } else {
    issue.disputeWindowEndsAt = null;
  }

  if (payload.note) issue.authorityFeedback = payload.note;

  await issue.save();

  await IssueStatusHistory.create({
    issueId: issue._id,
    fromStatus,
    toStatus: payload.toStatus,
    changedBy: userId,
    note: payload.note,
    proofMediaId: payload.proofMediaId || undefined
  });

  return issue;
};

export const createDispute = async ({ issueId, userId, payload }) => {
  await autoCloseExpiredResolvedIssues();

  const issue = await Issue.findById(issueId);
  if (!issue) throw new ApiError(404, "Issue not found");

  if (issue.status !== ISSUE_STATUS.RESOLVED) {
    throw new ApiError(409, "Only resolved issues can be disputed");
  }

  if (!issue.disputeWindowEndsAt || issue.disputeWindowEndsAt <= new Date()) {
    throw new ApiError(409, "Dispute window has expired for this issue");
  }

  const existingOpenDispute = await IssueDispute.findOne({
    issueId,
    status: { $in: ["open", "reviewed"] }
  });

  if (existingOpenDispute) {
    throw new ApiError(409, "A dispute for this issue is already under review");
  }

  const dispute = await IssueDispute.create({
    issueId,
    raisedBy: userId,
    reason: payload.reason,
    evidenceMediaIds: payload.evidenceMediaIds || []
  });

  const fromStatus = issue.status;
  issue.status = ISSUE_STATUS.DISPUTED;
  await issue.save();

  await IssueStatusHistory.create({
    issueId: issue._id,
    fromStatus,
    toStatus: ISSUE_STATUS.DISPUTED,
    changedBy: userId,
    note: "Citizen dispute raised"
  });

  return dispute;
};

export const reviewDispute = async ({ disputeId, adminUserId, payload }) => {
  await autoCloseExpiredResolvedIssues();

  const dispute = await IssueDispute.findById(disputeId);
  if (!dispute) throw new ApiError(404, "Dispute not found");

  dispute.status = payload.decision;
  dispute.reviewedBy = adminUserId;
  dispute.reviewedAt = new Date();
  dispute.adminNote = payload.adminNote;
  await dispute.save();

  const issue = await Issue.findById(dispute.issueId);
  if (!issue) throw new ApiError(404, "Issue not found");

  const fromStatus = issue.status;
  issue.status = payload.decision === "accepted" ? ISSUE_STATUS.IN_PROGRESS : ISSUE_STATUS.RESOLVED;
  if (issue.status === ISSUE_STATUS.RESOLVED) {
    issue.resolvedAt = new Date();
    issue.disputeWindowEndsAt = getDisputeWindowEnd(issue.resolvedAt);
  } else {
    issue.disputeWindowEndsAt = null;
  }
  await issue.save();

  await IssueStatusHistory.create({
    issueId: issue._id,
    fromStatus,
    toStatus: issue.status,
    changedBy: adminUserId,
    note: payload.adminNote || `Dispute ${payload.decision}`
  });

  return { dispute, issue };
};

export const getAdminDisputes = async () => {
  return IssueDispute.find({ status: { $in: ["open", "reviewed"] } })
    .populate("issueId", "title status category")
    .populate("raisedBy", "name role")
    .sort({ createdAt: -1 })
    .lean();
};

export const getStaffQueue = async () => {
  await autoCloseExpiredResolvedIssues();

  return Issue.find({ status: { $in: [ISSUE_STATUS.VERIFIED, ISSUE_STATUS.IN_PROGRESS, ISSUE_STATUS.DISPUTED] } })
    .populate("reporterId", "name")
    .populate("primaryMediaId", "storage.url watermark.processedUrl")
    .sort({ createdAt: -1 })
    .lean();
};
