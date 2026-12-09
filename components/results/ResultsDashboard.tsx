"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  FileText,
  Printer,
  ShieldAlert,
  Users,
  XCircle,
} from "lucide-react";
import { generatePlanMarkdown } from "@/lib/markdown";
import type { FinalPlanPayload } from "@/lib/types";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { AuditTrail } from "./AuditTrail";
import { BudgetTab } from "./BudgetTab";
import { ChecklistTab } from "./ChecklistTab";
import { ScheduleTab } from "./ScheduleTab";

type ResultTabId = "schedule" | "budget" | "checklist" | "audit";

interface ResultsDashboardProps {
  payload: FinalPlanPayload;
  checkedTaskIds: Set<string>;
  onToggleTask: (taskId: string) => void;
}

export function ResultsDashboard({
  payload,
  checkedTaskIds,
  onToggleTask,
}: ResultsDashboardProps) {
  const [activeTab, setActiveTab] = useState<ResultTabId>("schedule");
  const [copied, setCopied] = useState(false);

  const {
    input,
    mastermind,
    finalPlan,
    finalBudget,
    finalScheduleValidation,
    devilAdvocate,
    revisionApplied,
    revisionSummary,
    auditTrail,
    systemCorrections,
    verificationStatus,
    verificationNotes,
  } = payload;

  const handleCopyMarkdown = async () => {
    const md = generatePlanMarkdown(payload, checkedTaskIds);
    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback textarea copy if clipboard API is restricted.
      const el = document.createElement("textarea");
      el.value = md;
      el.setAttribute("readonly", "");
      el.style.position = "absolute";
      el.style.left = "-9999px";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const bannerConfig =
    verificationStatus === "verified"
      ? {
          container: "border-teal-200 bg-teal-50/70 text-teal-950",
          Icon: CheckCircle2,
          iconColor: "text-teal-700",
          title: "Verified Event Plan Ready",
          badgeLabel: "Verified",
          badgeTone: "teal" as const,
        }
      : verificationStatus === "verified_with_warnings"
        ? {
            container: "border-amber-200 bg-amber-50/70 text-amber-950",
            Icon: AlertTriangle,
            iconColor: "text-amber-600",
            title: "Plan Ready With Advisory Warnings",
            badgeLabel: "Warnings",
            badgeTone: "amber" as const,
          }
        : {
            container: "border-red-200 bg-red-50 text-red-950",
            Icon: XCircle,
            iconColor: "text-red-600",
            title: "Unresolved Issues Detected",
            badgeLabel: "Needs Review",
            badgeTone: "red" as const,
          };

  const BannerIcon = bannerConfig.Icon;

  const tabs: Array<{ id: ResultTabId; label: string; count?: number }> = [
    {
      id: "schedule",
      label: "Schedule",
      count: finalPlan.schedule.length,
    },
    {
      id: "budget",
      label: "Budget",
      count: finalBudget.allocations.length,
    },
    {
      id: "checklist",
      label: "Checklist",
      count: finalPlan.checklist.length,
    },
    {
      id: "audit",
      label: "Caught & Fixed",
      count: auditTrail.length,
    },
  ];

  return (
    <section className="space-y-5">
      {/* Verification Banner */}
      <div
        className={`rounded-xl border p-4 shadow-xs print-shadow-none ${bannerConfig.container}`}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-3">
            <BannerIcon
              className={`mt-0.5 h-5 w-5 shrink-0 ${bannerConfig.iconColor}`}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold">{bannerConfig.title}</h2>
                <StatusBadge
                  label={bannerConfig.badgeLabel}
                  tone={bannerConfig.badgeTone}
                />
                <span className="rounded bg-white/80 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-700 ring-1 ring-slate-200">
                  {payload.llmCallsCount} / 4 AI calls • {payload.modelUsed}
                </span>
              </div>
              {verificationNotes.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 text-xs opacity-90">
                  {verificationNotes.map((note, idx) => (
                    <li key={idx}>{note}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="no-print flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-teal-700" />
                  <span className="text-teal-800">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy Markdown</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B1220] px-3 py-1.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-slate-800"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Plan Overview Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs print-shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              {finalPlan.headline}
            </h2>
            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              {finalPlan.summary}
            </p>
          </div>
          <StatusBadge
            label={`Feasibility: ${mastermind.feasibility.replace("_", " ")}`}
            tone={
              mastermind.feasibility === "feasible"
                ? "teal"
                : mastermind.feasibility === "tight"
                  ? "amber"
                  : "red"
            }
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-4">
          <div className="flex items-center gap-2 text-xs text-slate-600">
            <FileText className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-[11px] text-slate-400">Event Type</p>
              <p className="font-semibold text-slate-900">{input.eventType}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Calendar className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-[11px] text-slate-400">Date</p>
              <p className="font-semibold text-slate-900">{input.eventDate}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Coins className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-[11px] text-slate-400">Budget</p>
              <p className="font-semibold text-slate-900">
                {finalBudget.formattedTotalBudget}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-600">
            <Users className="h-4 w-4 text-slate-400" />
            <div>
              <p className="text-[11px] text-slate-400">Guests</p>
              <p className="font-semibold text-slate-900">
                {input.guestCount}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Interactive Tabbed Dashboard (Screen Only) */}
      <div className="no-print overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div
          role="tablist"
          aria-label="Event Plan Sections"
          className="flex overflow-x-auto border-b border-slate-200 bg-slate-50/70 px-3 pt-2"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-semibold transition ${
                  isActive
                    ? "border-[#4F46E5] text-[#4F46E5]"
                    : "border-transparent text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.id === "audit" && (
                  <ShieldAlert className="h-3.5 w-3.5" />
                )}
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                      isActive
                        ? "bg-indigo-50 text-indigo-700"
                        : "bg-slate-200/80 text-slate-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="p-5">
          {activeTab === "schedule" && (
            <ScheduleTab
              schedule={finalPlan.schedule}
              assumptions={finalPlan.assumptions}
              validation={finalScheduleValidation}
              eventDate={input.eventDate}
            />
          )}

          {activeTab === "budget" && (
            <BudgetTab budget={finalBudget} guestCount={input.guestCount} />
          )}

          {activeTab === "checklist" && (
            <ChecklistTab
              checklist={finalPlan.checklist}
              checkedTaskIds={checkedTaskIds}
              onToggleTask={onToggleTask}
            />
          )}

          {activeTab === "audit" && (
            <AuditTrail
              devilAdvocate={devilAdvocate}
              revisionApplied={revisionApplied}
              revisionSummary={revisionSummary}
              auditTrail={auditTrail}
              systemCorrections={systemCorrections}
            />
          )}
        </div>
      </div>

      {/* Print-Only Full Document View */}
      <div className="hidden print:block space-y-8">
        <div className="border-t border-slate-200 pt-4">
          <ScheduleTab
            schedule={finalPlan.schedule}
            assumptions={finalPlan.assumptions}
            validation={finalScheduleValidation}
            eventDate={input.eventDate}
          />
        </div>
        <div className="border-t border-slate-200 pt-4">
          <BudgetTab budget={finalBudget} guestCount={input.guestCount} />
        </div>
        <div className="border-t border-slate-200 pt-4">
          <ChecklistTab
            checklist={finalPlan.checklist}
            checkedTaskIds={checkedTaskIds}
            onToggleTask={onToggleTask}
            readOnly
          />
        </div>
        <div className="border-t border-slate-200 pt-4">
          <AuditTrail
            devilAdvocate={devilAdvocate}
            revisionApplied={revisionApplied}
            revisionSummary={revisionSummary}
            auditTrail={auditTrail}
            systemCorrections={systemCorrections}
          />
        </div>
      </div>
    </section>
  );
}
