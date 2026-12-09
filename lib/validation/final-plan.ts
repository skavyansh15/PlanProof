import type { AuditFinding, DevilAdvocateOutput } from "../schemas/audit.schema";
import type { EventInput } from "../schemas/event.schema";
import type {
  ChecklistItem,
  Resolution,
  WorkhorsePlan,
} from "../schemas/workhorse.schema";
import type {
  CaughtAndFixedEntry,
  ChecklistValidationResult,
  FinalPlanVerificationStatus,
  ProgrammaticPreAudit,
  SystemCorrection,
} from "../types";
import { reconcileBudgetAllocations } from "./budget";
import { validateSchedule } from "./schedule";

export function validateChecklistIntegrity(
  checklist: ChecklistItem[]
): ChecklistValidationResult {
  const issues: string[] = [];
  const seenIds = new Set<string>();

  for (const item of checklist) {
    if (seenIds.has(item.id)) {
      issues.push(`Duplicate checklist item ID "${item.id}".`);
    }
    seenIds.add(item.id);

    if (item.phase === "before" && item.dueOffsetDays > 0) {
      issues.push(
        `Checklist item "${item.title}" is in phase "before" but has positive dueOffsetDays (${item.dueOffsetDays}).`
      );
    }
    if (item.phase === "event_day" && item.dueOffsetDays !== 0) {
      issues.push(
        `Checklist item "${item.title}" is in phase "event_day" but has dueOffsetDays ${item.dueOffsetDays} instead of 0.`
      );
    }
    if (item.phase === "after" && item.dueOffsetDays < 0) {
      issues.push(
        `Checklist item "${item.title}" is in phase "after" but has negative dueOffsetDays (${item.dueOffsetDays}).`
      );
    }
  }

  return {
    isValid: issues.length === 0,
    issues,
  };
}

export function runProgrammaticPreAudit(
  plan: WorkhorsePlan,
  input: EventInput
): ProgrammaticPreAudit {
  const budget = reconcileBudgetAllocations(
    plan.budgetAllocations,
    input.budgetAmount,
    input.currency
  );
  const schedule = validateSchedule(plan.schedule);
  const checklist = validateChecklistIntegrity(plan.checklist);

  const summaryNotes: string[] = [];
  if (budget.wasNormalized) {
    summaryNotes.push(
      `Budget weights summed to ${budget.originalWeightSumBps} bps and were programmatically normalized to 10,000 bps.`
    );
  }
  if (schedule.issues.length > 0) {
    summaryNotes.push(
      `Schedule validator detected ${schedule.issues.length} issue(s): ${schedule.issues.map((i) => i.message).join(" ")}`
    );
  }
  if (checklist.issues.length > 0) {
    summaryNotes.push(
      `Checklist validator detected ${checklist.issues.length} issue(s): ${checklist.issues.join(" ")}`
    );
  }
  if (summaryNotes.length === 0) {
    summaryNotes.push(
      "Programmatic pre-audit passed: schedule timings, budget weight normalization, and checklist phases are consistent."
    );
  }

  return {
    budget,
    schedule,
    checklist,
    summaryNotes,
  };
}

export function isActionableFinding(
  finding: AuditFinding,
  devilAdvocate: DevilAdvocateOutput
): boolean {
  if (
    finding.severity === "critical" ||
    finding.severity === "high" ||
    finding.severity === "medium"
  ) {
    return true;
  }
  // If Devil's Advocate explicitly requested a revision even with only low findings,
  // treat those findings as actionable so nothing requested is dropped.
  const hasHigherSeverity = devilAdvocate.findings.some(
    (f) =>
      f.severity === "critical" ||
      f.severity === "high" ||
      f.severity === "medium"
  );
  return devilAdvocate.revisionRequired && !hasHigherSeverity;
}

export function getActionableFindings(
  devilAdvocate: DevilAdvocateOutput
): AuditFinding[] {
  return devilAdvocate.findings.filter((f) =>
    isActionableFinding(f, devilAdvocate)
  );
}

export interface FinalValidationEvaluation {
  finalPlan: WorkhorsePlan;
  finalBudget: ReturnType<typeof reconcileBudgetAllocations>;
  finalScheduleValidation: ReturnType<typeof validateSchedule>;
  finalChecklistValidation: ChecklistValidationResult;
  systemCorrections: SystemCorrection[];
  auditTrail: CaughtAndFixedEntry[];
  unresolvedFindings: AuditFinding[];
  verificationStatus: FinalPlanVerificationStatus;
  verificationNotes: string[];
  unknownResolutionIds: string[];
}

