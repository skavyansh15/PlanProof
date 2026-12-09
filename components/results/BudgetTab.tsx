"use client";

import { CheckCircle2, Info } from "lucide-react";
import type { BudgetCategory } from "@/lib/schemas/workhorse.schema";
import type { BudgetReconciliationResult } from "@/lib/types";
import { StatusBadge } from "@/components/shared/StatusBadge";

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

const BAR_COLORS: Record<BudgetCategory, string> = {
  venue: "bg-[#6366F1]",
  food_beverage: "bg-[#059669]",
  equipment_av: "bg-[#8B5CF6]",
  decor: "bg-sky-600",
  marketing: "bg-[#D97706]",
  transport: "bg-slate-600",
  materials: "bg-emerald-500",
  contingency: "bg-rose-500",
  other: "bg-slate-500",
};

interface BudgetTabProps {
  budget: BudgetReconciliationResult;
  guestCount: number;
}

export function BudgetTab({ budget, guestCount }: BudgetTabProps) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#111827]">
            Categorized Budget Allocation
          </h3>
          <p className="text-xs text-[#667085]">
            Integer minor-unit reconciliation across{" "}
            {budget.allocations.length} categories for {guestCount} guests
            (planning estimates, not vendor quotes)
          </p>
        </div>
        <StatusBadge
          label={
            budget.isExactMatch
              ? "Exact Sum Verified"
              : "Reconciliation Mismatch"
          }
          tone={budget.isExactMatch ? "teal" : "red"}
          icon={budget.isExactMatch ? "completed" : "error"}
        />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E5E7EB] bg-[#0B1020] p-4 text-white">
          <p className="text-[11px] font-medium tracking-wider text-slate-400 uppercase">
            Total Budget
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-white">
            {budget.formattedTotalBudget}
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-400">
            {budget.currency} • {budget.totalBudgetMinorUnits.toLocaleString()}{" "}
            minor units
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
          <p className="text-[11px] font-semibold tracking-wider text-[#059669] uppercase">
            Total Allocated
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-[#111827]">
            {budget.formattedTotalAllocated}
          </p>
          <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-[#059669]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>100.00% distributed</span>
          </p>
        </div>

        <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC] p-4">
          <p className="text-[11px] font-medium tracking-wider text-[#667085] uppercase">
            Remaining Unallocated
          </p>
          <p className="mt-1 text-2xl font-bold tracking-tight text-[#111827]">
            {budget.formattedRemaining}
          </p>
          <p className="mt-1 text-[11px] text-[#667085]">
            Largest-remainder rounding applied
          </p>
        </div>
      </div>

      <div className="space-y-2.5">
        {budget.allocations.map((item) => (
          <div
            key={item.id}
            className="print-break-inside-avoid rounded-xl border border-[#E5E7EB] bg-white p-4 transition hover:border-indigo-200 hover:shadow-2xs print-shadow-none"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-[#111827]">
                  {CATEGORY_LABELS[item.category] ?? item.category}
                </h4>
                <span className="rounded-md border border-[#E5E7EB] bg-[#F7F8FC] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#667085]">
                  {item.percentage.toFixed(2)}%
                </span>
              </div>
              <span className="font-mono text-sm font-bold text-[#111827]">
                {item.formattedAmount}
              </span>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-500 ${BAR_COLORS[item.category] ?? "bg-[#6366F1]"}`}
                style={{
                  width: `${Math.min(100, Math.max(2, item.percentage))}%`,
                }}
              />
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#667085]">
              {item.rationale}
            </p>
          </div>
        ))}
      </div>

      {budget.notes.length > 0 && (
        <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC] p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
            <Info className="h-3.5 w-3.5 text-[#6366F1]" />
            <span>Financial Verification Log</span>
          </div>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-[#667085]">
            {budget.notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
