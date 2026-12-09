import { z } from "zod";
import { OwnerSchema, PhaseSchema, PrioritySchema } from "./event.schema";

export const ScheduleTypeSchema = z.enum([
  "setup",
  "program",
  "break",
  "teardown",
]);

export const BudgetCategorySchema = z.enum([
  "venue",
  "food_beverage",
  "equipment_av",
  "decor",
  "marketing",
  "transport",
  "materials",
  "contingency",
  "other",
]);

export const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

export const ScheduleItemSchema = z.strictObject({
  id: z.string().trim().min(1).max(64),
  startTime: z
    .string()
    .trim()
    .regex(TIME_24H_REGEX, "startTime must be HH:mm in 24-hour format."),
  endTime: z
    .string()
    .trim()
    .regex(TIME_24H_REGEX, "endTime must be HH:mm in 24-hour format."),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(400),
  owner: OwnerSchema,
  type: ScheduleTypeSchema,
});

export const BudgetAllocationItemSchema = z.strictObject({
  id: z.string().trim().min(1).max(64),
  category: BudgetCategorySchema,
  weightBps: z.number().int().min(1).max(10000),
  rationale: z.string().trim().min(2).max(300),
});

export const ChecklistItemSchema = z.strictObject({
  id: z.string().trim().min(1).max(64),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(2).max(400),
  phase: PhaseSchema,
  dueOffsetDays: z.number().int().min(-90).max(30),
  priority: PrioritySchema,
  owner: OwnerSchema,
});

export const WorkhorsePlanSchema = z.strictObject({
  headline: z.string().trim().min(5).max(120),
  summary: z.string().trim().min(10).max(600),
  assumptions: z.array(z.string().trim().min(1).max(300)).max(6),
  schedule: z.array(ScheduleItemSchema).min(3).max(18),
  budgetAllocations: z.array(BudgetAllocationItemSchema).min(3).max(9),
  checklist: z.array(ChecklistItemSchema).min(6).max(24),
});

export const ResolutionSchema = z.strictObject({
  findingId: z.string().trim().min(1).max(64),
  changeMade: z.string().trim().min(3).max(300),
});

export const WorkhorseRevisionSchema = z.strictObject({
  plan: WorkhorsePlanSchema,
  revisionSummary: z.string().trim().min(5).max(500),
  resolutions: z.array(ResolutionSchema).max(12),
});

export type ScheduleType = z.infer<typeof ScheduleTypeSchema>;
export type BudgetCategory = z.infer<typeof BudgetCategorySchema>;
export type ScheduleItem = z.infer<typeof ScheduleItemSchema>;
export type BudgetAllocationItem = z.infer<typeof BudgetAllocationItemSchema>;
export type ChecklistItem = z.infer<typeof ChecklistItemSchema>;
export type WorkhorsePlan = z.infer<typeof WorkhorsePlanSchema>;
export type Resolution = z.infer<typeof ResolutionSchema>;
export type WorkhorseRevision = z.infer<typeof WorkhorseRevisionSchema>;
