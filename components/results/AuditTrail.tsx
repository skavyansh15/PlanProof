"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Lightbulb,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type {
  AuditSeverity,
  DevilAdvocateOutput,
} from "@/lib/schemas/audit.schema";
import type { CaughtAndFixedEntry, SystemCorrection } from "@/lib/types";
import { StatusBadge, type BadgeTone } from "@/components/shared/StatusBadge";

const SEVERITY_BADGES: Record<
  AuditSeverity,
  { label: string; tone: BadgeTone }
> = {
  critical: { label: "Critical", tone: "red" },
  high: { label: "High", tone: "red" },
  medium: { label: "Medium", tone: "amber" },
  low: { label: "Low", tone: "neutral" },
};

interface AuditTrailProps {
  devilAdvocate: DevilAdvocateOutput;
  revisionApplied: boolean;
  revisionSummary: string | null;
  auditTrail: CaughtAndFixedEntry[];
  systemCorrections: SystemCorrection[];
}

export function AuditTrail({
  devilAdvocate,
  revisionApplied,
  revisionSummary,
  auditTrail,
  systemCorrections,
}: AuditTrailProps) {
  const [collapsedIds, setCollapsedIds] = useState<Set<string>>(
    () => new Set()
  );

  const toggleFinding = (id: string) => {
    setCollapsedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const resolvedCount = auditTrail.filter((e) => e.resolved).length;
  const unresolvedActionableCount = auditTrail.filter(
    (e) => e.actionable && !e.resolved
  ).length;

  return (
    <div className="space-y-6">
      {/* Audit Overview Header */}
      <div className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-[#F7F8FC]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E7EB] bg-white px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#0B1020] text-white">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#111827]">
                Caught &amp; Fixed Audit Ledger
              </h3>
              <p className="text-[11px] text-[#667085]">
                Independent review by Devil&apos;s Advocate + Workhorse V2
                resolutions
              </p>
            </div>
          </div>

          <StatusBadge
            label={
              devilAdvocate.overallStatus === "pass"
                ? "Passed Audit"
                : devilAdvocate.overallStatus === "warn"
                  ? "Passed With Warnings"
                  : revisionApplied
                    ? "Revised (V2)"
                    : "Revision Required"
            }
            tone={
              devilAdvocate.overallStatus === "pass"
                ? "teal"
                : devilAdvocate.overallStatus === "warn"
                  ? "amber"
                  : revisionApplied
                    ? "indigo"
                    : "red"
            }
            icon={
              devilAdvocate.overallStatus === "pass" ? "completed" : "warning"
            }
          />
        </div>

        <div className="space-y-3 p-4">
          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2">
              <p className="text-[10px] font-semibold tracking-wider text-[#667085] uppercase">
                Tickets Flagged
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-[#111827]">
                {auditTrail.length}
              </p>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-3 py-2">
              <p className="text-[10px] font-semibold tracking-wider text-[#059669] uppercase">
                Fixed in V2
              </p>
              <p className="mt-0.5 font-mono text-base font-bold text-[#059669]">
                {resolvedCount}
              </p>
            </div>
            <div className="rounded-lg border border-[#E5E7EB] bg-white px-3 py-2">
              <p className="text-[10px] font-semibold tracking-wider text-[#667085] uppercase">
                Unresolved
              </p>
              <p
                className={`mt-0.5 font-mono text-base font-bold ${
                  unresolvedActionableCount > 0
                    ? "text-[#DC2626]"
                    : "text-[#111827]"
                }`}
              >
                {unresolvedActionableCount}
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#111827]">
            {devilAdvocate.summary}
          </p>

          {revisionSummary && (
            <div className="rounded-lg border border-indigo-200 bg-indigo-50/50 p-3">
              <p className="text-[10px] font-semibold tracking-wider text-[#6366F1] uppercase">
                Workhorse V2 Revision Summary
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[#111827]">
                {revisionSummary}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* AI-Reported Findings & Resolutions */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="text-xs font-semibold tracking-wider text-[#667085] uppercase">
            AI-Reported Findings &amp; Resolutions ({auditTrail.length})
          </h4>
          {auditTrail.length > 1 && (
            <div className="no-print flex items-center gap-2 text-[11px] font-medium">
              <button
                type="button"
                onClick={() => setCollapsedIds(new Set())}
                className="text-[#6366F1] hover:underline"
              >
                Expand all
              </button>
              <span className="text-slate-300">•</span>
              <button
                type="button"
                onClick={() =>
                  setCollapsedIds(
                    new Set(auditTrail.map((entry) => entry.finding.id))
                  )
                }
                className="text-[#667085] hover:text-[#111827] hover:underline"
              >
                Collapse all
              </button>
            </div>
          )}
        </div>

        {auditTrail.length === 0 ? (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs text-emerald-950">
            <div className="flex items-center gap-2 font-semibold text-[#059669]">
              <CheckCircle2 className="h-4 w-4" />
              <span>Audit passed without requiring revisions</span>
            </div>
            <p className="mt-1 text-[#667085]">
              Devil&apos;s Advocate found no budget, schedule, or operational
              defects requiring a V2 revision.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {auditTrail.map((entry) => {
              const { finding, actionable, resolved, changeMade } = entry;
              const sev = SEVERITY_BADGES[finding.severity];
              const isCollapsed = collapsedIds.has(finding.id);

              return (
                <div
                  key={finding.id}
                  className="print-break-inside-avoid overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-2xs transition hover:border-slate-300 print-shadow-none"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-[#F7F8FC]/60 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-[#0B1020] px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {finding.id}
                      </span>
                      <StatusBadge label={sev.label} tone={sev.tone} />
                      <span className="rounded-md border border-[#E5E7EB] bg-white px-2 py-0.5 text-[11px] font-medium text-[#667085]">
                        {finding.category.replace(/_/g, " ")} • {finding.target}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <StatusBadge
                        label={
                          resolved
                            ? "Fixed in V2"
                            : actionable
                              ? "Unresolved"
                              : "Advisory Note"
                        }
                        tone={
                          resolved ? "teal" : actionable ? "red" : "neutral"
                        }
                        icon={
                          resolved
                            ? "completed"
                            : actionable
                              ? "error"
                              : "warning"
                        }
                      />
                      <button
                        type="button"
                        onClick={() => toggleFinding(finding.id)}
                        aria-expanded={!isCollapsed}
                        aria-label={
                          isCollapsed
                            ? `Expand finding ${finding.id}`
                            : `Collapse finding ${finding.id}`
                        }
                        className="no-print rounded-md p-1 text-[#667085] transition hover:bg-white hover:text-[#111827]"
                      >
                        {isCollapsed ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronUp className="h-4 w-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Summary line always visible even when collapsed */}
                  {isCollapsed ? (
                    <div className="px-4 py-2.5 text-xs font-medium text-[#111827]">
                      {finding.issue}
                    </div>
                  ) : null}

                  <div
                    className={`grid grid-cols-1 gap-3 p-4 text-xs md:grid-cols-3 ${
                      isCollapsed ? "hidden print:grid" : ""
                    }`}
                  >
                    {/* ISSUE DETECTED */}
                    <div className="rounded-lg border border-amber-200/80 bg-amber-50/40 p-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[#D97706] uppercase">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>Issue Detected</span>
                      </div>
                      <p className="mt-1.5 font-semibold text-[#111827]">
                        {finding.issue}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#667085]">
                        <span className="font-semibold text-[#111827]">
                          Evidence:
                        </span>{" "}
                        {finding.evidence}
                      </p>
                    </div>

                    {/* RECOMMENDED FIX */}
                    <div className="rounded-lg border border-[#E5E7EB] bg-[#F7F8FC] p-3">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold tracking-wider text-[#6366F1] uppercase">
                        <Lightbulb className="h-3.5 w-3.5" />
                        <span>Recommended Fix</span>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-[#111827]">
                        {finding.recommendedFix}
                      </p>
                    </div>

                    {/* RESOLUTION APPLIED */}
                    <div
                      className={`rounded-lg border p-3 ${
                        resolved
                          ? "border-emerald-200 bg-emerald-50/40"
                          : actionable
                            ? "border-red-200 bg-red-50/40"
                            : "border-[#E5E7EB] bg-slate-50"
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1.5 text-[10px] font-bold tracking-wider uppercase ${
                          resolved
                            ? "text-[#059669]"
                            : actionable
                              ? "text-[#DC2626]"
                              : "text-[#667085]"
                        }`}
                      >
                        <Wrench className="h-3.5 w-3.5" />
                        <span>Resolution Applied</span>
                      </div>
                      <p className="mt-1.5 leading-relaxed text-[#111827]">
                        {changeMade ??
                          (actionable
                            ? "No matching resolution recorded."
                            : "Logged as an advisory note; no V2 rewrite needed.")}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Deterministic System Checks */}
      <div className="space-y-2.5">
        <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-wider text-[#667085] uppercase">
          <Cpu className="h-3.5 w-3.5 text-[#6366F1]" />
          <span>Deterministic System Checks &amp; Corrections</span>
        </h4>

        <div className="space-y-2">
          {systemCorrections.map((corr) => (
            <div
              key={corr.id}
              className="print-break-inside-avoid rounded-xl border border-[#E5E7EB] bg-[#F7F8FC] p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-[#111827]">
                  System Check: {corr.target.toUpperCase()} (
                  {corr.category.replace(/_/g, " ")})
                </span>
                <StatusBadge label="Deterministic" tone="indigo" />
              </div>
              <p className="mt-1 text-[#667085]">
                <strong className="text-[#111827]">Observed:</strong>{" "}
                {corr.issue}
              </p>
              <p className="mt-1 text-[#667085]">
                <strong className="text-[#111827]">System action:</strong>{" "}
                {corr.correction}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
