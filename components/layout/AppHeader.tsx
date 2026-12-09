"use client";

import { PlusCircle, RotateCcw, ShieldCheck } from "lucide-react";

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
    <header className="no-print sticky top-0 z-30 border-b border-slate-800/90 bg-[#0B1020]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white shadow-sm shadow-indigo-500/25">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-[15px] font-semibold tracking-tight text-white">
                PlanProof
              </span>
              <span className="hidden rounded-md border border-indigo-400/25 bg-indigo-500/15 px-2 py-0.5 text-[10px] font-semibold tracking-widest text-indigo-200 uppercase sm:inline-block">
                The Agent Trio
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              AI event command center &amp; audit verification
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {isGenerating && (
            <span className="hidden items-center gap-1.5 rounded-full border border-indigo-400/30 bg-indigo-500/15 px-2.5 py-1 text-[11px] font-medium text-indigo-200 sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
              <span>Orchestrating</span>
            </span>
          )}

          <button
            type="button"
            onClick={onNewPlan}
            disabled={isGenerating}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/90 bg-[#111827] px-3 py-1.5 text-xs font-medium text-slate-100 transition hover:border-slate-600 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {hasPlan ? (
              <>
                <PlusCircle className="h-3.5 w-3.5 text-indigo-400" />
                <span>New Plan</span>
              </>
            ) : (
              <>
                <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
                <span>Reset</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
