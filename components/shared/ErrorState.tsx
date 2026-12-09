import { AlertCircle, RotateCcw } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  message: string;
  code?: string;
  onRetry?: () => void;
  onReset?: () => void;
}

export function ErrorState({
  title = "Plan generation could not be completed",
  message,
  code,
  onRetry,
  onReset,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="no-print pp-enter overflow-hidden rounded-xl border border-red-200 bg-white shadow-sm"
    >
      <div className="h-1 w-full bg-[#DC2626]" />
      <div className="flex items-start gap-3.5 p-5">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-50 text-[#DC2626]">
          <AlertCircle className="h-5 w-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[#111827]">{title}</h3>
            {code && (
              <span className="rounded-md border border-red-200 bg-red-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-[#DC2626]">
                {code}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[#667085] sm:text-sm">
            {message}
          </p>
          {(onRetry || onReset) && (
            <div className="mt-4 flex flex-wrap gap-2.5">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#DC2626] px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-red-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Retry Generation</span>
                </button>
              )}
              {onReset && (
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center rounded-lg border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] transition hover:bg-slate-50"
                >
                  Reset Workspace
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
