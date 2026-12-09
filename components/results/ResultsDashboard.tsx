"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  CheckSquare,
  Coins,
  Copy,
  FileText,
  PieChart,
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
          stripe: "bg-[#059669]",
          container: "border-emerald-200 bg-white text-[#111827]",
          iconWrap: "bg-emerald-50 text-[#059669]",
          Icon: CheckCircle2,
          title: "Verified Event Plan Ready",
          badgeLabel: "Verified",
          badgeTone: "teal" as const,
        }
      : verificationStatus === "verified_with_warnings"
        ? {
            stripe: "bg-[#D97706]",
            container: "border-amber-200 bg-white text-[#111827]",
            iconWrap: "bg-amber-50 text-[#D97706]",
            Icon: AlertTriangle,
            title: "Plan Ready With Advisory Warnings",
            badgeLabel: "Warnings",
            badgeTone: "amber" as const,
          }
        : {
            stripe: "bg-[#DC2626]",
            container: "border-red-200 bg-white text-[#111827]",
            iconWrap: "bg-red-50 text-[#DC2626]",
            Icon: XCircle,
            title: "Unresolved Issues Detected",
            badgeLabel: "Needs Review",
            badgeTone: "red" as const,
          };

  const BannerIcon = bannerConfig.Icon;

  const tabs: Array<{
    id: ResultTabId;
    label: string;
    Icon: typeof CalendarDays;
    count?: number;
  }> = [
    {
      id: "schedule",
      label: "Schedule",
      Icon: CalendarDays,
      count: finalPlan.schedule.length,
    },
    {
      id: "budget",
      label: "Budget",
      Icon: PieChart,
      count: finalBudget.allocations.length,
    },
    {
      id: "checklist",
      label: "Checklist",
      Icon: CheckSquare,
      count: finalPlan.checklist.length,
    },
    {
      id: "audit",
      label: "Caught & Fixed",
      Icon: ShieldAlert,
      count: auditTrail.length,
    },
  ];

  return (
    <section className="pp-enter space-y-5">
      {/* Verification Status & Export Header */}
      <div
        className={`overflow-hidden rounded-2xl border shadow-sm print-shadow-none ${bannerConfig.container}`}
      >
        <div className={`h-1 w-full ${bannerConfig.stripe}`} />
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:p-5">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${bannerConfig.iconWrap}`}
            >
              <BannerIcon className="h-5 w-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-[#111827]">
                  {bannerConfig.title}
                </h2>
                <StatusBadge
                  label={bannerConfig.badgeLabel}
                  tone={bannerConfig.badgeTone}
                />
                <span className="rounded-md border border-[#E5E7EB] bg-[#F7F8FC] px-2 py-0.5 font-mono text-[11px] font-medium text-[#667085]">
                  {payload.llmCallsCount} / 4 AI calls • {payload.modelUsed}
                </span>
              </div>
              {verificationNotes.length > 0 && (
                <ul className="mt-1.5 space-y-0.5 text-xs text-[#667085]">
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
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E7EB] bg-white px-3.5 py-2 text-xs font-semibold text-[#111827] shadow-2xs transition hover:border-slate-300 hover:bg-[#F7F8FC]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#059669]" />
                  <span className="text-[#059669]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-[#667085]" />
                  <span>Copy Markdown</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1020] px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition hover:bg-[#111827]"
            >
              <Printer className="h-3.5 w-3.5 text-indigo-300" />
              <span>Print / Save PDF</span>
            </button>
          </div>
        </div>
      </div>

      {/* Results Summary Header Card */}
      <div className="rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-sm print-shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <h2 className="text-lg font-bold tracking-tight text-[#111827] sm:text-xl">
              {finalPlan.headline}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#667085]">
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

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#E5E7EB] pt-4 sm:grid-cols-4">
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC]/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#667085]">
              <FileText className="h-3.5 w-3.5 text-[#6366F1]" />
              <span>Event Type</span>
            </div>
            <p className="mt-1 truncate text-xs font-semibold text-[#111827] sm:text-sm">
              {input.eventType}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC]/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#667085]">
              <Calendar className="h-3.5 w-3.5 text-[#8B5CF6]" />
              <span>Event Date</span>
            </div>
            <p className="mt-1 font-mono text-xs font-semibold text-[#111827] sm:text-sm">
              {input.eventDate}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC]/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#667085]">
              <Coins className="h-3.5 w-3.5 text-[#059669]" />
              <span>Total Budget</span>
            </div>
            <p className="mt-1 font-mono text-xs font-semibold text-[#111827] sm:text-sm">
              {finalBudget.formattedTotalBudget}
            </p>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC]/70 px-3 py-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#667085]">
              <Users className="h-3.5 w-3.5 text-[#6366F1]" />
              <span>Guests</span>
            </div>
            <p className="mt-1 font-mono text-xs font-semibold text-[#111827] sm:text-sm">
              {input.guestCount}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Tabbed Workspace (Screen Only) */}
      <div className="no-print overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
        <div
          role="tablist"
          aria-label="Event Plan Sections"
          className="flex gap-1 overflow-x-auto border-b border-[#E5E7EB] bg-[#F7F8FC] px-3 py-2"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            const TabIcon = tab.Icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all duration-150 ${
                  isActive
                    ? "bg-white text-[#6366F1] shadow-2xs ring-1 ring-[#E5E7EB]"
                    : "text-[#667085] hover:bg-white/60 hover:text-[#111827]"
                }`}
              >
                <TabIcon
                  className={`h-3.5 w-3.5 ${
                    isActive ? "text-[#6366F1]" : "text-slate-400"
                  }`}
                />
                <span>{tab.label}</span>
                {tab.count !== undefined && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      isActive
                        ? "bg-indigo-50 text-[#6366F1]"
                        : "bg-slate-200/70 text-[#667085]"
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div key={activeTab} className="pp-enter p-5">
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
