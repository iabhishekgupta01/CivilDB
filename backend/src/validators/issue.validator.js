import { z } from "zod";
import { ISSUE_PRIORITY, ISSUE_STATUS } from "../constants/enums.js";

export const createIssueSchema = z.object({
  title: z.string().min(5).max(150),
  description: z.string().min(10).max(2000),
  category: z.string().min(2).max(80),
  department: z.string().min(2).max(80),
  priority: z.enum([
    ISSUE_PRIORITY.LOW,
    ISSUE_PRIORITY.MEDIUM,
    ISSUE_PRIORITY.HIGH,
    ISSUE_PRIORITY.CRITICAL
  ]).default(ISSUE_PRIORITY.MEDIUM),
  location: z.object({
    lat: z.coerce.number(),
    lon: z.coerce.number(),
    accuracyM: z.coerce.number().optional()
  }),
  mediaIds: z.array(z.string().min(12)).max(3).default([]),
  audioMediaId: z.string().min(12).optional(),
  captureContext: z.object({
    captureSessionId: z.string().min(12),
    nonce: z.string().min(12)
  })
});

export const issueQuerySchema = z.object({
  status: z.enum(Object.values(ISSUE_STATUS)).optional(),
  category: z.string().optional(),
  my: z.coerce.boolean().optional(),
  lat: z.coerce.number().optional(),
  lon: z.coerce.number().optional(),
  radiusM: z.coerce.number().optional(),
  limit: z.coerce.number().min(1).max(100).default(20),
  page: z.coerce.number().min(1).default(1)
});

export const duplicateQuerySchema = z.object({
  lat: z.coerce.number(),
  lon: z.coerce.number(),
  category: z.string().optional(),
  radiusM: z.coerce.number().min(10).max(5000).optional()
});

export const statusUpdateSchema = z
  .object({
    toStatus: z.enum(Object.values(ISSUE_STATUS)),
    note: z.string().max(1000).optional(),
    proofMediaId: z.string().min(12).optional()
  })
  .superRefine((value, ctx) => {
    if (value.toStatus === ISSUE_STATUS.RESOLVED && !value.proofMediaId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["proofMediaId"],
        message: "Resolution proof is required when marking issue as resolved"
      });
    }
  });

export const disputeSchema = z.object({
  reason: z.string().min(10).max(1500),
  evidenceMediaIds: z.array(z.string().min(12)).max(5).default([])
});

export const reviewDisputeSchema = z.object({
  decision: z.enum(["accepted", "rejected"]),
  adminNote: z.string().max(1500).optional()
});
