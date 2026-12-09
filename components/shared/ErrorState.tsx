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
      className="no-print rounded-xl border border-red-200 bg-red-50 p-5 shadow-xs"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-red-900">{title}</h3>
            {code && (
              <span className="rounded bg-red-100 px-2 py-0.5 font-mono text-[11px] font-medium text-red-800">
                {code}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-red-800">{message}</p>
          {(onRetry || onReset) && (
            <div className="mt-4 flex flex-wrap gap-2.5">
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Retry Generation
                </button>
              )}
              {onReset && (
                <button
                  type="button"
                  onClick={onReset}
                  className="inline-flex items-center rounded-lg border border-red-300 bg-white px-3.5 py-1.5 text-xs font-medium text-red-800 transition hover:bg-red-50"
                >
                  Reset
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
