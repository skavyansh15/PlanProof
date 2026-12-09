import crypto from "crypto";
import {
  formatMinorUnits,
  normalizeBudgetToMinorUnits,
  type EventInput,
} from "../schemas/event.schema";
import type { Resolution, WorkhorsePlan } from "../schemas/workhorse.schema";
import type { FinalPlanPayload, StreamEvent } from "../types";
import {
  evaluateFinalPlan,
  getActionableFindings,
  runProgrammaticPreAudit,
} from "../validation/final-plan";
import { runDevilsAdvocateAgent } from "./devils-advocate";
import { GeminiServiceError, getGeminiConfig } from "./gemini";
import { runMastermindAgent } from "./mastermind";
import { runWorkhorseRevisionAgent, runWorkhorseV1Agent } from "./workhorse";

const MAX_LLM_CALLS = 4;

function nowIso(): string {
  return new Date().toISOString();
}

export async function orchestrateEventPlan(
  input: EventInput,
  onEvent: (event: StreamEvent) => void,
  signal?: AbortSignal
): Promise<FinalPlanPayload> {
  const { model: configuredModel } = getGeminiConfig();
  let llmCallsCount = 0;

  const assertCallBudget = () => {
    if (llmCallsCount >= MAX_LLM_CALLS) {
      throw new GeminiServiceError(
        "MODEL_ERROR",
        `Hard limit of ${MAX_LLM_CALLS} Gemini calls per generation exceeded.`,
        500
      );
    }
    llmCallsCount += 1;
  };

  // STEP 1: Normalize budget to integer minor currency units.
  const { minorUnits } = normalizeBudgetToMinorUnits(
    input.budgetAmount,
    input.currency
  );
  const formattedBudget = formatMinorUnits(minorUnits, input.currency);

  onEvent({
    type: "started",
    timestamp: nowIso(),
    message: `Starting PlanProof orchestration for ${input.eventType} (${input.guestCount} guests, ${formattedBudget}).`,
    input,
  });

  // STEP 2: MASTERMIND
  onEvent({
    type: "stage",
    agent: "mastermind",
    status: "working",
    step: "mastermind",
    message: "Mastermind is analyzing constraints, risks, and subtasks.",
    timestamp: nowIso(),
  });

  assertCallBudget();
  const mastermindRes = await runMastermindAgent(input, signal);
  const mastermind = mastermindRes.output;
  const modelUsed = mastermindRes.model || configuredModel;

  onEvent({
    type: "stage",
    agent: "mastermind",
    status: "completed",
    step: "mastermind",
    message: "Mastermind has identified the event constraints.",
    detail: `${mastermind.subtasks.length} subtasks • Feasibility: ${mastermind.feasibility.replace("_", " ")}`,
    timestamp: nowIso(),
  });

  // STEP 3: WORKHORSE V1
  onEvent({
    type: "stage",
    agent: "workhorse",
    status: "working",
    step: "workhorse_v1",
    message: "Workhorse is generating the first draft.",
    timestamp: nowIso(),
  });

  assertCallBudget();
  const workhorseV1Res = await runWorkhorseV1Agent(input, mastermind, signal);
  const workhorseV1 = workhorseV1Res.output;

  onEvent({
    type: "stage",
    agent: "workhorse",
    status: "completed",
    step: "workhorse_v1",
    message: "Workhorse completed the initial V1 draft.",
    detail: `${workhorseV1.schedule.length} schedule items • ${workhorseV1.budgetAllocations.length} budget categories • ${workhorseV1.checklist.length} tasks`,
    timestamp: nowIso(),
  });

  // STEP 4: PROGRAMMATIC PRE-AUDIT
  const preAudit = runProgrammaticPreAudit(workhorseV1, input);

  onEvent({
    type: "stage",
    agent: "workhorse",
    status:
      preAudit.schedule.issues.length > 0 ||
      preAudit.checklist.issues.length > 0
        ? "warning"
        : "completed",
    step: "pre_audit",
    message: "Programmatic budget & schedule pre-audit complete.",
    detail: preAudit.summaryNotes[0],
    timestamp: nowIso(),
  });

  // STEP 5: DEVIL'S ADVOCATE
  onEvent({
    type: "stage",
    agent: "devils_advocate",
    status: "working",
    step: "devils_advocate",
    message: "Devil's Advocate is checking budget and scheduling risks.",
    timestamp: nowIso(),
  });

  assertCallBudget();
  const devilRes = await runDevilsAdvocateAgent(
    {
      input,
      mastermind,
      workhorseV1,
      preAudit,
    },
    signal
  );
  const devilAdvocate = devilRes.output;

  onEvent({
    type: "audit",
    timestamp: nowIso(),
    devilAdvocate,
    preAuditNotes: preAudit.summaryNotes,
  });

  const actionableFindings = getActionableFindings(devilAdvocate);

  onEvent({
    type: "stage",
    agent: "devils_advocate",
    status: devilAdvocate.overallStatus === "pass" ? "completed" : "warning",
    step: "devils_advocate",
    message:
      actionableFindings.length > 0
        ? `Devil's Advocate flagged ${actionableFindings.length} actionable issue(s) for revision.`
        : devilAdvocate.findings.length > 0
          ? `Devil's Advocate logged ${devilAdvocate.findings.length} advisory note(s); no revision required.`
          : "Devil's Advocate found no blocking issues.",
    detail: `Status: ${devilAdvocate.overallStatus.toUpperCase()}`,
    timestamp: nowIso(),
  });

  // STEP 6: CONDITIONAL REVISION
  let candidatePlan: WorkhorsePlan = workhorseV1;
  let revisionApplied = false;
  let revisionSummary: string | null = null;
  let resolutions: Resolution[] = [];

  if (actionableFindings.length > 0) {
    onEvent({
      type: "stage",
      agent: "workhorse",
      status: "working",
      step: "workhorse_v2",
      message: "Workhorse is applying the requested corrections.",
      detail: `Resolving ${actionableFindings.length} audit ticket(s)`,
      timestamp: nowIso(),
    });

    assertCallBudget();
    const revisionRes = await runWorkhorseRevisionAgent(
      {
        input,
        workhorseV1,
        devilAdvocate,
        actionableFindings,
      },
      signal
    );
    const revision = revisionRes.output;

    const validFindingIds = new Set(devilAdvocate.findings.map((f) => f.id));
    const unknownIds = revision.resolutions
      .map((r) => r.findingId)
      .filter((id) => !validFindingIds.has(id));

    if (unknownIds.length > 0) {
      throw new GeminiServiceError(
        "SCHEMA_VALIDATION_FAILED",
        `Workhorse V2 returned unknown audit finding ID(s): ${unknownIds.join(", ")}.`,
        502
      );
    }

    candidatePlan = revision.plan;
    revisionApplied = true;
    revisionSummary = revision.revisionSummary;
    resolutions = revision.resolutions;

    onEvent({
      type: "stage",
      agent: "workhorse",
      status: "completed",
      step: "workhorse_v2",
      message: "Workhorse applied revisions for V2.",
      detail: `${resolutions.length} resolution(s) recorded`,
      timestamp: nowIso(),
    });
  } else {
    onEvent({
      type: "stage",
      agent: "workhorse",
      status: "completed",
      step: "workhorse_v2",
      message: "No actionable tickets; V1 plan promoted without extra revision.",
      timestamp: nowIso(),
    });
  }

  // STEP 7: FINAL VALIDATION
  const evaluated = evaluateFinalPlan({
    input,
    candidatePlan,
    devilAdvocate,
    resolutions,
    revisionApplied,
  });

  onEvent({
    type: "stage",
    agent: "devils_advocate",
    status:
      evaluated.verificationStatus === "verified"
        ? "completed"
        : evaluated.verificationStatus === "verified_with_warnings"
          ? "warning"
          : "error",
    step: "final_validation",
    message:
      evaluated.verificationStatus === "verified"
        ? "Final verification passed with exact budget & clean schedule."
        : evaluated.verificationStatus === "verified_with_warnings"
          ? "Final verification passed with non-critical warnings."
          : "Final verification flagged unresolved issues.",
    detail: evaluated.verificationNotes[0],
    timestamp: nowIso(),
  });

  const payload: FinalPlanPayload = {
    id: crypto.randomUUID(),
    generatedAt: nowIso(),
    modelUsed,
    llmCallsCount,
    input,
    mastermind,
    workhorseV1,
    preAudit,
    devilAdvocate,
    revisionApplied,
    revisionSummary,
    finalPlan: evaluated.finalPlan,
    finalBudget: evaluated.finalBudget,
    finalScheduleValidation: evaluated.finalScheduleValidation,
    systemCorrections: evaluated.systemCorrections,
    auditTrail: evaluated.auditTrail,
    unresolvedFindings: evaluated.unresolvedFindings,
    verificationStatus: evaluated.verificationStatus,
    verificationNotes: evaluated.verificationNotes,
  };

  onEvent({
    type: "completed",
    timestamp: nowIso(),
    payload,
  });

  return payload;
}
