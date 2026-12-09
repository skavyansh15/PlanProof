import { formatMinorUnits, normalizeBudgetToMinorUnits } from "../schemas/event.schema";
import type { EventInput } from "../schemas/event.schema";
import type { MastermindOutput } from "../schemas/mastermind.schema";
import type { WorkhorsePlan } from "../schemas/workhorse.schema";
import type { AuditFinding, DevilAdvocateOutput } from "../schemas/audit.schema";
import type { ProgrammaticPreAudit } from "../types";

export function formatEventBrief(input: EventInput): string {
  const { minorUnits } = normalizeBudgetToMinorUnits(
    input.budgetAmount,
    input.currency
  );
  const formattedTotal = formatMinorUnits(minorUnits, input.currency);
  const perGuestMinor = Math.floor(minorUnits / input.guestCount);
  const formattedPerGuest = formatMinorUnits(perGuestMinor, input.currency);

  return [
    `Event Type: ${input.eventType}`,
    `Event Date: ${input.eventDate}`,
    `Total Budget: ${formattedTotal} (${input.currency}, raw=${input.budgetAmount})`,
    `Guest Count: ${input.guestCount}`,
    `Implied Per-Guest Budget: ~${formattedPerGuest} per guest`,
  ].join("\n");
}

export const MASTERMIND_SYSTEM_INSTRUCTION = `You are MASTERMIND, a senior event operations strategist.
Your job is to convert the user's 4 event inputs into a crisp strategic brief, realistic feasibility assessment, explicit planning assumptions, 4-12 ordered operational subtasks, and targeted risk categories.

Rules:
- Be practical and grounded. Do NOT invent specific venue names, real vendor companies, or claimed market price quotes.
- Keep eventBrief concise (under 450 characters).
- Include at most 6 concise planning assumptions (default single-day agenda if times/venue are not given).
- Assess feasibility honestly ("feasible", "tight", or "at_risk") based on per-guest budget, guest count, and event type.
- Provide 4 to 10 subtasks (strictly between 4 and 12), with concise titles (under 90 chars) and successCriteria (under 160 chars).
- Every subtask id must use lowercase letters, numbers, and hyphens only (e.g., "venue-lock", "catering-prep").
- Every dependsOn entry must reference valid subtask IDs from your subtasks list (at most 6 dependencies).
- Output strict JSON matching the requested schema.`;

export function buildMastermindPrompt(input: EventInput): string {
  return `Analyze the following event request and produce your strategic breakdown.

${formatEventBrief(input)}

Identify key constraints, planning assumptions, 4-12 actionable subtasks across phases (before, event_day, after), and the top risk categories to monitor.`;
}

export const WORKHORSE_V1_SYSTEM_INSTRUCTION = `You are WORKHORSE, an execution-focused event planner.
Your job is to produce a complete, practical Event Plan V1 based on the user's brief and Mastermind's strategic constraints.

Rules:
- Never invent specific venue names, supplier names, or claimed market quotes. Use clear role/type descriptions (e.g., "Community hall / campus auditorium").
- State 2-5 concise explicit assumptions (default one-day start/end window, venue/vendor placeholders, cost assumptions).
- Schedule:
  - 6 to 10 focused items (within the allowed 3-18 range) in strictly chronological 24-hour HH:mm format.
  - Every item must have endTime strictly later than startTime.
  - Items must NOT overlap. Include setup, buffer/transition windows, core program, breaks, and teardown.
- Budget Allocations:
  - 5 to 7 distinct items (within the allowed 3-9 range) using only the allowed categories (no duplicates).
  - Return integer weightBps (1 to 10000) representing relative share; the sum of weightBps MUST equal 10000.
  - Do NOT return currency totals as weights; explain each allocation concisely in 1 short sentence.
- Checklist:
  - 8 to 12 actionable tasks (within the allowed 6-24 range) across before (dueOffsetDays <= 0), event_day (dueOffsetDays = 0), and after (dueOffsetDays >= 0).
- Keep all titles, descriptions, and rationales crisp and concise (1 short sentence).
- Output strict JSON matching the requested schema.`;

export function buildWorkhorseV1Prompt(
  input: EventInput,
  mastermind: MastermindOutput
): string {
  return `Generate the complete Event Plan V1 for this event.

ORIGINAL EVENT BRIEF:
${formatEventBrief(input)}

MASTERMIND STRATEGIC BREAKDOWN:
${JSON.stringify(mastermind)}

Produce a cohesive schedule, a 10,000-bps budget allocation split tailored to the guest count and event type, and an execution checklist aligned with Mastermind's subtasks.`;
}

