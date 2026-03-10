import { Router } from "express";
import { requireAuth, requireRoles } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { ROLES } from "../constants/enums.js";
import * as issueController from "../controllers/issue.controller.js";
import {
  createIssueSchema,
  duplicateQuerySchema,
  disputeSchema,
  issueQuerySchema,
  reviewDisputeSchema,
  statusUpdateSchema
} from "../validators/issue.validator.js";

const router = Router();

router.get("/", requireAuth, validate(issueQuerySchema, "query"), issueController.listIssues);
router.get("/duplicates", requireAuth, validate(duplicateQuerySchema, "query"), issueController.findDuplicates);
router.get("/staff/queue", requireAuth, requireRoles(ROLES.STAFF, ROLES.ADMIN), issueController.staffQueue);
router.get("/admin/disputes", requireAuth, requireRoles(ROLES.ADMIN), issueController.adminDisputes);

router.post("/", requireAuth, requireRoles(ROLES.CITIZEN, ROLES.NGO), validate(createIssueSchema), issueController.createIssue);
router.get("/:issueId", requireAuth, issueController.getIssueById);
router.post("/:issueId/upvote", requireAuth, requireRoles(ROLES.CITIZEN, ROLES.NGO), issueController.upvoteIssue);
router.post("/:issueId/verify", requireAuth, requireRoles(ROLES.CITIZEN, ROLES.NGO), issueController.verifyIssue);
router.post("/:issueId/status", requireAuth, requireRoles(ROLES.STAFF, ROLES.ADMIN), validate(statusUpdateSchema), issueController.updateIssueStatus);
router.post("/:issueId/disputes", requireAuth, requireRoles(ROLES.CITIZEN, ROLES.NGO), validate(disputeSchema), issueController.createDispute);

router.post("/disputes/:disputeId/review", requireAuth, requireRoles(ROLES.ADMIN), validate(reviewDisputeSchema), issueController.reviewDispute);

export default router;
