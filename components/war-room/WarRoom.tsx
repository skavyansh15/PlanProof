"use client";

import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Radio,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import type { AgentStatesMap } from "@/hooks/usePlanGeneration";
import type { DevilAdvocateOutput } from "@/lib/schemas/audit.schema";
import type { AgentStatus, OrchestrationStep, WarRoomTimelineEntry } from "@/lib/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { AgentCard } from "./AgentCard";
import { AgentTimeline } from "./AgentTimeline";

interface WarRoomProps {
  agentStates: AgentStatesMap;
  timeline: WarRoomTimelineEntry[];
  liveAudit: {
    devilAdvocate: DevilAdvocateOutput;
    preAuditNotes: string[];
  } | null;
  isGenerating: boolean;
}

type PipelineNodeState = "waiting" | "running" | "completed" | "warning" | "failed" | "skipped";

function deriveStepStatus(
  step: "mastermind" | "workhorse_v1" | "devils_advocate" | "workhorse_v2",
  agentStates: AgentStatesMap,
  timeline: WarRoomTimelineEntry[],
  liveAudit: WarRoomProps["liveAudit"],
  isGenerating: boolean
): PipelineNodeState {
  // Prefer exact step events from live timeline when available.
  const matching = timeline.filter((t) => t.step === step);
  if (matching.length > 0) {
    const latest = matching[matching.length - 1];
    if (step === "workhorse_v2" && latest.message.includes("promoted without extra revision")) {
      return "skipped";
    }
    if (latest.status === "error") return "failed";
    if (latest.status === "working") return "running";
    if (latest.status === "completed") return "completed";
    if (latest.status === "warning") return "warning";
  }

  // If a live timeline exists, only fall back to error state if the agent failed before emitting a step event.
  if (timeline.length > 0) {
    if (step === "mastermind" && agentStates.mastermind.status === "error") {
      return "failed";
    }
    if (step === "devils_advocate" && agentStates.devils_advocate.status === "error") {
      return "failed";
    }
    return "waiting";
  }

  // Fallback for hydrated localStorage plans (timeline is empty on reload).
  const mapAgentStatus = (s: AgentStatus): PipelineNodeState => {
    if (s === "working") return "running";
    if (s === "completed") return "completed";
    if (s === "warning") return "warning";
    if (s === "error") return "failed";
    return "waiting";
  };

  if (step === "mastermind") return mapAgentStatus(agentStates.mastermind.status);
  if (step === "workhorse_v1") {
    if (agentStates.workhorse.status === "completed" || agentStates.workhorse.status === "warning") {
      return "completed";
    }
    return mapAgentStatus(agentStates.workhorse.status);
  }
  if (step === "devils_advocate") return mapAgentStatus(agentStates.devils_advocate.status);
  if (step === "workhorse_v2") {
    if (
      agentStates.workhorse.status === "completed" &&
      agentStates.mastermind.status === "completed" &&
      agentStates.devils_advocate.status !== "error"
    ) {
      if (agentStates.workhorse.message.includes("no revisions required")) {
        return "skipped";
      }
      if (agentStates.workhorse.message.includes("applied V2 revisions")) {
        return "completed";
      }
    }
    if (liveAudit && !liveAudit.devilAdvocate.revisionRequired && !isGenerating) {
      return "skipped";
    }
    return "waiting";
  }
  return "waiting";
}

const NODE_STYLE: Record<
  PipelineNodeState,
  {
    box: string;
    label: string;
    statusText: string;
    connector: string;
  }
> = {
  waiting: {
    box: "border-[#E5E7EB] bg-[#F7F8FC] text-[#667085]",
    label: "text-[#667085]",
    statusText: "Waiting",
    connector: "text-slate-300",
  },
  running: {
    box: "border-[#6366F1] bg-indigo-50/70 text-[#111827] ring-2 ring-indigo-500/15",
    label: "text-[#6366F1]",
    statusText: "Running",
    connector: "text-[#6366F1]",
  },
  completed: {
    box: "border-emerald-200 bg-emerald-50/60 text-[#111827]",
    label: "text-[#059669]",
    statusText: "Done",
    connector: "text-[#059669]",
  },
  warning: {
    box: "border-amber-200 bg-amber-50/60 text-[#111827]",
    label: "text-[#D97706]",
    statusText: "Tickets",
    connector: "text-[#D97706]",
  },
  failed: {
    box: "border-red-200 bg-red-50 text-[#DC2626]",
    label: "text-[#DC2626]",
    statusText: "Failed",
    connector: "text-[#DC2626]",
  },
  skipped: {
    box: "border-slate-200 bg-slate-50 text-[#667085]",
    label: "text-[#667085]",
    statusText: "Not needed",
    connector: "text-slate-300",
  },
};

