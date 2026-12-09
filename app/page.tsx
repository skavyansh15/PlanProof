"use client";

import { useMemo, useState } from "react";
import {
  BrainCircuit,
  Hammer,
  Network,
  ShieldCheck,
  Sparkles,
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
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 print:block">
        {/* Left Sidebar: Event Configuration Panel */}
        <div className="no-print lg:col-span-4">
          <div className="lg:sticky lg:top-20">
            <EventForm
              key={formKey}
              initialInput={initialFormInput}
              isGenerating={isGenerating}
              onSubmit={handleSubmit}
              onCancel={cancel}
            />
          </div>
        </div>

        {/* Main Command Center: Hero, War Room & Results */}
        <div className="space-y-6 lg:col-span-8 print:w-full print:space-y-0">
          {effectivePhase === "empty" && (
            <div className="no-print pp-enter space-y-6">
              {/* Compact AI Command Center Hero */}
              <div className="relative overflow-hidden rounded-2xl border border-slate-800/80 bg-[#0B1020] p-6 text-white shadow-sm">
                <div className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-[#6366F1]/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 left-12 h-56 w-56 rounded-full bg-[#8B5CF6]/15 blur-3xl" />

                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="max-w-xl">
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-indigo-200">
                      <Sparkles className="h-3 w-3 text-indigo-300" />
                      <span>Multi-Agent Event Command Center</span>
                    </div>

                    <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-[26px]">
                      Plan smarter. Execute flawlessly.
                    </h1>

                    <p className="mt-2 text-sm leading-relaxed text-slate-300">
                      Three specialized AI agents collaborate to build,
                      challenge and verify your event plan—combining structured
                      reasoning with deterministic budget and schedule checks.
                    </p>
                  </div>

                  {/* Subtle Interconnected Agent Orbital Visual */}
                  <div
                    aria-hidden="true"
                    className="relative mx-auto flex h-32 w-32 shrink-0 items-center justify-center sm:mx-0"
                  >
                    <div className="pp-orbit-slow absolute inset-1 rounded-full border border-dashed border-indigo-400/35" />
                    <div className="absolute inset-5 rounded-full border border-violet-400/20" />

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-indigo-400/30 bg-[#111827] text-indigo-300 shadow-md shadow-indigo-500/20">
                      <Network className="h-5 w-5" />
                    </div>

                    <div className="absolute -top-0.5 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-lg border border-indigo-400/40 bg-[#111827] text-[#6366F1] shadow-xs">
                      <BrainCircuit className="h-3.5 w-3.5" />
                    </div>
                    <div className="absolute bottom-1 left-1 flex h-7 w-7 items-center justify-center rounded-lg border border-violet-400/40 bg-[#111827] text-[#8B5CF6] shadow-xs">
                      <Hammer className="h-3.5 w-3.5" />
                    </div>
                    <div className="absolute right-1 bottom-1 flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-400/40 bg-[#111827] text-[#059669] shadow-xs">
                      <ShieldCheck className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>

                {/* Compact Trio Role Strip */}
                <div className="relative mt-6 grid grid-cols-1 gap-2.5 border-t border-slate-800 pt-4 sm:grid-cols-3">
                  <div className="rounded-xl border border-slate-800 bg-[#111827]/90 p-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <BrainCircuit className="h-3.5 w-3.5 text-[#6366F1]" />
                      <span>1. Mastermind</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-400">
                      Maps constraints, feasibility, assumptions, and subtasks.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#111827]/90 p-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <Hammer className="h-3.5 w-3.5 text-[#8B5CF6]" />
                      <span>2. Workhorse</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-400">
                      Builds schedule, budget weights, checklist, and V2 fixes.
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-800 bg-[#111827]/90 p-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#059669]" />
                      <span>3. Devil&apos;s Advocate</span>
                    </div>
                    <p className="mt-1 text-[11px] leading-snug text-slate-400">
                      Audits feasibility, overlaps, and guest-to-budget risks.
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
