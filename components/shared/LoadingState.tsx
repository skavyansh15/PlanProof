import { Loader2 } from "lucide-react";

interface LoadingStateProps {
  title?: string;
  description?: string;
  onCancel?: () => void;
}

export function LoadingState({
  title = "The Agent Trio is collaborating",
  description = "Mastermind, Workhorse, and Devil's Advocate are validating and refining your event plan.",
  onCancel,
}: LoadingStateProps) {
  return (
    <div className="no-print rounded-xl border border-indigo-200 bg-indigo-50/60 p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Loader2 className="h-4 w-4 animate-spin" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
            <p className="mt-0.5 text-xs text-slate-600">{description}</p>
          </div>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Cancel Run
          </button>
        )}
      </div>
    </div>
  );
}
