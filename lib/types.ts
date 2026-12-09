import type { EventInput } from "./schemas/event.schema";
import type { MastermindOutput } from "./schemas/mastermind.schema";
import type {
  BudgetCategory,
  ScheduleItem,
  WorkhorsePlan,
} from "./schemas/workhorse.schema";
import type { AuditFinding, DevilAdvocateOutput } from "./schemas/audit.schema";

export type AgentId = "mastermind" | "workhorse" | "devils_advocate";

export type AgentStatus =
  | "idle"
  | "working"
  | "completed"
  | "warning"
  | "error";

export type OrchestrationStep =
  | "mastermind"
  | "workhorse_v1"
  | "pre_audit"
  | "devils_advocate"
  | "workhorse_v2"
  | "final_validation";

export interface WarRoomTimelineEntry {
  id: string;
  agent: AgentId;
  status: AgentStatus;
  step: OrchestrationStep;
  message: string;
  timestamp: string;
  detail?: string;
}

export interface BudgetAllocationComputed {
  id: string;
  category: BudgetCategory;
  weightBps: number;
  normalizedWeightBps: number;
  percentage: number;
  allocatedMinorUnits: number;
  formattedAmount: string;
  rationale: string;
}

export interface BudgetReconciliationResult {
  currency: string;
  fractionDigits: number;
  totalBudgetMinorUnits: number;
  totalAllocatedMinorUnits: number;
  remainingMinorUnits: number;
  formattedTotalBudget: string;
  formattedTotalAllocated: string;
  formattedRemaining: string;
  originalWeightSumBps: number;
  wasNormalized: boolean;
  isExactMatch: boolean;
  allocations: BudgetAllocationComputed[];
  notes: string[];
}

export interface ScheduleIssue {
  code:
    | "invalid_time"
    | "non_positive_duration"
    | "out_of_order"
    | "overlap";
  itemId: string;
  relatedItemId?: string;
  message: string;
}

export interface ScheduleValidationResult {
  isValid: boolean;
  issues: ScheduleIssue[];
  totalDurationMinutes: number;
  sortedSchedule: ScheduleItem[];
  wasReordered: boolean;
}

export interface ChecklistValidationResult {
  isValid: boolean;
  issues: string[];
}

export interface ProgrammaticPreAudit {
  budget: BudgetReconciliationResult;
  schedule: ScheduleValidationResult;
  checklist: ChecklistValidationResult;
  summaryNotes: string[];
}

export interface SystemCorrection {
  id: string;
  category: "budget_math" | "timeline_overlap" | "checklist_integrity";
  target: "budget" | "schedule" | "checklist";
  issue: string;
  correction: string;
}

export interface CaughtAndFixedEntry {
  finding: AuditFinding;
  actionable: boolean;
  resolved: boolean;
  changeMade: string | null;
}

export type FinalPlanVerificationStatus =
  | "verified"
  | "verified_with_warnings"
  | "unresolved_issues";

export interface FinalPlanPayload {
  id: string;
  generatedAt: string;
  modelUsed: string;
  llmCallsCount: number;
  input: EventInput;
  mastermind: MastermindOutput;
  workhorseV1: WorkhorsePlan;
  preAudit: ProgrammaticPreAudit;
  devilAdvocate: DevilAdvocateOutput;
  revisionApplied: boolean;
  revisionSummary: string | null;
  finalPlan: WorkhorsePlan;
  finalBudget: BudgetReconciliationResult;
  finalScheduleValidation: ScheduleValidationResult;
  systemCorrections: SystemCorrection[];
  auditTrail: CaughtAndFixedEntry[];
  unresolvedFindings: AuditFinding[];
  verificationStatus: FinalPlanVerificationStatus;
  verificationNotes: string[];
}

export type StreamEvent =
  | {
      type: "started";
      timestamp: string;
      message: string;
      input: EventInput;
    }
  | {
      type: "stage";
      agent: AgentId;
      status: AgentStatus;
      step: OrchestrationStep;
      message: string;
      timestamp: string;
      detail?: string;
    }
  | {
      type: "audit";
      timestamp: string;
      devilAdvocate: DevilAdvocateOutput;
      preAuditNotes: string[];
    }
  | {
      type: "completed";
      timestamp: string;
      payload: FinalPlanPayload;
    }
  | {
      type: "error";
      timestamp: string;
      message: string;
      code?: string;
    };

export interface DemoPreset {
  id: string;
  label: string;
  description: string;
  eventType: string;
  daysFromToday: number;
  budgetAmount: number;
  currency: string;
  guestCount: number;
}
