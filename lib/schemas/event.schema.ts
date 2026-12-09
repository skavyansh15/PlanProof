import { z } from "zod";

export const PhaseSchema = z.enum(["before", "event_day", "after"]);
export const PrioritySchema = z.enum(["low", "medium", "high"]);
export const OwnerSchema = z.enum([
  "organizer",
  "volunteer_team",
  "vendor",
  "venue",
]);
export const RiskCategorySchema = z.enum([
  "budget_math",
  "budget_feasibility",
  "timeline_overlap",
  "missing_buffer",
  "guest_ratio",
  "missing_logistics",
  "assumption",
]);

export type Phase = z.infer<typeof PhaseSchema>;
export type Priority = z.infer<typeof PrioritySchema>;
export type Owner = z.infer<typeof OwnerSchema>;
export type RiskCategory = z.infer<typeof RiskCategorySchema>;

export function getTodayDateString(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = value.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return false;
  }

  const utcDate = new Date(Date.UTC(year, month - 1, day));
  return (
    utcDate.getUTCFullYear() === year &&
    utcDate.getUTCMonth() === month - 1 &&
    utcDate.getUTCDate() === day
  );
}

export function isSupportedIsoCurrency(code: string): boolean {
  if (!/^[A-Z]{3}$/.test(code)) {
    return false;
  }

  try {
    // Validate with Intl.NumberFormat as required, and also verify against
    // Intl.supportedValuesOf('currency') when the runtime provides it so
    // non-existent 3-letter codes like "ZZZ" are rejected cleanly.
    const formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
    });
    const resolved = formatter.resolvedOptions().currency;
    if (resolved !== code) {
      return false;
    }

    if (typeof Intl.supportedValuesOf === "function") {
      const supported = Intl.supportedValuesOf("currency");
      return supported.includes(code);
    }

    return true;
  } catch {
    return false;
  }
}

export function getCurrencyFractionDigits(currency: string): number {
  const formatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  });
  return formatter.resolvedOptions().maximumFractionDigits ?? 2;
}

export function normalizeBudgetToMinorUnits(
  budgetAmount: number,
  currency: string
): { minorUnits: number; fractionDigits: number } {
  const fractionDigits = getCurrencyFractionDigits(currency);
  const multiplier = Math.pow(10, fractionDigits);
  const minorUnits = Math.round(budgetAmount * multiplier);
  return { minorUnits, fractionDigits };
}

export function formatMinorUnits(minorUnits: number, currency: string): string {
  const fractionDigits = getCurrencyFractionDigits(currency);
  const multiplier = Math.pow(10, fractionDigits);
  const majorValue = minorUnits / multiplier;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(majorValue);
}

export const EventInputSchema = z.strictObject({
  eventType: z
    .string()
    .trim()
    .min(3, "Event type must be at least 3 characters.")
    .max(80, "Event type cannot exceed 80 characters."),
  eventDate: z
    .string()
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Event date must use YYYY-MM-DD format.")
    .refine(isValidCalendarDate, "Event date must be a valid calendar date.")
    .refine(
      (date) => date >= getTodayDateString(),
      "Event date cannot be in the past."
    ),
  budgetAmount: z
    .number({ error: "Budget must be a valid number." })
    .finite("Budget must be a finite number.")
    .positive("Budget must be greater than zero.")
    .max(1_000_000_000, "Budget cannot exceed 1,000,000,000."),
  currency: z
    .string()
    .trim()
    .regex(/^[A-Z]{3}$/, "Currency must be a 3-letter uppercase ISO code.")
    .refine(
      isSupportedIsoCurrency,
      "Currency must be a valid ISO 4217 currency code supported by Intl.NumberFormat."
    ),
  guestCount: z
    .number({ error: "Guest count must be a valid number." })
    .int("Guest count must be a whole number.")
    .min(1, "Guest count must be at least 1.")
    .max(5000, "Guest count cannot exceed 5,000."),
});

export type EventInput = z.infer<typeof EventInputSchema>;
