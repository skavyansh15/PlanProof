"use client";

import { ArrowRight, Loader2, Square } from "lucide-react";

interface GenerateButtonProps {
  isGenerating: boolean;
  onCancel?: () => void;
}

export function GenerateButton({
  isGenerating,
  onCancel,
}: GenerateButtonProps) {
  return (
    <div className="flex items-center gap-2.5">
      <button
        type="submit"
        disabled={isGenerating}
        className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-indigo-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:bg-indigo-400"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Running Agent Trio...</span>
          </>
        ) : (
          <>
            <span>Generate Verified Plan</span>
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>

      {isGenerating && onCancel && (
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          title="Cancel active run"
        >
          <Square className="h-3.5 w-3.5 fill-current" />
          <span>Stop</span>
        </button>
      )}
    </div>
  );
}
