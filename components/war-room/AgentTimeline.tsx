"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  XCircle,
} from "lucide-react";
import type { WarRoomTimelineEntry } from "@/lib/types";

const AGENT_NAMES: Record<WarRoomTimelineEntry["agent"], string> = {
  mastermind: "Mastermind",
  workhorse: "Workhorse",
  devils_advocate: "Devil's Advocate",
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
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        Live Execution Timeline
      </h3>

      <ol className="mt-3 space-y-2.5">
        {entries.map((entry) => {
          return (
            <li key={entry.id} className="flex items-start gap-2.5 text-xs">
              <div className="mt-0.5 shrink-0">
                {entry.status === "working" && (
                  <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                )}
                {entry.status === "completed" && (
                  <CheckCircle2 className="h-4 w-4 text-teal-700" />
                )}
                {entry.status === "warning" && (
                  <AlertTriangle className="h-4 w-4 text-amber-600" />
                )}
                {entry.status === "error" && (
                  <XCircle className="h-4 w-4 text-red-600" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="font-semibold text-slate-800">
                    {AGENT_NAMES[entry.agent]}
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {formatTime(entry.timestamp)}
                  </span>
                </div>
                <p className="text-slate-700">{entry.message}</p>
                {entry.detail && (
                  <p className="mt-0.5 text-[11px] text-slate-500">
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
