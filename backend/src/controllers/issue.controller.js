import { asyncHandler } from "../utils/asyncHandler.js";
import { ok } from "../utils/response.js";
import * as issueService from "../services/issue.service.js";

export const createIssue = asyncHandler(async (req, res) => {
  const issue = await issueService.createIssue({ user: req.user, payload: req.body });
  return ok(res, { issue }, "Issue created", 201);
});

export const findDuplicates = asyncHandler(async (req, res) => {
  const duplicates = await issueService.findDuplicates(req.query);
  return ok(res, { duplicates }, "Duplicate search completed");
});

export const listIssues = asyncHandler(async (req, res) => {
  const data = await issueService.listIssues({ user: req.user, query: req.query });
  return ok(res, data, "Issues fetched");
});

export const getIssueById = asyncHandler(async (req, res) => {
  const data = await issueService.getIssueById(req.params.issueId);
  return ok(res, data, "Issue details fetched");
});

export const upvoteIssue = asyncHandler(async (req, res) => {
  const issue = await issueService.upvoteIssue({ issueId: req.params.issueId, userId: req.user._id });
  return ok(res, { issue }, "Issue upvoted");
});

export const verifyIssue = asyncHandler(async (req, res) => {
  const issue = await issueService.verifyIssue({ issueId: req.params.issueId, userId: req.user._id });
  return ok(res, { issue }, "Issue verified");
});

export const updateIssueStatus = asyncHandler(async (req, res) => {
  const issue = await issueService.updateIssueStatus({
    issueId: req.params.issueId,
    userId: req.user._id,
    payload: req.body
  });

  return ok(res, { issue }, "Issue status updated");
});

export const createDispute = asyncHandler(async (req, res) => {
  const dispute = await issueService.createDispute({
    issueId: req.params.issueId,
    userId: req.user._id,
    payload: req.body
  });

  return ok(res, { dispute }, "Dispute created", 201);
});

export const reviewDispute = asyncHandler(async (req, res) => {
  const result = await issueService.reviewDispute({
    disputeId: req.params.disputeId,
    adminUserId: req.user._id,
    payload: req.body
  });

  return ok(res, result, "Dispute reviewed");
});

export const adminDisputes = asyncHandler(async (_req, res) => {
  const disputes = await issueService.getAdminDisputes();
  return ok(res, { disputes }, "Admin disputes fetched");
});

export const staffQueue = asyncHandler(async (_req, res) => {
  const issues = await issueService.getStaffQueue();
  return ok(res, { issues }, "Staff queue fetched");
});
