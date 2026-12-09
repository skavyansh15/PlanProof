"use client";

import { ShieldAlert } from "lucide-react";
import type { AgentStatesMap } from "@/hooks/usePlanGeneration";
import type { DevilAdvocateOutput } from "@/lib/schemas/audit.schema";
import type { WarRoomTimelineEntry } from "@/lib/types";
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

export function WarRoom({
  agentStates,
  timeline,
  liveAudit,
  isGenerating,
}: WarRoomProps) {
  return (
    <section className="no-print space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Agent War Room
          </h2>
          <p className="text-xs text-slate-600">
            Transparent four-step pipeline: Mastermind → Workhorse V1 → Devil&apos;s
            Advocate → Workhorse V2
          </p>
        </div>
        <StatusBadge
          label={isGenerating ? "Live Stream" : "Pipeline Ready"}
          tone={isGenerating ? "indigo" : "neutral"}
          icon={isGenerating ? "working" : "idle"}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <AgentCard agentId="mastermind" state={agentStates.mastermind} />
        <AgentCard agentId="workhorse" state={agentStates.workhorse} />
        <AgentCard
          agentId="devils_advocate"
          state={agentStates.devils_advocate}
        />
      </div>

      {liveAudit && isGenerating && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-700" />
            <h3 className="text-xs font-semibold text-amber-900 uppercase">
              Devil&apos;s Advocate Audit Snapshot (
              {liveAudit.devilAdvocate.findings.length} finding
              {liveAudit.devilAdvocate.findings.length === 1 ? "" : "s"})
            </h3>
          </div>
          <p className="mt-1 text-xs text-amber-900">
            {liveAudit.devilAdvocate.summary}
          </p>
          {liveAudit.devilAdvocate.findings.length > 0 && (
            <ul className="mt-2 space-y-1">
              {liveAudit.devilAdvocate.findings.slice(0, 4).map((f) => (
                <li key={f.id} className="text-xs text-amber-800">
                  <span className="font-mono font-semibold">[{f.id}]</span>{" "}
                  <span className="uppercase">({f.severity})</span> {f.issue}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <AgentTimeline entries={timeline} />
    </section>
  );
}
