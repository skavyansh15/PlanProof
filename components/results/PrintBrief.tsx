import { Check } from "lucide-react";
import type { Phase, Priority } from "@/lib/schemas/event.schema";
import type {
  BudgetCategory,
  ChecklistItem,
  ScheduleItem,
} from "@/lib/schemas/workhorse.schema";
import type { FinalPlanPayload } from "@/lib/types";

const OWNER_LABELS: Record<ScheduleItem["owner"], string> = {
  organizer: "Organizer",
  volunteer_team: "Volunteer Team",
  vendor: "Vendor",
  venue: "Venue",
};

const SCHEDULE_TYPE_LABELS: Record<ScheduleItem["type"], string> = {
  setup: "Setup",
  program: "Program",
  break: "Break",
  teardown: "Teardown",
};

const CATEGORY_LABELS: Record<BudgetCategory, string> = {
  venue: "Venue & Space",
  food_beverage: "Food & Beverage",
  equipment_av: "Equipment & AV",
  decor: "Decor & Ambience",
  marketing: "Marketing & Outreach",
  transport: "Transport & Logistics",
  materials: "Materials & Supplies",
  contingency: "Contingency Reserve",
  other: "Other Operations",
};

const PHASE_SECTIONS: Array<{ phase: Phase; title: string }> = [
  { phase: "before", title: "Before Event" },
  { phase: "event_day", title: "Event Day" },
  { phase: "after", title: "After Event" },
];

const PRIORITY_LABELS: Record<Priority, string> = {
  high: "High",
  medium: "Medium",
  low: "Low",
};

function formatDueTiming(offsetDays: number): string {
  if (offsetDays === 0) return "Event day";
  if (offsetDays < 0) {
    const abs = Math.abs(offsetDays);
    return `${abs} day${abs === 1 ? "" : "s"} before`;
  }
  return `${offsetDays} day${offsetDays === 1 ? "" : "s"} after`;
}

interface PrintBriefProps {
  payload: FinalPlanPayload;
  checkedTaskIds: Set<string>;
}

