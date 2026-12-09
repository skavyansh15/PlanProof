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
  venue: "bg-indigo-600",
  food_beverage: "bg-teal-600",
  equipment_av: "bg-sky-600",
  decor: "bg-violet-600",
  marketing: "bg-amber-600",
  transport: "bg-slate-600",
  materials: "bg-emerald-600",
  contingency: "bg-rose-600",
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
          <h3 className="text-sm font-semibold text-slate-900">
            Categorized Budget Allocation
          </h3>
          <p className="text-xs text-slate-600">
            Exact integer minor-unit reconciliation across{" "}
            {budget.allocations.length} categories for {guestCount} guests (not
            vendor quotes)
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
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-medium text-slate-500">Total Budget</p>
          <p className="mt-1 text-xl font-bold tracking-tight text-slate-900">
            {budget.formattedTotalBudget}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {budget.currency} ({budget.totalBudgetMinorUnits.toLocaleString()}{" "}
            minor units)
          </p>
        </div>

        <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4">
          <p className="text-xs font-medium text-teal-800">Total Allocated</p>
          <p className="mt-1 text-xl font-bold tracking-tight text-teal-900">
            {budget.formattedTotalAllocated}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-[11px] text-teal-700">
            <CheckCircle2 className="h-3 w-3" />
            <span>100.00% distributed</span>
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">
            Remaining Unallocated
          </p>
          <p className="mt-1 text-xl font-bold tracking-tight text-slate-900">
            {budget.formattedRemaining}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-500">
            Largest-remainder rounding applied
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {budget.allocations.map((item) => (
          <div
            key={item.id}
            className="print-break-inside-avoid rounded-xl border border-slate-200 bg-white p-4 shadow-2xs print-shadow-none"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-semibold text-slate-900">
                  {CATEGORY_LABELS[item.category] ?? item.category}
                </h4>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600">
                  {item.percentage.toFixed(2)}%
                </span>
              </div>
              <span className="text-sm font-bold text-slate-900">
                {item.formattedAmount}
              </span>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full ${BAR_COLORS[item.category] ?? "bg-indigo-600"}`}
                style={{
                  width: `${Math.min(100, Math.max(2, item.percentage))}%`,
                }}
              />
            </div>

            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {item.rationale}
            </p>
          </div>
        ))}
      </div>

      {budget.notes.length > 0 && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800">
            <Info className="h-3.5 w-3.5 text-indigo-600" />
            <span>Financial Verification Log</span>
          </div>
          <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-slate-600">
            {budget.notes.map((note, idx) => (
              <li key={idx}>{note}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
