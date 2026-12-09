"use client";

import { useState } from "react";
import { Calendar, Coins, Sparkles, Users } from "lucide-react";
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
    <section className="no-print rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="mb-4">
        <h2 className="text-base font-semibold text-slate-900">
          Event Brief
        </h2>
        <p className="mt-0.5 text-xs text-slate-600">
          Provide four parameters or pick a preset. Three AI agents will plan,
          audit, and verify your event.
        </p>
      </div>

      <DemoPresets
        selectedPresetId={selectedPresetId}
        disabled={isGenerating}
        onSelectPreset={handleSelectPreset}
      />

      <div className="my-5 border-t border-slate-200" />

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="eventType"
            className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700"
          >
            <Sparkles className="h-3.5 w-3.5 text-slate-400" />
            <span>Event Type</span>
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
            placeholder="e.g., College Tech Fest, Product Launch, Birthday Party"
            maxLength={80}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:bg-slate-50"
          />
          {fieldErrors.eventType && (
            <p className="mt-1 text-xs text-red-600">{fieldErrors.eventType}</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="eventDate"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700"
            >
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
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
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:bg-slate-50"
            />
            {fieldErrors.eventDate && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.eventDate}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="guestCount"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700"
            >
              <Users className="h-3.5 w-3.5 text-slate-400" />
              <span>Number of Guests</span>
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
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:bg-slate-50"
            />
            {fieldErrors.guestCount && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.guestCount}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="budgetAmount"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-slate-700"
            >
              <Coins className="h-3.5 w-3.5 text-slate-400" />
              <span>Total Budget</span>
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
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:bg-slate-50"
            />
            {fieldErrors.budgetAmount && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.budgetAmount}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="currency"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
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
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:bg-slate-50"
              >
                {POPULAR_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
                <option value="CUSTOM">Other ISO Currency Code...</option>
              </select>
            ) : (
              <div className="flex gap-2">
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
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm uppercase text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none disabled:bg-slate-50"
                />
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => {
                    setCustomCurrencyMode(false);
                    setCurrency("USD");
                  }}
                  className="shrink-0 rounded-lg border border-slate-300 px-2.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  List
                </button>
              </div>
            )}
            {fieldErrors.currency && (
              <p className="mt-1 text-xs text-red-600">
                {fieldErrors.currency}
              </p>
            )}
          </div>
        </div>

        <GenerateButton isGenerating={isGenerating} onCancel={onCancel} />
      </form>
    </section>
  );
}
