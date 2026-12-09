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
  { label: string; tone: BadgeTone }
> = {
  setup: { label: "Setup", tone: "neutral" },
  program: { label: "Program", tone: "indigo" },
  break: { label: "Break", tone: "teal" },
  teardown: { label: "Teardown", tone: "amber" },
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
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Chronological Event Schedule ({eventDate})
          </h3>
          <p className="text-xs text-slate-600">
            {schedule.length} scheduled blocks • {Math.floor(validation.totalDurationMinutes / 60)}h{" "}
            {validation.totalDurationMinutes % 60}m total activity time
          </p>
        </div>
        <StatusBadge
          label={
            validation.issues.filter((i) => i.code !== "out_of_order").length ===
            0
              ? "Timeline Verified"
              : "Schedule Warnings"
          }
          tone={
            validation.issues.filter((i) => i.code !== "out_of_order").length ===
            0
              ? "teal"
              : "amber"
          }
          icon={
            validation.issues.filter((i) => i.code !== "out_of_order").length ===
            0
              ? "completed"
              : "warning"
          }
        />
      </div>

      {assumptions.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
            <Info className="h-3.5 w-3.5 text-indigo-600" />
            <span>Schedule &amp; Venue Assumptions</span>
          </div>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-slate-600">
            {assumptions.map((assumption, idx) => (
              <li key={idx}>{assumption}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="relative space-y-3 before:absolute before:top-3 before:bottom-3 before:left-[17px] before:w-px before:bg-slate-200">
        {schedule.map((item) => {
          const typeStyle = TYPE_STYLES[item.type];
          return (
            <div
              key={item.id}
              className="print-break-inside-avoid relative flex gap-3.5 pl-1"
            >
              <div className="relative z-10 mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-indigo-600 shadow-2xs">
                <Clock className="h-3.5 w-3.5" />
              </div>

              <div className="flex-1 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs print-shadow-none">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-900 px-2 py-0.5 font-mono text-xs font-semibold text-white">
                      {item.startTime} – {item.endTime}
                    </span>
                    <h4 className="text-sm font-semibold text-slate-900">
                      {item.title}
                    </h4>
                  </div>
                  <StatusBadge label={typeStyle.label} tone={typeStyle.tone} />
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-600">
                  {item.description}
                </p>

                <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
                  <UserCheck className="h-3.5 w-3.5 text-slate-400" />
                  <span>Responsible: {OWNER_LABELS[item.owner]}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