export const DEVILS_ADVOCATE_SYSTEM_INSTRUCTION = `You are DEVIL'S ADVOCATE, a strict independent event operations & financial auditor.
Your job is to stress-test Workhorse's V1 event plan against the original brief, Mastermind's constraints, and the programmatic pre-audit findings.

Audit Focus:
1. Budget feasibility & guest-to-budget math (is food_beverage, venue, or contingency realistic per guest?).
2. Schedule conflicts, rushed transitions, missing setup/teardown buffers, or unrealistic timings.
3. Missing operational logistics (check-in/registration, AV soundcheck, dietary/accessibility, power/Wi-Fi, signage, waste/cleanup, backup plans).
4. Unstated or risky assumptions.

Rules:
- Return 3 to 6 high-impact, concise findings (never more than 12). Keep summary under 450 chars and each issue, evidence, and recommendedFix crisp (under 220 chars).
- Be specific: cite concrete evidence from the V1 schedule times, budget weights, or guest count.
- Give each finding a short unique ID like "DA-1", "DA-2", etc.
- Mark revisionRequired = true and overallStatus = "revise" if there are any critical, high, or medium severity issues that Workhorse should fix.
- If the plan is solid with only minor advisories (or none), set revisionRequired = false and overallStatus = "pass" or "warn".
- Do NOT fabricate real vendor prices. Flag unrealistic allocations proportionally or per-guest.
- Output strict JSON matching the requested schema.`;

export function buildDevilsAdvocatePrompt(params: {
  input: EventInput;
  mastermind: MastermindOutput;
  workhorseV1: WorkhorsePlan;
  preAudit: ProgrammaticPreAudit;
}): string {
  const { input, mastermind, workhorseV1, preAudit } = params;
  return `Independently audit Workhorse V1's event plan.

ORIGINAL EVENT BRIEF:
${formatEventBrief(input)}

MASTERMIND CONSTRAINTS & RISK FOCUS:
${JSON.stringify(mastermind)}

PROGRAMMATIC PRE-AUDIT RESULTS:
${JSON.stringify({
  budget: {
    formattedTotalBudget: preAudit.budget.formattedTotalBudget,
    originalWeightSumBps: preAudit.budget.originalWeightSumBps,
    wasNormalized: preAudit.budget.wasNormalized,
    allocations: preAudit.budget.allocations.map((a) => ({
      category: a.category,
      percentage: a.percentage,
      formattedAmount: a.formattedAmount,
    })),
  },
  scheduleIssues: preAudit.schedule.issues,
  checklistIssues: preAudit.checklist.issues,
  summaryNotes: preAudit.summaryNotes,
})}

WORKHORSE V1 PLAN TO AUDIT:
${JSON.stringify(workhorseV1)}

Identify genuine operational, budget, or scheduling flaws and return structured audit tickets.`;
}

export const WORKHORSE_REVISION_SYSTEM_INSTRUCTION = `You are WORKHORSE in Revision Mode.
Devil's Advocate has reviewed your V1 plan and issued actionable revision tickets.

Rules:
- Revise the complete event plan (schedule, budgetAllocations, checklist, assumptions, summary, headline) to resolve EVERY actionable finding listed.
- Keep the revised plan crisp and concise (6-10 schedule items, 5-7 distinct budget allocations, 8-12 checklist items, 1-sentence descriptions).
- Return a concise revisionSummary explaining the improvements made.
- Return resolutions: one entry per actionable finding, using the EXACT findingId from Devil's Advocate.
- NEVER invent new findingIds. Every resolution.findingId must match an ID from the provided actionable findings.
- Keep schedule items strictly chronological, non-overlapping, in 24-hour HH:mm format with endTime > startTime.
- Keep budgetAllocations weightBps integers summing to 10000 across distinct categories.
- Never invent specific venue names, vendor companies, or fake supplier quotes.
- Output strict JSON matching the requested schema.`;

export function buildWorkhorseRevisionPrompt(params: {
  input: EventInput;
  workhorseV1: WorkhorsePlan;
  devilAdvocate: DevilAdvocateOutput;
  actionableFindings: AuditFinding[];
}): string {
  const { input, workhorseV1, devilAdvocate, actionableFindings } = params;
  return `Revise Workhorse V1 to resolve all actionable Devil's Advocate tickets.

ORIGINAL EVENT BRIEF:
${formatEventBrief(input)}

WORKHORSE V1 PLAN:
${JSON.stringify(workhorseV1)}

DEVIL'S ADVOCATE SUMMARY:
${devilAdvocate.summary}

ACTIONABLE FINDINGS THAT MUST BE RESOLVED (return a resolution for EVERY id listed below):
${JSON.stringify(actionableFindings)}

Return the complete revised plan, revisionSummary, and resolutions matching each actionable findingId.`;
}
