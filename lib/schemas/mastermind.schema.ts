import { z } from "zod";
import {
  OwnerSchema,
  PhaseSchema,
  PrioritySchema,
  RiskCategorySchema,
} from "./event.schema";

export const MastermindSubtaskSchema = z.strictObject({
  id: z
    .string()
    .trim()
    .regex(
      /^[a-z0-9-]+$/,
      "Subtask ID must be lowercase alphanumeric with hyphens."
    )
    .min(1)
    .max(64),
  title: z.string().trim().min(2).max(100),
  phase: PhaseSchema,
  priority: PrioritySchema,
  owner: OwnerSchema,
  dependsOn: z
    .array(
      z
        .string()
        .trim()
        .regex(/^[a-z0-9-]+$/)
        .min(1)
        .max(64)
    )
    .max(6),
  successCriteria: z.string().trim().min(2).max(180),
});

export const MastermindOutputSchema = z.strictObject({
  eventBrief: z.string().trim().min(10).max(500),
  feasibility: z.enum(["feasible", "tight", "at_risk"]),
  assumptions: z.array(z.string().trim().min(1).max(300)).max(6),
  subtasks: z.array(MastermindSubtaskSchema).min(4).max(12),
  riskFocus: z.array(RiskCategorySchema),
});

export type MastermindSubtask = z.infer<typeof MastermindSubtaskSchema>;
export type MastermindOutput = z.infer<typeof MastermindOutputSchema>;
