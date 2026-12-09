"use client";

import {
  Calendar,
  CheckCircle2,
  Cpu,
  Gift,
  Layers,
  Sparkles,
  Users,
} from "lucide-react";
import { DEMO_PRESETS } from "@/lib/presets";
import type { DemoPreset } from "@/lib/types";

const PRESET_ICONS: Record<string, typeof Cpu> = {
  "college-tech-fest": Cpu,
  "weekend-workshop": Sparkles,
  "birthday-party": Gift,
};

interface DemoPresetsProps {
  selectedPresetId: string | null;
  disabled: boolean;
  onSelectPreset: (preset: DemoPreset) => void;
}

export function DemoPresets({
  selectedPresetId,
  disabled,
  onSelectPreset,
}: DemoPresetsProps) {
  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold tracking-wider text-[#667085] uppercase">
          Quick-Start Scenarios
        </span>
        <span className="text-[11px] font-medium text-[#667085]">
          One-click fill
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2">
        {DEMO_PRESETS.map((preset) => {
          const isSelected = selectedPresetId === preset.id;
          const Icon = PRESET_ICONS[preset.id] ?? Layers;
          return (
            <button
              key={preset.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPreset(preset)}
              className={`group relative rounded-xl border p-3 text-left transition-all duration-150 disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? "border-[#6366F1] bg-indigo-50/60 ring-1 ring-[#6366F1] shadow-xs"
                  : "border-[#E5E7EB] bg-[#F7F8FC]/80 hover:border-indigo-300 hover:bg-white hover:shadow-2xs"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isSelected
                        ? "bg-[#6366F1] text-white"
                        : "bg-white text-[#667085] ring-1 ring-[#E5E7EB] group-hover:text-[#6366F1]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs font-semibold text-[#111827] sm:text-[13px]">
                    {preset.label}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-md bg-white px-2 py-0.5 font-mono text-[11px] font-semibold text-[#111827] ring-1 ring-[#E5E7EB]">
                    {preset.currency} {preset.budgetAmount.toLocaleString()}
                  </span>
                  {isSelected && (
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#6366F1]" />
                  )}
                </div>
              </div>
              <p className="mt-1.5 pl-9.5 text-[11px] leading-snug text-[#667085]">
                {preset.description}
              </p>
              <div className="mt-2 flex items-center gap-3.5 pl-9.5 text-[11px] font-medium text-[#667085]">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3 text-slate-400" />
                  {preset.guestCount} guests
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3 text-slate-400" />
                  +{preset.daysFromToday} days
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
