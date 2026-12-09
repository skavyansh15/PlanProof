import { Cpu, Square } from "lucide-react";

interface LoadingStateProps {
  title?: string;
  description?: string;
  onCancel?: () => void;
}

export function LoadingState({
  title = "The Agent Trio is orchestrating your plan",
  description = "Live streaming constraints, schedule synthesis, risk audit, and targeted corrections.",
  onCancel,
}: LoadingStateProps) {
  return (
    <div className="no-print pp-enter overflow-hidden rounded-xl border border-indigo-200/90 bg-white shadow-sm">
      <div className="pp-flow-bar h-1 w-full" />
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] text-white shadow-xs">
            <Cpu className="h-4 w-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-[#111827]">{title}</h3>
              <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-indigo-700 uppercase">
                Streaming
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[#667085]">{description}</p>
          </div>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-[#E5E7EB] bg-white px-3 py-1.5 text-xs font-semibold text-[#111827] transition hover:border-slate-300 hover:bg-slate-50"
          >
            <Square className="h-3 w-3 fill-current text-slate-600" />
            <span>Cancel Run</span>
          </button>
        )}
      </div>
    </div>
  );
}
