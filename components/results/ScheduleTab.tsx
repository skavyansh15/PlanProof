"use client";

import { Clock, Info, UserCheck } from "lucide-react";
import type { ScheduleItem } from "@/lib/schemas/workhorse.schema";
import type { ScheduleValidationResult } from "@/lib/types";
import { StatusBadge, type BadgeTone } from "@/components/shared/StatusBadge";

const OWNER_LABELS: Record<ScheduleItem["owner"], string> = {
  organizer: "Organizer",
  volunteer_team: "Volunteer Team",
  vendor: "Vendor",
  venue: "Venue",
};

const TYPE_STYLES: Record<
  ScheduleItem["type"],
  { label: string; tone: BadgeTone; dot: string }
> = {
  setup: {
    label: "Setup",
    tone: "neutral",
    dot: "border-slate-300 text-slate-600",
  },
  program: {
    label: "Program",
    tone: "indigo",
    dot: "border-indigo-300 text-[#6366F1]",
  },
  break: {
    label: "Break",
    tone: "teal",
    dot: "border-emerald-300 text-[#059669]",
  },
  teardown: {
    label: "Teardown",
    tone: "amber",
    dot: "border-amber-300 text-[#D97706]",
  },
};

interface ScheduleTabProps {
  schedule: ScheduleItem[];
  assumptions: string[];
  validation: ScheduleValidationResult;
  eventDate: string;
}

export function ScheduleTab({
  schedule,
  assumptions,
  validation,
  eventDate,
}: ScheduleTabProps) {
  const blockingIssues = validation.issues.filter(
    (i) => i.code !== "out_of_order"
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#111827]">
            Chronological Event Schedule ({eventDate})
          </h3>
          <p className="text-xs text-[#667085]">
            {schedule.length} time-ordered blocks •{" "}
            {Math.floor(validation.totalDurationMinutes / 60)}h{" "}
            {validation.totalDurationMinutes % 60}m scheduled duration
          </p>
        </div>
        <StatusBadge
          label={
            blockingIssues.length === 0
              ? "Timeline Verified"
              : "Schedule Warnings"
          }
          tone={blockingIssues.length === 0 ? "teal" : "amber"}
          icon={blockingIssues.length === 0 ? "completed" : "warning"}
        />
      </div>

      {assumptions.length > 0 && (
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC] p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
            <Info className="h-3.5 w-3.5 text-[#6366F1]" />
            <span>Schedule &amp; Venue Assumptions</span>
          </div>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-[#667085]">
            {assumptions.map((assumption, idx) => (
              <li key={idx}>{assumption}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="relative space-y-3 before:absolute before:top-4 before:bottom-4 before:left-[15px] before:w-px before:bg-[#E5E7EB]">
        {schedule.map((item) => {
          const typeStyle = TYPE_STYLES[item.type];
          return (
            <div
              key={item.id}
              className="print-break-inside-avoid relative flex gap-3.5"
            >
              <div
                className={`relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border bg-white shadow-2xs ${typeStyle.dot}`}
              >
                <Clock className="h-3.5 w-3.5" />
              </div>

              <div className="flex-1 rounded-xl border border-[#E5E7EB] bg-white px-4 py-3.5 transition hover:border-indigo-200 hover:shadow-2xs print-shadow-none">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="rounded-md bg-[#0B1020] px-2.5 py-0.5 font-mono text-xs font-semibold text-white">
                      {item.startTime} – {item.endTime}
                    </span>
                    <h4 className="text-sm font-semibold text-[#111827]">
                      {item.title}
                    </h4>
                  </div>
                  <StatusBadge label={typeStyle.label} tone={typeStyle.tone} />
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[#667085]">
                  {item.description}
                </p>

                <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-md bg-[#F7F8FC] px-2 py-0.5 text-[11px] font-medium text-[#667085]">
                  <UserCheck className="h-3 w-3 text-[#6366F1]" />
                  <span>Owner: {OWNER_LABELS[item.owner]}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
