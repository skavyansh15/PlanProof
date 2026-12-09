"use client";

import { BrainCircuit, ClipboardList, ShieldAlert } from "lucide-react";
import type { AgentCardState } from "@/hooks/usePlanGeneration";
import type { AgentId } from "@/lib/types";
import { StatusBadge, type BadgeTone } from "@/components/shared/StatusBadge";

const AGENT_META: Record<
  AgentId,
  {
    name: string;
    role: string;
    Icon: typeof BrainCircuit;
  }
> = {
  mastermind: {
    name: "Mastermind",
    role: "Strategy & Constraints",
    Icon: BrainCircuit,
  },
  workhorse: {
    name: "Workhorse",
    role: "Drafting & Revision",
    Icon: ClipboardList,
  },
  devils_advocate: {
    name: "Devil's Advocate",
    role: "Risk & Feasibility Audit",
    Icon: ShieldAlert,
  },
};

const STATUS_BADGE_MAP: Record<
  AgentCardState["status"],
  { label: string; tone: BadgeTone }
> = {
  idle: { label: "Standby", tone: "neutral" },
  working: { label: "Active", tone: "indigo" },
  completed: { label: "Completed", tone: "teal" },
  warning: { label: "Flagged", tone: "amber" },
  error: { label: "Error", tone: "red" },
};

interface AgentCardProps {
  agentId: AgentId;
  state: AgentCardState;
}

export function AgentCard({ agentId, state }: AgentCardProps) {
  const { name, role, Icon } = AGENT_META[agentId];
  const badge = STATUS_BADGE_MAP[state.status];

  const borderClass =
    state.status === "working"
      ? "border-indigo-400 ring-2 ring-indigo-500/15"
      : state.status === "completed"
        ? "border-teal-200"
        : state.status === "warning"
          ? "border-amber-300"
          : state.status === "error"
            ? "border-red-300"
            : "border-slate-200";

  return (
    <div
      className={`rounded-xl border bg-white p-4 shadow-xs transition ${borderClass}`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
              state.status === "working"
                ? "bg-indigo-600 text-white"
                : state.status === "completed"
                  ? "bg-teal-50 text-teal-700"
                  : state.status === "warning"
                    ? "bg-amber-50 text-amber-700"
                    : state.status === "error"
                      ? "bg-red-50 text-red-700"
                      : "bg-slate-100 text-slate-600"
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{name}</h3>
            <p className="text-[11px] font-medium text-slate-500">{role}</p>
          </div>
        </div>
        <StatusBadge
          label={badge.label}
          tone={badge.tone}
          icon={state.status}
        />
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-700">
        {state.message}
      </p>

      {state.detail && (
        <p className="mt-1.5 rounded-md bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600">
          {state.detail}
        </p>
      )}
    </div>
  );
}
