"use client";

import { CheckCircle2, Cpu, ShieldAlert, Wrench } from "lucide-react";
import type { AuditSeverity, DevilAdvocateOutput } from "@/lib/schemas/audit.schema";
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
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-indigo-600" />
            <h3 className="text-sm font-semibold text-slate-900">
              Devil&apos;s Advocate Audit Summary
            </h3>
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
              devilAdvocate.overallStatus === "pass"
                ? "completed"
                : "warning"
            }
          />
        </div>
        <p className="mt-2 text-xs leading-relaxed text-slate-700">
          {devilAdvocate.summary}
        </p>
        {revisionSummary && (
          <div className="mt-3 rounded-lg border border-indigo-200 bg-white p-3">
            <p className="text-[11px] font-semibold tracking-wide text-indigo-700 uppercase">
              Workhorse V2 Revision Summary
            </p>
            <p className="mt-1 text-xs text-slate-700">{revisionSummary}</p>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            AI-Reported Findings &amp; Resolutions ({auditTrail.length})
          </h4>
        </div>

        {auditTrail.length === 0 ? (
          <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4 text-xs text-teal-900">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-4 w-4 text-teal-700" />
              <span>
                Audit passed without requiring revisions
              </span>
            </div>
            <p className="mt-1 text-teal-800">
              Devil&apos;s Advocate found no budget, schedule, or operational
              defects requiring a V2 revision.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {auditTrail.map((entry) => {
              const { finding, actionable, resolved, changeMade } = entry;
              const sev = SEVERITY_BADGES[finding.severity];

              return (
                <div
                  key={finding.id}
                  className="print-break-inside-avoid rounded-xl border border-slate-200 bg-white p-4 shadow-2xs print-shadow-none"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-900 px-2 py-0.5 font-mono text-[11px] font-semibold text-white">
                        {finding.id}
                      </span>
                      <StatusBadge label={sev.label} tone={sev.tone} />
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {finding.category.replace(/_/g, " ")} • {finding.target}
                      </span>
                    </div>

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
                  </div>

                  <div className="mt-3 grid grid-cols-1 gap-3 text-xs md:grid-cols-2">
                    <div className="space-y-2">
                      <div>
                        <p className="font-semibold text-slate-800">
                          What went wrong
                        </p>
                        <p className="mt-0.5 text-slate-600">{finding.issue}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">Evidence</p>
                        <p className="mt-0.5 text-slate-600">
                          {finding.evidence}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <p className="font-semibold text-slate-800">
                          Recommended correction
                        </p>
                        <p className="mt-0.5 text-slate-600">
                          {finding.recommendedFix}
                        </p>
                      </div>
                      <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                        <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                          <Wrench className="h-3.5 w-3.5 text-indigo-600" />
                          <span>What Workhorse changed</span>
                        </p>
                        <p className="mt-1 text-slate-700">
                          {changeMade ??
                            (actionable
                              ? "No matching resolution recorded."
                              : "Logged as an advisory note; no V2 rewrite needed.")}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-500 uppercase">
          <Cpu className="h-3.5 w-3.5 text-slate-500" />
          <span>Deterministic System Checks &amp; Corrections</span>
        </h4>

        <div className="space-y-2">
          {systemCorrections.map((corr) => (
            <div
              key={corr.id}
              className="print-break-inside-avoid rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">
                  System Check: {corr.target.toUpperCase()} ({corr.category.replace(/_/g, " ")})
                </span>
                <StatusBadge label="Deterministic" tone="indigo" />
              </div>
              <p className="mt-1 text-slate-600">
                <strong className="text-slate-800">Observed:</strong>{" "}
                {corr.issue}
              </p>
              <p className="mt-1 text-slate-700">
                <strong className="text-slate-800">System action:</strong>{" "}
                {corr.correction}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
