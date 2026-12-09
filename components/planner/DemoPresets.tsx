"use client";

import { Calendar, Layers, Users } from "lucide-react";
import { DEMO_PRESETS } from "@/lib/presets";
import type { DemoPreset } from "@/lib/types";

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
        <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          Demo Presets
        </span>
        <span className="text-xs text-slate-500">One-click fill</span>
      </div>

      <div className="grid grid-cols-1 gap-2.5">
        {DEMO_PRESETS.map((preset) => {
          const isSelected = selectedPresetId === preset.id;
          return (
            <button
              key={preset.id}
              type="button"
              disabled={disabled}
              onClick={() => onSelectPreset(preset)}
              className={`group rounded-lg border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${
                isSelected
                  ? "border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500"
                  : "border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-white"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Layers
                    className={`h-4 w-4 ${
                      isSelected
                        ? "text-indigo-600"
                        : "text-slate-400 group-hover:text-indigo-600"
                    }`}
                  />
                  <span className="text-sm font-semibold text-slate-900">
                    {preset.label}
                  </span>
                </div>
                <span className="rounded-md bg-white px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                  {preset.currency} {preset.budgetAmount.toLocaleString()}
                </span>
              </div>
              <p className="mt-1 text-xs text-slate-600">
                {preset.description}
              </p>
              <div className="mt-2 flex items-center gap-3 text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  {preset.guestCount} guests
                </span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3 w-3" />+{preset.daysFromToday} days
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