export function WarRoom({
  agentStates,
  timeline,
  liveAudit,
  isGenerating,
}: WarRoomProps) {
  const steps: Array<{
    id: Extract<OrchestrationStep, "mastermind" | "workhorse_v1" | "devils_advocate" | "workhorse_v2">;
    title: string;
    subtitle: string;
  }> = [
    { id: "mastermind", title: "Mastermind", subtitle: "Constraints" },
    { id: "workhorse_v1", title: "Workhorse V1", subtitle: "Initial draft" },
    { id: "devils_advocate", title: "Devil's Advocate", subtitle: "Risk audit" },
    { id: "workhorse_v2", title: "Workhorse V2", subtitle: "If needed" },
  ];

  const hasError =
    agentStates.mastermind.status === "error" ||
    agentStates.workhorse.status === "error" ||
    agentStates.devils_advocate.status === "error";

  return (
    <section className="no-print space-y-4">
      <div className="overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E7EB] bg-[#0B1020] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <Radio
              className={`h-4 w-4 ${isGenerating ? "animate-pulse text-indigo-400" : "text-slate-400"}`}
            />
            <div>
              <h2 className="text-sm font-semibold tracking-tight text-white">
                Agent War Room
              </h2>
              <p className="text-[11px] text-slate-400">
                Real-time orchestration &amp; adversarial verification pipeline
              </p>
            </div>
          </div>

          <StatusBadge
            label={
              isGenerating
                ? "Live Stream"
                : hasError
                  ? "Run Halted"
                  : timeline.length > 0 || agentStates.mastermind.status === "completed"
                    ? "Run Complete"
                    : "Pipeline Ready"
            }
            tone={
              isGenerating
                ? "indigo"
                : hasError
                  ? "red"
                  : agentStates.mastermind.status === "completed"
                    ? "teal"
                    : "neutral"
            }
            icon={
              isGenerating
                ? "working"
                : hasError
                  ? "error"
                  : agentStates.mastermind.status === "completed"
                    ? "completed"
                    : "idle"
            }
          />
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Sequence Flow Visualization */}
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC]/70 p-3">
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              {steps.map((step, index) => {
                const state = deriveStepStatus(
                  step.id,
                  agentStates,
                  timeline,
                  liveAudit,
                  isGenerating
                );
                const style = NODE_STYLE[state];

                return (
                  <div
                    key={step.id}
                    className="flex flex-1 flex-col items-stretch md:flex-row md:items-center"
                  >
                    <div
                      className={`flex flex-1 items-center justify-between gap-2 rounded-lg border px-3 py-2 transition-all ${style.box}`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">
                          {step.title}
                        </p>
                        <p className="truncate text-[10px] text-[#667085]">
                          {step.subtitle}
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        {state === "running" && (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6366F1]" />
                        )}
                        {state === "completed" && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                        )}
                        {state === "warning" && (
                          <AlertTriangle className="h-3.5 w-3.5 text-[#D97706]" />
                        )}
                        {state === "failed" && (
                          <XCircle className="h-3.5 w-3.5 text-[#DC2626]" />
                        )}
                        <span
                          className={`text-[10px] font-semibold ${style.label}`}
                        >
                          {style.statusText}
                        </span>
                      </div>
                    </div>

                    {index < steps.length - 1 && (
                      <div className="flex items-center justify-center py-0.5 md:px-1.5 md:py-0">
                        <ArrowDown
                          className={`h-3.5 w-3.5 md:hidden ${style.connector}`}
                        />
                        <ArrowRight
                          className={`hidden h-3.5 w-3.5 md:block ${style.connector}`}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3 Agent Cards */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <AgentCard agentId="mastermind" state={agentStates.mastermind} />
            <AgentCard agentId="workhorse" state={agentStates.workhorse} />
            <AgentCard
              agentId="devils_advocate"
              state={agentStates.devils_advocate}
            />
          </div>

          {/* Live Audit Snapshot */}
          {liveAudit && isGenerating && (
            <div className="pp-enter rounded-xl border border-amber-200 bg-amber-50/70 p-4">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-[#D97706]" />
                <h3 className="text-xs font-semibold tracking-wider text-amber-900 uppercase">
                  Devil&apos;s Advocate Audit Snapshot (
                  {liveAudit.devilAdvocate.findings.length} finding
                  {liveAudit.devilAdvocate.findings.length === 1 ? "" : "s"})
                </h3>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-amber-950">
                {liveAudit.devilAdvocate.summary}
              </p>
              {liveAudit.devilAdvocate.findings.length > 0 && (
                <ul className="mt-2.5 space-y-1.5">
                  {liveAudit.devilAdvocate.findings.slice(0, 4).map((f) => (
                    <li
                      key={f.id}
                      className="rounded-lg border border-amber-200/80 bg-white/80 px-2.5 py-1.5 text-xs text-amber-950"
                    >
                      <span className="font-mono font-semibold text-[#D97706]">
                        [{f.id}]
                      </span>{" "}
                      <span className="font-semibold uppercase">
                        ({f.severity})
                      </span>{" "}
                      {f.issue}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <AgentTimeline entries={timeline} />
        </div>
      </div>
    </section>
  );
}
