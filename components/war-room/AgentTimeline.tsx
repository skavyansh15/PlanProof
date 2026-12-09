"use client";

import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  XCircle,
} from "lucide-react";
import type { WarRoomTimelineEntry } from "@/lib/types";

const AGENT_META: Record<
  WarRoomTimelineEntry["agent"],
  { label: string; badgeClass: string }
> = {
  mastermind: {
    label: "Mastermind",
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  },
  workhorse: {
    label: "Workhorse",
    badgeClass: "bg-violet-50 text-violet-700 border-violet-200/80",
  },
  devils_advocate: {
    label: "Devil's Advocate",
    badgeClass: "bg-amber-50 text-[#D97706] border-amber-200/80",
  },
};

function formatTime(iso: string): string {
  try {
    const date = new Date(iso);
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  } catch {
    return "";
  }
}

interface AgentTimelineProps {
  entries: WarRoomTimelineEntry[];
}

export function AgentTimeline({ entries }: AgentTimelineProps) {
  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="rounded-xl border border-[#E5E7EB] bg-white p-4 shadow-xs">
      <div className="flex items-center justify-between gap-2 border-b border-[#E5E7EB] pb-3">
        <div className="flex items-center gap-2">
          <Activity className="h-3.5 w-3.5 text-[#6366F1]" />
          <h3 className="text-xs font-semibold tracking-wider text-[#111827] uppercase">
            Live Activity Feed
          </h3>
        </div>
        <span className="font-mono text-[11px] font-medium text-[#667085]">
          {entries.length} event{entries.length === 1 ? "" : "s"}
        </span>
      </div>

      <ol className="relative mt-3.5 space-y-3 before:absolute before:top-2 before:bottom-2 before:left-[9px] before:w-px before:bg-[#E5E7EB]">
        {entries.map((entry) => {
          const agent = AGENT_META[entry.agent];
          return (
            <li
              key={entry.id}
              className="pp-enter relative flex items-start gap-3 text-xs"
            >
              <div className="relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white ring-2 ring-[#F7F8FC]">
                {entry.status === "working" && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#6366F1]" />
                )}
                {entry.status === "completed" && (
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#059669]" />
                )}
                {entry.status === "warning" && (
                  <AlertTriangle className="h-3.5 w-3.5 text-[#D97706]" />
                )}
                {entry.status === "error" && (
                  <XCircle className="h-3.5 w-3.5 text-[#DC2626]" />
                )}
              </div>

              <div className="min-w-0 flex-1 rounded-lg border border-slate-100 bg-[#F7F8FC]/60 px-3 py-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-md border px-1.5 py-0.5 text-[10px] font-semibold ${agent.badgeClass}`}
                    >
                      {agent.label}
                    </span>
                    <span className="font-mono text-[10px] text-[#667085]">
                      {entry.step.replace(/_/g, " ")}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[#667085]">
                    {formatTime(entry.timestamp)}
                  </span>
                </div>
                <p className="mt-1 font-medium text-[#111827]">
                  {entry.message}
                </p>
                {entry.detail && (
                  <p className="mt-0.5 text-[11px] text-[#667085]">
                    {entry.detail}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
