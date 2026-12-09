"use client";

import { useMemo, useState } from "react";
import {
  BrainCircuit,
  ClipboardCheck,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { EventForm } from "@/components/planner/EventForm";
import { ResultsDashboard } from "@/components/results/ResultsDashboard";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingState } from "@/components/shared/LoadingState";
import { WarRoom } from "@/components/war-room/WarRoom";
import { useLocalPlan } from "@/hooks/useLocalPlan";
import {
  usePlanGeneration,
  type AgentStatesMap,
} from "@/hooks/usePlanGeneration";
import type { EventInput } from "@/lib/schemas/event.schema";
import type { FinalPlanPayload } from "@/lib/types";

function deriveAgentStatesFromPlan(saved: FinalPlanPayload): AgentStatesMap {
  return {
    mastermind: {
      status: "completed",
      message: "Mastermind identified event constraints.",
      detail: `${saved.mastermind.subtasks.length} subtasks • ${saved.mastermind.feasibility.replace("_", " ")}`,
    },
    workhorse: {
      status: "completed",
      message: saved.revisionApplied
        ? "Workhorse generated V1 and applied V2 revisions."
        : "Workhorse generated V1 (no revisions required).",
      detail: `${saved.finalPlan.schedule.length} schedule items • ${saved.finalBudget.allocations.length} budget categories`,
    },
    devils_advocate: {
      status: saved.verificationStatus === "verified" ? "completed" : "warning",
      message: saved.devilAdvocate.summary,
      detail: `${saved.devilAdvocate.findings.length} finding(s) • ${saved.llmCallsCount} AI calls`,
    },
  };
}

export default function HomePage() {
  const {
    isHydrated,
    savedPlan,
    savedInput,
    persistPlan,
    persistInput,
    clearSavedPlan,
    toggleChecklistTask,
    getCheckedTaskIds,
  } = useLocalPlan();

  const {
    phase,
    isGenerating,
    agentStates,
    timeline,
    liveAudit,
    plan,
    error,
    generate,
    cancel,
    reset,
  } = usePlanGeneration({
    onPlanCompleted: (completedPlan) => {
      persistPlan(completedPlan);
    },
  });

  const [lastSubmittedInput, setLastSubmittedInput] =
    useState<EventInput | null>(null);

  const activePlan = plan ?? (phase === "empty" ? savedPlan : null);

  const effectivePhase = useMemo(() => {
    if (phase !== "empty") return phase;
    if (savedPlan) {
      return savedPlan.verificationStatus === "verified"
        ? "success"
        : "warning";
    }
    return "empty";
  }, [phase, savedPlan]);

  const effectiveAgentStates = useMemo(() => {
    if (phase === "empty" && savedPlan) {
      return deriveAgentStatesFromPlan(savedPlan);
    }
    return agentStates;
  }, [phase, savedPlan, agentStates]);

  const effectiveLiveAudit = useMemo(() => {
    if (liveAudit) return liveAudit;
    if (phase === "empty" && savedPlan) {
      return {
        devilAdvocate: savedPlan.devilAdvocate,
        preAuditNotes: savedPlan.preAudit.summaryNotes,
      };
    }
    return null;
  }, [liveAudit, phase, savedPlan]);

  const handleSubmit = (input: EventInput) => {
    setLastSubmittedInput(input);
    persistInput(input);
    void generate(input);
  };

  const handleRetry = () => {
    const targetInput = lastSubmittedInput ?? savedInput;
    if (targetInput) {
      void generate(targetInput);
    }
  };

  const handleNewPlan = () => {
    reset();
    clearSavedPlan();
  };

  const checkedTaskIds = getCheckedTaskIds(activePlan?.id);
  const initialFormInput = lastSubmittedInput ?? savedInput;
  const formKey = isHydrated
    ? `hydrated-${initialFormInput ? JSON.stringify(initialFormInput) : "blank"}`
    : "ssr";

  return (
    <AppShell
      hasPlan={Boolean(activePlan)}
      isGenerating={isGenerating}
      onNewPlan={handleNewPlan}
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar: Event Brief Form */}
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-6">
            <EventForm
              key={formKey}
              initialInput={initialFormInput}
              isGenerating={isGenerating}
              onSubmit={handleSubmit}
              onCancel={cancel}
            />
          </div>
        </div>

        {/* Main Workspace: War Room & Results */}
        <div className="space-y-6 lg:col-span-8">
          {effectivePhase === "empty" && (
            <div className="no-print space-y-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h1 className="text-base font-semibold text-slate-900">
                      Turn 4 event inputs into an audited execution plan
                    </h1>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">
                      Instead of trusting a single prompt, PlanProof runs a
                      deterministic three-agent pipeline with programmatic
                      budget reconciliation and a live Caught &amp; Fixed audit
                      trail.
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <BrainCircuit className="h-4 w-4 text-indigo-600" />
                      <span>1. Mastermind</span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">
                      Decomposes the event brief into subtasks, feasibility,
                      assumptions, and risk focus areas.
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <ClipboardCheck className="h-4 w-4 text-indigo-600" />
                      <span>2. Workhorse</span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">
                      Drafts the chronological schedule, basis-point budget
                      weights, and phased execution checklist.
                    </p>
                  </div>

                  <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                      <ShieldAlert className="h-4 w-4 text-amber-600" />
                      <span>3. Devil&apos;s Advocate</span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-600">
                      Audits feasibility, overlaps, and guest ratios; triggers
                      one targeted V2 revision when needed.
                    </p>
                  </div>
                </div>
              </div>

              <WarRoom
                agentStates={effectiveAgentStates}
                timeline={timeline}
                liveAudit={effectiveLiveAudit}
                isGenerating={isGenerating}
              />
            </div>
          )}

          {effectivePhase === "loading" && (
            <div className="space-y-5">
              <LoadingState onCancel={cancel} />
              <WarRoom
                agentStates={effectiveAgentStates}
                timeline={timeline}
                liveAudit={effectiveLiveAudit}
                isGenerating={isGenerating}
              />
            </div>
          )}

          {effectivePhase === "error" && error && (
            <div className="space-y-5">
              <ErrorState
                message={error.message}
                code={error.code}
                onRetry={
                  lastSubmittedInput || savedInput ? handleRetry : undefined
                }
                onReset={handleNewPlan}
              />
              <WarRoom
                agentStates={effectiveAgentStates}
                timeline={timeline}
                liveAudit={effectiveLiveAudit}
                isGenerating={false}
              />
            </div>
          )}

          {(effectivePhase === "success" || effectivePhase === "warning") &&
            activePlan && (
              <div className="space-y-6">
                <ResultsDashboard
                  payload={activePlan}
                  checkedTaskIds={checkedTaskIds}
                  onToggleTask={(taskId) =>
                    toggleChecklistTask(activePlan.id, taskId)
                  }
                />
                <WarRoom
                  agentStates={effectiveAgentStates}
                  timeline={timeline}
                  liveAudit={effectiveLiveAudit}
                  isGenerating={false}
                />
              </div>
            )}
        </div>
      </div>
    </AppShell>
  );
}