export function evaluateFinalPlan(params: {
  input: EventInput;
  candidatePlan: WorkhorsePlan;
  devilAdvocate: DevilAdvocateOutput;
  resolutions: Resolution[];
  revisionApplied: boolean;
}): FinalValidationEvaluation {
  const { input, candidatePlan, devilAdvocate, resolutions, revisionApplied } =
    params;

  const finalBudget = reconcileBudgetAllocations(
    candidatePlan.budgetAllocations,
    input.budgetAmount,
    input.currency
  );
  const finalScheduleValidation = validateSchedule(candidatePlan.schedule);
  const finalChecklistValidation = validateChecklistIntegrity(
    candidatePlan.checklist
  );

  // Build sorted schedule as the canonical schedule if items were out of order,
  // and record a deterministic system correction.
  const finalPlan: WorkhorsePlan = {
    ...candidatePlan,
    schedule: finalScheduleValidation.sortedSchedule,
  };

  const systemCorrections: SystemCorrection[] = [];
  if (finalBudget.wasNormalized) {
    systemCorrections.push({
      id: "sys-budget-normalization",
      category: "budget_math",
      target: "budget",
      issue: `AI allocation weights summed to ${finalBudget.originalWeightSumBps} bps instead of 10,000 bps.`,
      correction: `Normalized all weights proportionally to 10,000 bps and distributed ${finalBudget.formattedTotalBudget} via integer largest-remainder arithmetic with 0 minor units remaining.`,
    });
  } else {
    systemCorrections.push({
      id: "sys-budget-reconciliation",
      category: "budget_math",
      target: "budget",
      issue: "Model outputs allocation weights in basis points rather than currency totals.",
      correction: `Computed exact minor-unit amounts summing to ${finalBudget.formattedTotalBudget} with ${finalBudget.formattedRemaining} remaining.`,
    });
  }

  if (finalScheduleValidation.wasReordered) {
    systemCorrections.push({
      id: "sys-schedule-sort",
      category: "timeline_overlap",
      target: "schedule",
      issue: "One or more schedule items appeared out of chronological sequence.",
      correction: "Sorted schedule items chronologically by start time and end time.",
    });
  }

  if (!finalChecklistValidation.isValid) {
    systemCorrections.push({
      id: "sys-checklist-integrity",
      category: "checklist_integrity",
      target: "checklist",
      issue: finalChecklistValidation.issues.join(" "),
      correction: "Flagged checklist phase/offset anomalies in verification notes.",
    });
  }

  const validFindingIds = new Set(devilAdvocate.findings.map((f) => f.id));
  const unknownResolutionIds = resolutions
    .map((r) => r.findingId)
    .filter((id) => !validFindingIds.has(id));

  const resolutionMap = new Map<string, string>();
  for (const res of resolutions) {
    if (validFindingIds.has(res.findingId)) {
      resolutionMap.set(res.findingId, res.changeMade);
    }
  }

  const auditTrail: CaughtAndFixedEntry[] = devilAdvocate.findings.map(
    (finding) => {
      const actionable = isActionableFinding(finding, devilAdvocate);
      const changeMade = resolutionMap.get(finding.id) ?? null;
      const resolved = changeMade !== null;
      return {
        finding,
        actionable,
        resolved,
        changeMade,
      };
    }
  );

  const unresolvedFindings = auditTrail
    .filter((entry) => entry.actionable && !entry.resolved)
    .map((entry) => entry.finding);

  const verificationNotes: string[] = [];
  if (unknownResolutionIds.length > 0) {
    verificationNotes.push(
      `Rejected unknown resolution finding IDs: ${unknownResolutionIds.join(", ")}.`
    );
  }
  if (!finalBudget.isExactMatch) {
    verificationNotes.push(
      `Budget mismatch: allocated ${finalBudget.formattedTotalAllocated} vs ${finalBudget.formattedTotalBudget}.`
    );
  }

  const blockingScheduleIssues = finalScheduleValidation.issues.filter(
    (issue) => issue.code !== "out_of_order"
  );
  if (blockingScheduleIssues.length > 0) {
    verificationNotes.push(
      ...blockingScheduleIssues.map((issue) => issue.message)
    );
  }

  if (unresolvedFindings.length > 0) {
    verificationNotes.push(
      `${unresolvedFindings.length} actionable audit finding(s) remain unresolved: ${unresolvedFindings.map((f) => f.id).join(", ")}.`
    );
  }

  const hasCriticalUnresolved = unresolvedFindings.some(
    (f) => f.severity === "critical" || f.severity === "high"
  );
  const hasBlockingError =
    !finalBudget.isExactMatch ||
    blockingScheduleIssues.length > 0 ||
    unknownResolutionIds.length > 0 ||
    hasCriticalUnresolved ||
    unresolvedFindings.length > 0;

  let verificationStatus: FinalPlanVerificationStatus = "verified";

  if (hasBlockingError) {
    verificationStatus = "unresolved_issues";
  } else if (
    devilAdvocate.overallStatus === "warn" ||
    devilAdvocate.findings.some((f) => !isActionableFinding(f, devilAdvocate)) ||
    !finalChecklistValidation.isValid ||
    (revisionApplied && devilAdvocate.findings.length > 0 && unresolvedFindings.length > 0)
  ) {
    verificationStatus = "verified_with_warnings";
  }

  if (verificationStatus === "verified") {
    verificationNotes.push(
      "All programmatic budget, schedule, and audit checks passed."
    );
  } else if (verificationStatus === "verified_with_warnings") {
    verificationNotes.push(
      "Plan passed critical checks with non-critical advisories noted in the audit trail."
    );
  }

  return {
    finalPlan,
    finalBudget,
    finalScheduleValidation,
    finalChecklistValidation,
    systemCorrections,
    auditTrail,
    unresolvedFindings,
    verificationStatus,
    verificationNotes,
    unknownResolutionIds,
  };
}
