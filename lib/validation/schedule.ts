import {
  TIME_24H_REGEX,
  type ScheduleItem,
} from "../schemas/workhorse.schema";
import type { ScheduleIssue, ScheduleValidationResult } from "../types";

export function parseTimeToMinutes(time: string): number | null {
  if (!TIME_24H_REGEX.test(time)) {
    return null;
  }
  const [hoursStr, minutesStr] = time.split(":");
  const hours = Number(hoursStr);
  const minutes = Number(minutesStr);
  return hours * 60 + minutes;
}

export function validateSchedule(
  schedule: ScheduleItem[]
): ScheduleValidationResult {
  const issues: ScheduleIssue[] = [];
  let totalDurationMinutes = 0;

  const parsed = schedule.map((item, index) => {
    const startMin = parseTimeToMinutes(item.startTime);
    const endMin = parseTimeToMinutes(item.endTime);

    if (startMin === null) {
      issues.push({
        code: "invalid_time",
        itemId: item.id,
        message: `Schedule item "${item.title}" has invalid startTime "${item.startTime}".`,
      });
    }
    if (endMin === null) {
      issues.push({
        code: "invalid_time",
        itemId: item.id,
        message: `Schedule item "${item.title}" has invalid endTime "${item.endTime}".`,
      });
    }

    if (startMin !== null && endMin !== null) {
      if (endMin <= startMin) {
        issues.push({
          code: "non_positive_duration",
          itemId: item.id,
          message: `"${item.title}" ends at ${item.endTime} which does not follow start time ${item.startTime}.`,
        });
      } else {
        totalDurationMinutes += endMin - startMin;
      }
    }

    return { item, index, startMin, endMin };
  });

  // Check whether original order was already chronological.
  let wasReordered = false;
  let lastStart = -1;
  for (const entry of parsed) {
    if (entry.startMin !== null) {
      if (entry.startMin < lastStart) {
        wasReordered = true;
        issues.push({
          code: "out_of_order",
          itemId: entry.item.id,
          message: `"${entry.item.title}" (${entry.item.startTime}) appears out of chronological order.`,
        });
      }
      lastStart = Math.max(lastStart, entry.startMin);
    }
  }

  const sortedEntries = [...parsed].sort((a, b) => {
    const aStart = a.startMin ?? Number.MAX_SAFE_INTEGER;
    const bStart = b.startMin ?? Number.MAX_SAFE_INTEGER;
    if (aStart !== bStart) return aStart - bStart;
    const aEnd = a.endMin ?? Number.MAX_SAFE_INTEGER;
    const bEnd = b.endMin ?? Number.MAX_SAFE_INTEGER;
    if (aEnd !== bEnd) return aEnd - bEnd;
    return a.index - b.index;
  });

  // Check overlaps in sorted schedule.
  for (let i = 1; i < sortedEntries.length; i += 1) {
    const prev = sortedEntries[i - 1];
    const curr = sortedEntries[i];
    if (
      prev.startMin !== null &&
      prev.endMin !== null &&
      curr.startMin !== null &&
      curr.endMin !== null &&
      curr.startMin < prev.endMin
    ) {
      issues.push({
        code: "overlap",
        itemId: curr.item.id,
        relatedItemId: prev.item.id,
        message: `"${curr.item.title}" (${curr.item.startTime}-${curr.item.endTime}) overlaps with "${prev.item.title}" (${prev.item.startTime}-${prev.item.endTime}).`,
      });
    }
  }

  return {
    isValid: issues.length === 0,
    issues,
    totalDurationMinutes,
    sortedSchedule: sortedEntries.map((entry) => entry.item),
    wasReordered,
  };
}
