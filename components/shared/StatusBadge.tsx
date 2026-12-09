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
  | "violet"
  | "teal"
  | "amber"
  | "red";

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-slate-100/90 text-[#667085] border-[#E5E7EB]",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  violet: "bg-violet-50 text-violet-700 border-violet-200/80",
  teal: "bg-emerald-50 text-[#059669] border-emerald-200/80",
  amber: "bg-amber-50 text-[#D97706] border-amber-200/80",
  red: "bg-red-50 text-[#DC2626] border-red-200/80",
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
    iconNode = <Clock className="h-3 w-3" />;
  } else if (icon === "working") {
    iconNode = <Loader2 className="h-3 w-3 animate-spin" />;
  } else if (icon === "completed") {
    iconNode = <CheckCircle2 className="h-3 w-3" />;
  } else if (icon === "warning") {
    iconNode = <AlertTriangle className="h-3 w-3" />;
  } else if (icon === "error") {
    iconNode = <XCircle className="h-3 w-3" />;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-tight transition-colors ${TONE_CLASSES[tone]} ${className}`}
    >
      {iconNode}
      <span>{label}</span>
    </span>
  );
}
