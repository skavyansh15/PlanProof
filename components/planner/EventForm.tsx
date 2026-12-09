"use client";

import { Calendar, Coins, SlidersHorizontal, Sparkles, Users } from "lucide-react";
import { useState } from "react";
import { POPULAR_CURRENCIES, getPresetEventInput } from "@/lib/presets";
import {
  EventInputSchema,
  getTodayDateString,
  type EventInput,
} from "@/lib/schemas/event.schema";
import type { DemoPreset } from "@/lib/types";
import { DemoPresets } from "./DemoPresets";
import { GenerateButton } from "./GenerateButton";

interface EventFormProps {
  initialInput?: EventInput | null;
  isGenerating: boolean;
  onSubmit: (input: EventInput) => void;
  onCancel?: () => void;
}

type FieldErrors = Partial<Record<keyof EventInput, string>>;

export function EventForm({
  initialInput,
  isGenerating,
  onSubmit,
  onCancel,
}: EventFormProps) {
  const [eventType, setEventType] = useState(
    initialInput?.eventType ?? ""
  );
  const [eventDate, setEventDate] = useState(
    initialInput?.eventDate ?? ""
  );
  const [budgetAmount, setBudgetAmount] = useState(
    initialInput?.budgetAmount !== undefined
      ? String(initialInput.budgetAmount)
      : ""
  );
  const [currency, setCurrency] = useState(initialInput?.currency ?? "USD");
  const [customCurrencyMode, setCustomCurrencyMode] = useState(() => {
    if (!initialInput?.currency) return false;
    return !POPULAR_CURRENCIES.some((c) => c.code === initialInput.currency);
  });
  const [guestCount, setGuestCount] = useState(
    initialInput?.guestCount !== undefined
      ? String(initialInput.guestCount)
      : ""
  );
  const [selectedPresetId, setSelectedPresetId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  const handleSelectPreset = (preset: DemoPreset) => {
    const presetInput = getPresetEventInput(preset);
    setEventType(presetInput.eventType);
    setEventDate(presetInput.eventDate);
    setBudgetAmount(String(presetInput.budgetAmount));
    setCurrency(presetInput.currency);
    setCustomCurrencyMode(false);
    setGuestCount(String(presetInput.guestCount));
    setSelectedPresetId(preset.id);
    setFieldErrors({});
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGenerating) return;

    const parsedBudget = Number(budgetAmount);
    const parsedGuests = Number(guestCount);

    const candidate = {
      eventType,
      eventDate,
      budgetAmount:
        budgetAmount.trim() === "" || Number.isNaN(parsedBudget)
          ? -1
          : parsedBudget,
      currency: currency.trim().toUpperCase(),
      guestCount:
        guestCount.trim() === "" || Number.isNaN(parsedGuests)
          ? 0
          : parsedGuests,
    };

    const result = EventInputSchema.safeParse(candidate);
    if (!result.success) {
      const nextErrors: FieldErrors = {};
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof EventInput | undefined;
        if (key && !nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    onSubmit(result.data);
  };

  const minDate = getTodayDateString();

  return (
    <section className="no-print overflow-hidden rounded-2xl border border-[#E5E7EB] bg-white shadow-sm">
      <div className="border-b border-[#E5E7EB] bg-gradient-to-r from-slate-50 to-indigo-50/40 px-5 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0B1020] text-white">
            <SlidersHorizontal className="h-4 w-4 text-indigo-300" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-[#111827]">
              Event Configuration
            </h2>
            <p className="text-[11px] text-[#667085]">
              4 inputs power the three-agent pipeline
            </p>
          </div>
        </div>
      </div>

      <div className="p-5">
        <DemoPresets
          selectedPresetId={selectedPresetId}
          disabled={isGenerating}
          onSelectPreset={handleSelectPreset}
        />

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[#E5E7EB]" />
          <span className="text-[10px] font-semibold tracking-wider text-[#667085] uppercase">
            Parameters
          </span>
          <div className="h-px flex-1 bg-[#E5E7EB]" />
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC]/60 p-3.5 transition focus-within:border-[#6366F1] focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/15">
            <label
              htmlFor="eventType"
              className="mb-1 flex items-center justify-between text-xs font-semibold text-[#111827]"
            >
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#6366F1]" />
                <span>Event Type</span>
              </span>
              <span className="text-[10px] font-medium text-[#667085]">
                3–80 chars
              </span>
            </label>
            <input
              id="eventType"
              name="eventType"
              type="text"
              value={eventType}
              disabled={isGenerating}
              onChange={(e) => {
                setEventType(e.target.value);
                setSelectedPresetId(null);
              }}
              placeholder="e.g., College Tech Fest, Product Launch"
              maxLength={80}
              className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-slate-400 focus:border-[#6366F1] focus:outline-none disabled:bg-slate-50"
            />
            <p className="mt-1 text-[11px] text-[#667085]">
              Guides Mastermind&apos;s risk focus and agenda structure.
            </p>
            {fieldErrors.eventType && (
              <p className="mt-1 text-xs font-medium text-[#DC2626]">
                {fieldErrors.eventType}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC]/60 p-3.5 transition focus-within:border-[#6366F1] focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/15">
              <label
                htmlFor="eventDate"
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#111827]"
              >
                <Calendar className="h-3.5 w-3.5 text-[#6366F1]" />
                <span>Event Date</span>
              </label>
              <input
                id="eventDate"
                name="eventDate"
                type="date"
                min={minDate}
                value={eventDate}
                disabled={isGenerating}
                onChange={(e) => {
                  setEventDate(e.target.value);
                  setSelectedPresetId(null);
                }}
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2 text-sm text-[#111827] focus:border-[#6366F1] focus:outline-none disabled:bg-slate-50"
              />
              <p className="mt-1 text-[11px] text-[#667085]">
                Today or future date.
              </p>
              {fieldErrors.eventDate && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">
                  {fieldErrors.eventDate}
                </p>
              )}
            </div>

            <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC]/60 p-3.5 transition focus-within:border-[#6366F1] focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/15">
              <label
                htmlFor="guestCount"
                className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-[#111827]"
              >
                <Users className="h-3.5 w-3.5 text-[#8B5CF6]" />
                <span>Guests</span>
              </label>
              <input
                id="guestCount"
                name="guestCount"
                type="number"
                min={1}
                max={5000}
                step={1}
                value={guestCount}
                disabled={isGenerating}
                onChange={(e) => {
                  setGuestCount(e.target.value);
                  setSelectedPresetId(null);
                }}
                placeholder="e.g., 120"
                className="mt-1 w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-slate-400 focus:border-[#6366F1] focus:outline-none disabled:bg-slate-50"
              />
              <p className="mt-1 text-[11px] text-[#667085]">
                1–5,000 attendees.
              </p>
              {fieldErrors.guestCount && (
                <p className="mt-1 text-xs font-medium text-[#DC2626]">
                  {fieldErrors.guestCount}
                </p>
              )}
            </div>
          </div>

          <div className="rounded-xl border border-[#E5E7EB] bg-[#F7F8FC]/60 p-3.5 transition focus-within:border-[#6366F1] focus-within:bg-white focus-within:ring-2 focus-within:ring-indigo-500/15">
            <div className="mb-1 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
                <Coins className="h-3.5 w-3.5 text-[#059669]" />
                <span>Total Budget &amp; Currency</span>
              </span>
              <span className="text-[10px] font-medium text-[#667085]">
                Exact integer split
              </span>
            </div>

            <div className="mt-1.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label htmlFor="budgetAmount" className="sr-only">
                  Total Budget
                </label>
                <input
                  id="budgetAmount"
                  name="budgetAmount"
                  type="number"
                  min={1}
                  max={1000000000}
                  step="any"
                  value={budgetAmount}
                  disabled={isGenerating}
                  onChange={(e) => {
                    setBudgetAmount(e.target.value);
                    setSelectedPresetId(null);
                  }}
                  placeholder="e.g., 5000"
                  className="w-full rounded-lg border border-[#E5E7EB] bg-white px-3 py-2 text-sm text-[#111827] placeholder:text-slate-400 focus:border-[#6366F1] focus:outline-none disabled:bg-slate-50"
                />
                {fieldErrors.budgetAmount && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {fieldErrors.budgetAmount}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="currency" className="sr-only">
                  Currency
                </label>
                {!customCurrencyMode ? (
                  <select
                    id="currency"
                    name="currency"
                    value={
                      POPULAR_CURRENCIES.some((c) => c.code === currency)
                        ? currency
                        : "CUSTOM"
                    }
                    disabled={isGenerating}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "CUSTOM") {
                        setCustomCurrencyMode(true);
                        setCurrency("");
                      } else {
                        setCurrency(val);
                      }
                      setSelectedPresetId(null);
                    }}
                    className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2 text-sm text-[#111827] focus:border-[#6366F1] focus:outline-none disabled:bg-slate-50"
                  >
                    {POPULAR_CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.label}
                      </option>
                    ))}
                    <option value="CUSTOM">Other ISO Currency Code...</option>
                  </select>
                ) : (
                  <div className="flex gap-1.5">
                    <input
                      id="currency"
                      name="currency"
                      type="text"
                      value={currency}
                      disabled={isGenerating}
                      maxLength={3}
                      onChange={(e) => {
                        setCurrency(e.target.value.toUpperCase());
                        setSelectedPresetId(null);
                      }}
                      placeholder="ISO e.g. CHF"
                      className="w-full rounded-lg border border-[#E5E7EB] bg-white px-2.5 py-2 text-sm uppercase text-[#111827] focus:border-[#6366F1] focus:outline-none disabled:bg-slate-50"
                    />
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => {
                        setCustomCurrencyMode(false);
                        setCurrency("USD");
                      }}
                      className="shrink-0 rounded-lg border border-[#E5E7EB] bg-white px-2.5 text-xs font-medium text-[#667085] hover:bg-slate-50 hover:text-[#111827]"
                    >
                      List
                    </button>
                  </div>
                )}
                {fieldErrors.currency && (
                  <p className="mt-1 text-xs font-medium text-[#DC2626]">
                    {fieldErrors.currency}
                  </p>
                )}
              </div>
            </div>
            <p className="mt-1.5 text-[11px] text-[#667085]">
              Reconciled across categories with zero leftover minor units.
            </p>
          </div>

          <GenerateButton isGenerating={isGenerating} onCancel={onCancel} />
        </form>
      </div>
    </section>
  );
}
