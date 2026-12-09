"use client";

import { PlusCircle, ShieldCheck } from "lucide-react";

interface AppHeaderProps {
  hasPlan: boolean;
  isGenerating: boolean;
  onNewPlan: () => void;
}

export function AppHeader({
  hasPlan,
  isGenerating,
  onNewPlan,
}: AppHeaderProps) {
  return (
    <header className="no-print border-b border-slate-800 bg-[#0B1220] text-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-semibold tracking-tight text-white">
                PlanProof
              </span>
              <span className="hidden rounded-full border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-300 sm:inline-block">
                The Agent Trio
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Audited AI event planning with live War Room verification
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onNewPlan}
          disabled={isGenerating}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <PlusCircle className="h-3.5 w-3.5" />
          <span>{hasPlan ? "New Plan" : "Reset"}</span>
        </button>
      </div>
    </header>
  );
}