export function PrintBrief({ payload, checkedTaskIds }: PrintBriefProps) {
  const { input, finalPlan, finalBudget, finalScheduleValidation } = payload;

  const totalHours = Math.floor(
    finalScheduleValidation.totalDurationMinutes / 60
  );
  const totalMinutes = finalScheduleValidation.totalDurationMinutes % 60;
  const completedCount = finalPlan.checklist.filter((item) =>
    checkedTaskIds.has(item.id)
  ).length;

  return (
    <article className="hidden print:block text-[#111827]">
      {/* 1. Event Overview */}
      <header className="print-break-inside-avoid border-b-2 border-[#0B1020] pb-4">
        <div className="flex items-center justify-between text-[9pt] font-semibold tracking-widest text-[#667085] uppercase">
          <span>PlanProof — Event Execution Brief</span>
          <span>Event Date: {input.eventDate}</span>
        </div>

        <h1 className="mt-2 text-[20pt] font-bold leading-tight tracking-tight text-[#0B1020]">
          {finalPlan.headline}
        </h1>

        <p className="mt-2 text-[10.5pt] leading-relaxed text-[#374151]">
          {finalPlan.summary}
        </p>

        <div className="mt-4 grid grid-cols-4 gap-3 rounded-lg border border-[#E5E7EB] bg-[#F7F8FC] p-3">
          <div>
            <p className="text-[8pt] font-semibold tracking-wider text-[#667085] uppercase">
              Event Type
            </p>
            <p className="mt-0.5 text-[10pt] font-semibold text-[#111827]">
              {input.eventType}
            </p>
          </div>
          <div>
            <p className="text-[8pt] font-semibold tracking-wider text-[#667085] uppercase">
              Date
            </p>
            <p className="mt-0.5 font-mono text-[10pt] font-semibold text-[#111827]">
              {input.eventDate}
            </p>
          </div>
          <div>
            <p className="text-[8pt] font-semibold tracking-wider text-[#667085] uppercase">
              Total Budget
            </p>
            <p className="mt-0.5 font-mono text-[10pt] font-semibold text-[#111827]">
              {finalBudget.formattedTotalBudget} ({input.currency})
            </p>
          </div>
          <div>
            <p className="text-[8pt] font-semibold tracking-wider text-[#667085] uppercase">
              Guests
            </p>
            <p className="mt-0.5 font-mono text-[10pt] font-semibold text-[#111827]">
              {input.guestCount}
            </p>
          </div>
        </div>

        {finalPlan.assumptions.length > 0 && (
          <div className="mt-3.5">
            <h2 className="text-[9pt] font-bold tracking-wider text-[#667085] uppercase">
              Key Planning Assumptions
            </h2>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-[9.5pt] text-[#374151]">
              {finalPlan.assumptions.map((assumption, idx) => (
                <li key={idx}>{assumption}</li>
              ))}
            </ul>
          </div>
        )}
      </header>

      {/* 2. Event Schedule */}
      <section className="mt-6">
        <div className="print-break-after-avoid flex items-baseline justify-between border-b border-[#E5E7EB] pb-1.5">
          <h2 className="text-[12pt] font-bold tracking-tight text-[#0B1020]">
            01 / Event Schedule
          </h2>
          <span className="text-[9pt] font-medium text-[#667085]">
            {finalPlan.schedule.length} blocks • {totalHours}h {totalMinutes}m
            scheduled
          </span>
        </div>

        <table className="mt-3 w-full border-collapse text-left text-[9.5pt]">
          <thead>
            <tr className="border-b border-[#D1D5DB] bg-[#F7F8FC] text-[8pt] font-bold tracking-wider text-[#667085] uppercase">
              <th className="w-[105px] px-2.5 py-2">Time</th>
              <th className="w-[185px] px-2.5 py-2">Activity</th>
              <th className="w-[78px] px-2.5 py-2">Type</th>
              <th className="w-[105px] px-2.5 py-2">Owner</th>
              <th className="px-2.5 py-2">Details</th>
            </tr>
          </thead>
          <tbody>
            {finalPlan.schedule.map((item) => (
              <tr
                key={item.id}
                className="border-b border-[#E5E7EB] align-top"
              >
                <td className="px-2.5 py-2 font-mono text-[9pt] font-semibold whitespace-nowrap text-[#0B1020]">
                  {item.startTime}–{item.endTime}
                </td>
                <td className="px-2.5 py-2 font-semibold text-[#111827]">
                  {item.title}
                </td>
                <td className="px-2.5 py-2 text-[9pt] text-[#667085]">
                  {SCHEDULE_TYPE_LABELS[item.type]}
                </td>
                <td className="px-2.5 py-2 text-[9pt] text-[#374151]">
                  {OWNER_LABELS[item.owner]}
                </td>
                <td className="px-2.5 py-2 text-[9pt] leading-snug text-[#4B5563]">
                  {item.description}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* 3. Budget Split */}
      <section className="mt-7">
        <div className="print-break-after-avoid flex items-baseline justify-between border-b border-[#E5E7EB] pb-1.5">
          <h2 className="text-[12pt] font-bold tracking-tight text-[#0B1020]">
            02 / Budget Split
          </h2>
          <span className="text-[9pt] font-medium text-[#667085]">
            {finalBudget.allocations.length} categories •{" "}
            {finalBudget.isExactMatch
              ? "Exact sum reconciled"
              : "See budget totals"}
          </span>
        </div>

        <div className="print-break-inside-avoid mt-3 grid grid-cols-3 gap-3 rounded-lg border border-[#E5E7EB] bg-[#F7F8FC] p-3">
          <div>
            <p className="text-[8pt] font-semibold tracking-wider text-[#667085] uppercase">
              Total Budget
            </p>
            <p className="mt-0.5 font-mono text-[11pt] font-bold text-[#111827]">
              {finalBudget.formattedTotalBudget}
            </p>
          </div>
          <div>
            <p className="text-[8pt] font-semibold tracking-wider text-[#059669] uppercase">
              Total Allocated
            </p>
            <p className="mt-0.5 font-mono text-[11pt] font-bold text-[#111827]">
              {finalBudget.formattedTotalAllocated}
            </p>
          </div>
          <div>
            <p className="text-[8pt] font-semibold tracking-wider text-[#667085] uppercase">
              Remaining
            </p>
            <p className="mt-0.5 font-mono text-[11pt] font-bold text-[#111827]">
              {finalBudget.formattedRemaining}
            </p>
          </div>
        </div>

        <table className="mt-3 w-full border-collapse text-left text-[9.5pt]">
          <thead>
            <tr className="border-b border-[#D1D5DB] bg-[#F7F8FC] text-[8pt] font-bold tracking-wider text-[#667085] uppercase">
              <th className="w-[165px] px-2.5 py-2">Category</th>
              <th className="w-[70px] px-2.5 py-2 text-right">Share</th>
              <th className="w-[110px] px-2.5 py-2 text-right">Amount</th>
              <th className="px-2.5 py-2">Allocation Rationale</th>
            </tr>
          </thead>
          <tbody>
            {finalBudget.allocations.map((alloc) => (
              <tr
                key={alloc.id}
                className="border-b border-[#E5E7EB] align-top"
              >
                <td className="px-2.5 py-2 font-semibold text-[#111827]">
                  {CATEGORY_LABELS[alloc.category] ?? alloc.category}
                </td>
                <td className="px-2.5 py-2 text-right font-mono text-[9pt] text-[#374151]">
                  {alloc.percentage.toFixed(2)}%
                </td>
                <td className="px-2.5 py-2 text-right font-mono font-semibold text-[#111827]">
                  {alloc.formattedAmount}
                </td>
                <td className="px-2.5 py-2 text-[9pt] leading-snug text-[#4B5563]">
                  {alloc.rationale}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-[#0B1020] bg-[#F7F8FC] font-bold text-[#0B1020]">
              <td className="px-2.5 py-2">Total</td>
              <td className="px-2.5 py-2 text-right font-mono">100.00%</td>
              <td className="px-2.5 py-2 text-right font-mono">
                {finalBudget.formattedTotalAllocated}
              </td>
              <td className="px-2.5 py-2 text-[8.5pt] font-normal text-[#667085]">
                Planning allocations (not verified vendor quotes)
              </td>
            </tr>
          </tfoot>
        </table>
      </section>

      {/* 4. Actionable Checklist */}
      <section className="print-break-before mt-7">
        <div className="print-break-after-avoid flex items-baseline justify-between border-b border-[#E5E7EB] pb-1.5">
          <h2 className="text-[12pt] font-bold tracking-tight text-[#0B1020]">
            03 / Execution Checklist
          </h2>
          <span className="text-[9pt] font-medium text-[#667085]">
            {completedCount} of {finalPlan.checklist.length} tasks completed
          </span>
        </div>

        <div className="mt-4 space-y-5">
          {PHASE_SECTIONS.map((section) => {
            const items: ChecklistItem[] = finalPlan.checklist.filter(
              (c) => c.phase === section.phase
            );
            if (items.length === 0) return null;

            return (
              <div key={section.phase}>
                <h3 className="print-break-after-avoid border-b border-[#E5E7EB] pb-1 text-[10pt] font-bold tracking-wider text-[#0B1020] uppercase">
                  {section.title} ({items.length})
                </h3>

                <ul className="mt-2 divide-y divide-[#E5E7EB]">
                  {items.map((task) => {
                    const isChecked = checkedTaskIds.has(task.id);
                    return (
                      <li
                        key={task.id}
                        className="print-break-inside-avoid flex items-start gap-2.5 py-2"
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-0.5 inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-xs border ${
                            isChecked
                              ? "border-[#059669] bg-[#059669] text-white"
                              : "border-[#9CA3AF] bg-white text-transparent"
                          }`}
                        >
                          <Check className="h-2.5 w-2.5" />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span
                              className={`text-[9.5pt] font-semibold ${
                                isChecked
                                  ? "text-[#667085] line-through"
                                  : "text-[#111827]"
                              }`}
                            >
                              {task.title}
                            </span>
                            <span className="text-[8.5pt] font-medium text-[#667085]">
                              {PRIORITY_LABELS[task.priority]} •{" "}
                              {OWNER_LABELS[task.owner]} •{" "}
                              {formatDueTiming(task.dueOffsetDays)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[9pt] leading-snug text-[#4B5563]">
                            {task.description}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </article>
  );
}
