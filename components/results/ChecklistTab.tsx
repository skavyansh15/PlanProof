"use client";

import { CalendarClock, CheckSquare, Square, User } from "lucide-react";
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
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Execution Checklist
            </h3>
            <p className="text-xs text-slate-600">
              {completedCount} of {checklist.length} tasks completed (
              {completionPct}%)
            </p>
          </div>
          <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
            Saved locally
          </span>
        </div>
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
          <div
            className="h-full rounded-full bg-teal-600 transition-all"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      <div className="space-y-6">
        {PHASE_SECTIONS.map((section) => {
          const items = checklist.filter((c) => c.phase === section.phase);
          if (items.length === 0) return null;

          return (
            <div key={section.phase} className="space-y-2.5">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">
                  {section.title}
                </h4>
                <p className="text-xs text-slate-500">{section.subtitle}</p>
              </div>

              <div className="space-y-2">
                {items.map((task) => {
                  const isChecked = checkedTaskIds.has(task.id);
                  const prio = PRIORITY_BADGES[task.priority];

                  return (
                    <div
                      key={task.id}
                      className={`print-break-inside-avoid rounded-xl border p-3.5 transition ${
                        isChecked
                          ? "border-teal-200 bg-teal-50/40"
                          : "border-slate-200 bg-white"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {readOnly ? (
                          <span className="mt-0.5 text-slate-500">
                            {isChecked ? (
                              <CheckSquare className="h-4 w-4 text-teal-700" />
                            ) : (
                              <Square className="h-4 w-4 text-slate-400" />
                            )}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => onToggleTask(task.id)}
                            aria-label={`Mark "${task.title}" as ${isChecked ? "incomplete" : "complete"}`}
                            className="no-print mt-0.5 shrink-0 text-slate-500 transition hover:text-indigo-600"
                          >
                            {isChecked ? (
                              <CheckSquare className="h-5 w-5 text-teal-700" />
                            ) : (
                              <Square className="h-5 w-5 text-slate-400" />
                            )}
                          </button>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`text-sm font-semibold ${
                                isChecked
                                  ? "text-slate-500 line-through"
                                  : "text-slate-900"
                              }`}
                            >
                              {task.title}
                            </span>
                            <StatusBadge label={prio.label} tone={prio.tone} />
                          </div>

                          <p className="mt-1 text-xs leading-relaxed text-slate-600">
                            {task.description}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-4 text-[11px] font-medium text-slate-500">
                            <span className="inline-flex items-center gap-1">
                              <User className="h-3 w-3 text-slate-400" />
                              {OWNER_LABELS[task.owner]}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <CalendarClock className="h-3 w-3 text-slate-400" />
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
