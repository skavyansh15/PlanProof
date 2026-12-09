"use client";

import { ArrowRight, Loader2, Sparkles, Square } from "lucide-react";

interface GenerateButtonProps {
  isGenerating: boolean;
  onCancel?: () => void;
}

export function GenerateButton({
  isGenerating,
  onCancel,
}: GenerateButtonProps) {
  return (
    <div className="flex items-center gap-2.5 pt-1">
      <button
        type="submit"
        disabled={isGenerating}
        className="group relative inline-flex flex-1 items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-indigo-500/20 transition-all duration-150 hover:-translate-y-px hover:shadow-md hover:shadow-indigo-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6366F1] active:translate-y-0 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-65 disabled:shadow-none"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Orchestrating Agent Trio...</span>
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4 text-indigo-100" />
            <span>Generate Verified Plan</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" />
          </>
        )}
      </button>

      {isGenerating && onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-3 text-xs font-semibold text-[#111827] transition hover:border-slate-300 hover:bg-slate-50"
          title="Cancel active run"
        >
          <Square className="h-3.5 w-3.5 fill-current text-slate-600" />
          <span>Stop</span>
        </button>
      )}
    </div>
  );
}
