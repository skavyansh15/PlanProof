"use client";

import { CalendarClock, Check, User } from "lucide-react";
import type { Phase, Priority } from "@/lib/schemas/event.schema";
import type { ChecklistItem } from "@/lib/schemas/workhorse.schema";
import { StatusBadge, type BadgeTone } from "@/components/shared/StatusBadge";

const PHASE_SECTIONS: Array<{
  phase: Phase;
  title: string;
  subtitle: string;
}> = [
  {
    phase: "before",
    title: "Before Event",
    subtitle: "Advance prep, confirmations, and procurement",
  },
  {
    phase: "event_day",
    title: "Event Day",
    subtitle: "On-site execution, check-in, and live coordination",
  },
  {
    phase: "after",
    title: "After Event",
    subtitle: "Teardown, reconciliation, and follow-up",
  },
];

const PRIORITY_BADGES: Record<Priority, { label: string; tone: BadgeTone }> = {
  high: { label: "High", tone: "red" },
  medium: { label: "Medium", tone: "amber" },
  low: { label: "Low", tone: "neutral" },
};

const OWNER_LABELS: Record<ChecklistItem["owner"], string> = {
  organizer: "Organizer",
  volunteer_team: "Volunteer Team",
  vendor: "Vendor",
  venue: "Venue",
};

function formatDueTiming(offsetDays: number): string {
  if (offsetDays === 0) return "Event day";
  if (offsetDays < 0) {
    const abs = Math.abs(offsetDays);
    return `${abs} day${abs === 1 ? "" : "s"} before`;
  }
  return `${offsetDays} day${offsetDays === 1 ? "" : "s"} after`;
}

interface ChecklistTabProps {
  checklist: ChecklistItem[];
  checkedTaskIds: Set<string>;
  onToggleTask: (taskId: string) => void;
  readOnly?: boolean;
}

export function ChecklistTab({
  checklist,
  checkedTaskIds,
  onToggleTask,
  readOnly = false,
}: ChecklistTabProps) {
  const completedCount = checklist.filter((item) =>
    checkedTaskIds.has(item.id)
  ).length;
  const completionPct =
    checklist.length > 0
      ? Math.round((completedCount / checklist.length) * 100)
      : 0;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-[#111827]">
              Execution Checklist
            </h3>
            <p className="text-xs text-[#667085]">
              <span className="font-semibold text-[#111827]">
                {completedCount}
              </span>{" "}
              of {checklist.length} tasks completed ({completionPct}%)
            </p>
          </div>
          <span className="rounded-full border border-[#E5E7EB] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#667085]">
            Auto-saved locally
          </span>
        </div>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200/80">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#6366F1] to-[#059669] transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      <div className="space-y-6">
        {PHASE_SECTIONS.map((section) => {
          const items = checklist.filter((c) => c.phase === section.phase);
          if (items.length === 0) return null;
          const phaseDone = items.filter((i) =>
            checkedTaskIds.has(i.id)
          ).length;

          return (
            <div key={section.phase} className="space-y-2.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#E5E7EB] pb-2">
                <div>
                  <h4 className="text-sm font-semibold text-[#111827]">
                    {section.title}
                  </h4>
                  <p className="text-xs text-[#667085]">{section.subtitle}</p>
                </div>
                <span className="font-mono text-[11px] font-semibold text-[#667085]">
                  {phaseDone}/{items.length}
                </span>
              </div>

              <div className="space-y-2">
                {items.map((task) => {
                  const isChecked = checkedTaskIds.has(task.id);
                  const prio = PRIORITY_BADGES[task.priority];

                  return (
                    <div
                      key={task.id}
                      className={`print-break-inside-avoid rounded-xl border p-3.5 transition-all duration-150 ${
                        isChecked
                          ? "border-emerald-200/90 bg-emerald-50/40"
                          : "border-[#E5E7EB] bg-white hover:border-indigo-200 hover:shadow-2xs"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {readOnly ? (
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                              isChecked
                                ? "border-[#059669] bg-[#059669] text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {isChecked && <Check className="h-3.5 w-3.5" />}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onToggleTask(task.id)}
                            aria-label={`Mark "${task.title}" as ${isChecked ? "incomplete" : "complete"}`}
                            className={`no-print mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all duration-150 ${
                              isChecked
                                ? "border-[#059669] bg-[#059669] text-white shadow-2xs"
                                : "border-slate-300 bg-white text-transparent hover:border-[#6366F1]"
                            }`}
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-sm font-semibold transition-colors ${
                                isChecked
                                  ? "text-[#667085] line-through"
                                  : "text-[#111827]"
                              }`}
                            >
                              {task.title}
                            </span>
                            <StatusBadge label={prio.label} tone={prio.tone} />
                          </div>

                          <p
                            className={`mt-1 text-xs leading-relaxed ${
                              isChecked ? "text-slate-400" : "text-[#667085]"
                            }`}
                          >
                            {task.description}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] font-medium text-[#667085]">
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#F7F8FC] px-2 py-0.5">
                              <User className="h-3 w-3 text-[#6366F1]" />
                              {OWNER_LABELS[task.owner]}
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-md bg-[#F7F8FC] px-2 py-0.5">
                              <CalendarClock className="h-3 w-3 text-[#8B5CF6]" />
                              {formatDueTiming(task.dueOffsetDays)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
