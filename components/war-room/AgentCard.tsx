"use client";

import {
  BrainCircuit,
  CheckCircle2,
  Hammer,
  ShieldCheck,
} from "lucide-react";
import type { AgentCardState } from "@/hooks/usePlanGeneration";
import type { AgentId } from "@/lib/types";
import { StatusBadge, type BadgeTone } from "@/components/shared/StatusBadge";

const AGENT_META: Record<
  AgentId,
  {
    stepLabel: string;
    name: string;
    role: string;
    Icon: typeof BrainCircuit;
    accentBg: string;
    accentText: string;
    activeRing: string;
    activeBar: string;
    activeBadgeTone: BadgeTone;
  }
> = {
  mastermind: {
    stepLabel: "Agent 01",
    name: "Mastermind",
    role: "Strategic Planning Intelligence",
    Icon: BrainCircuit,
    accentBg: "bg-indigo-50 text-[#6366F1]",
    accentText: "text-[#6366F1]",
    activeRing: "border-[#6366F1] ring-2 ring-indigo-500/15 shadow-sm",
    activeBar: "bg-[#6366F1]",
    activeBadgeTone: "indigo",
  },
  workhorse: {
    stepLabel: "Agent 02",
    name: "Workhorse",
    role: "Execution & Plan Generation",
    Icon: Hammer,
    accentBg: "bg-violet-50 text-[#8B5CF6]",
    accentText: "text-[#8B5CF6]",
    activeRing: "border-[#8B5CF6] ring-2 ring-violet-500/15 shadow-sm",
    activeBar: "bg-[#8B5CF6]",
    activeBadgeTone: "violet",
  },
  devils_advocate: {
    stepLabel: "Agent 03",
    name: "Devil's Advocate",
    role: "Independent Audit & Risk Detection",
    Icon: ShieldCheck,
    accentBg: "bg-amber-50 text-[#D97706]",
    accentText: "text-[#059669]",
    activeRing: "border-[#D97706] ring-2 ring-amber-500/15 shadow-sm",
    activeBar: "bg-[#D97706]",
    activeBadgeTone: "amber",
  },
};

const STATUS_BADGE_MAP: Record<
  AgentCardState["status"],
  { label: string; tone?: BadgeTone }
> = {
  idle: { label: "Standby", tone: "neutral" },
  working: { label: "Active" },
  completed: { label: "Completed", tone: "teal" },
  warning: { label: "Flagged", tone: "amber" },
  error: { label: "Error", tone: "red" },
};

interface AgentCardProps {
  agentId: AgentId;
  state: AgentCardState;
}

export function AgentCard({ agentId, state }: AgentCardProps) {
  const meta = AGENT_META[agentId];
  const { Icon } = meta;
  const badgeConfig = STATUS_BADGE_MAP[state.status];
  const badgeTone = badgeConfig.tone ?? meta.activeBadgeTone;

  const borderClass =
    state.status === "working"
      ? meta.activeRing
      : state.status === "completed"
        ? "border-emerald-200 shadow-xs"
        : state.status === "warning"
          ? "border-amber-300 shadow-xs"
          : state.status === "error"
            ? "border-red-300 shadow-xs"
            : "border-[#E5E7EB]";

  const topBarClass =
    state.status === "working"
      ? "pp-flow-bar"
      : state.status === "completed"
        ? "bg-[#059669]"
        : state.status === "warning"
          ? "bg-[#D97706]"
          : state.status === "error"
            ? "bg-[#DC2626]"
            : "bg-slate-200/70";

  return (
    <div
      className={`group relative overflow-hidden rounded-xl border bg-white transition-all duration-200 hover:shadow-sm ${borderClass}`}
    >
      <div className={`h-1 w-full transition-colors ${topBarClass}`} />

      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                state.status === "working"
                  ? `${meta.activeBar} text-white shadow-xs`
                  : state.status === "completed"
                    ? "bg-emerald-50 text-[#059669]"
                    : state.status === "warning"
                      ? "bg-amber-50 text-[#D97706]"
                      : state.status === "error"
                        ? "bg-red-50 text-[#DC2626]"
                        : meta.accentBg
              }`}
            >
              <Icon
                className={`h-4 w-4 ${state.status === "working" ? "animate-pulse" : ""}`}
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-[10px] font-semibold tracking-wider text-[#667085] uppercase">
                  {meta.stepLabel}
                </span>
                {state.status === "completed" && (
                  <CheckCircle2 className="h-3 w-3 text-[#059669]" />
                )}
              </div>
              <h3 className="text-sm font-semibold text-[#111827]">
                {meta.name}
              </h3>
            </div>
          </div>

          <StatusBadge
            label={badgeConfig.label}
            tone={badgeTone}
            icon={state.status}
          />
        </div>

        <p className="mt-1.5 text-[11px] font-medium text-[#667085]">
          {meta.role}
        </p>

        <p className="mt-2.5 text-xs leading-relaxed text-[#111827]">
          {state.message}
        </p>

        {state.detail && (
          <div className="mt-2.5 rounded-lg border border-[#E5E7EB] bg-[#F7F8FC] px-2.5 py-1.5 text-[11px] font-medium text-[#667085]">
            {state.detail}
          </div>
        )}
      </div>
    </div>
  );
}
