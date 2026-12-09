import { getTodayDateString } from "./schemas/event.schema";
import type { EventInput } from "./schemas/event.schema";
import type { DemoPreset } from "./types";

export const POPULAR_CURRENCIES: Array<{ code: string; label: string }> = [
  { code: "USD", label: "USD — US Dollar" },
  { code: "EUR", label: "EUR — Euro" },
  { code: "GBP", label: "GBP — British Pound" },
  { code: "INR", label: "INR — Indian Rupee" },
  { code: "CAD", label: "CAD — Canadian Dollar" },
  { code: "AUD", label: "AUD — Australian Dollar" },
  { code: "SGD", label: "SGD — Singapore Dollar" },
  { code: "JPY", label: "JPY — Japanese Yen" },
  { code: "AED", label: "AED — UAE Dirham" },
];

export const DEMO_PRESETS: DemoPreset[] = [
  {
    id: "college-tech-fest",
    label: "College Tech Fest",
    description: "Full-day campus hackathon & tech showcase with 250 attendees",
    eventType: "College Tech Fest",
    daysFromToday: 21,
    budgetAmount: 5000,
    currency: "USD",
    guestCount: 250,
  },
  {
    id: "weekend-workshop",
    label: "Weekend Workshop",
    description: "Hands-on AI & product prototyping workshop for 40 builders",
    eventType: "Weekend Workshop",
    daysFromToday: 14,
    budgetAmount: 1200,
    currency: "USD",
    guestCount: 40,
  },
  {
    id: "birthday-party",
    label: "Birthday Party",
    description: "Evening milestone birthday dinner & celebration for 35 guests",
    eventType: "Birthday Party",
    daysFromToday: 10,
    budgetAmount: 1500,
    currency: "USD",
    guestCount: 35,
  },
];

export function addDaysToToday(days: number): string {
  const base = getTodayDateString();
  const [year, month, day] = base.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  const y = utc.getUTCFullYear();
  const m = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const d = String(utc.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getPresetEventInput(preset: DemoPreset): EventInput {
  return {
    eventType: preset.eventType,
    eventDate: addDaysToToday(preset.daysFromToday),
    budgetAmount: preset.budgetAmount,
    currency: preset.currency,
    guestCount: preset.guestCount,
  };
}
