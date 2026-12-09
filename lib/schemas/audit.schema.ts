import { z } from "zod";
import { RiskCategorySchema } from "./event.schema";

export const AuditSeveritySchema = z.enum([
  "critical",
  "high",
  "medium",
  "low",
]);
export const AuditTargetSchema = z.enum([
  "schedule",
  "budget",
  "checklist",
  "general",
]);

export const AuditFindingSchema = z.strictObject({
  id: z.string().trim().min(1).max(64),
  category: RiskCategorySchema,
  severity: AuditSeveritySchema,
  target: AuditTargetSchema,
  issue: z.string().trim().min(5).max(250),
  evidence: z.string().trim().min(3).max(250),
  recommendedFix: z.string().trim().min(3).max(250),
});

export const DevilAdvocateOutputSchema = z.strictObject({
  overallStatus: z.enum(["pass", "warn", "revise"]),
  revisionRequired: z.boolean(),
  summary: z.string().trim().min(10).max(500),
  findings: z.array(AuditFindingSchema).max(12),
});

export type AuditSeverity = z.infer<typeof AuditSeveritySchema>;
export type AuditTarget = z.infer<typeof AuditTargetSchema>;
export type AuditFinding = z.infer<typeof AuditFindingSchema>;
export type DevilAdvocateOutput = z.infer<typeof DevilAdvocateOutputSchema>;
