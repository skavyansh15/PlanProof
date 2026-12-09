import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from "lucide-react";
import type { ReactNode } from "react";

export type BadgeTone =
  | "neutral"
  | "indigo"
  | "teal"
  | "amber"
  | "red";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  teal: "bg-teal-50 text-teal-800 border-teal-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
  red: "bg-red-50 text-red-700 border-red-200",
};

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: "idle" | "working" | "completed" | "warning" | "error";
  className?: string;
}

export function StatusBadge({
  label,
  tone = "neutral",
  icon,
  className = "",
}: StatusBadgeProps) {
  let iconNode: ReactNode = null;
  if (icon === "idle") {
    iconNode = <Clock className="h-3.5 w-3.5" />;
  } else if (icon === "working") {
    iconNode = <Loader2 className="h-3.5 w-3.5 animate-spin" />;
  } else if (icon === "completed") {
    iconNode = <CheckCircle2 className="h-3.5 w-3.5" />;
  } else if (icon === "warning") {
    iconNode = <AlertTriangle className="h-3.5 w-3.5" />;
  } else if (icon === "error") {
    iconNode = <XCircle className="h-3.5 w-3.5" />;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${TONE_CLASSES[tone]} ${className}`}
    >
      {iconNode}
      <span>{label}</span>
    </span>
  );
}
