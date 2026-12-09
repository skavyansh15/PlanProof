"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { EventInput } from "@/lib/schemas/event.schema";
import type { FinalPlanPayload } from "@/lib/types";

const STORAGE_KEYS = {
  LAST_PLAN: "planproof_last_plan_v1",
  CHECKLIST_MAP: "planproof_checklist_v1",
  LAST_INPUT: "planproof_last_input_v1",
} as const;

type ChecklistCompletionMap = Record<string, string[]>;

const STORE_EVENT = "planproof-local-store-change";

interface LocalStoreSnapshot {
  isHydrated: boolean;
  savedPlan: FinalPlanPayload | null;
  savedInput: EventInput | null;
  checklistMap: ChecklistCompletionMap;
}

const SERVER_SNAPSHOT: LocalStoreSnapshot = {
  isHydrated: false,
  savedPlan: null,
  savedInput: null,
  checklistMap: {},
};

let cachedRawKey = "";
let cachedSnapshot: LocalStoreSnapshot = SERVER_SNAPSHOT;

function safeReadString(key: string): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function safeParseJson<T>(raw: string): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // Ignore quota / private browsing storage failures.
  }
}

function getClientSnapshot(): LocalStoreSnapshot {
  if (typeof window === "undefined") return SERVER_SNAPSHOT;

  const rawPlan = safeReadString(STORAGE_KEYS.LAST_PLAN);
  const rawInput = safeReadString(STORAGE_KEYS.LAST_INPUT);
  const rawChecklist = safeReadString(STORAGE_KEYS.CHECKLIST_MAP);
  const compositeKey = `${rawPlan}\u0000${rawInput}\u0000${rawChecklist}`;

  if (compositeKey === cachedRawKey && cachedSnapshot.isHydrated) {
    return cachedSnapshot;
  }

  const parsedPlan = safeParseJson<FinalPlanPayload>(rawPlan);
  const parsedInput = safeParseJson<EventInput>(rawInput);
  const parsedChecklist =
    safeParseJson<ChecklistCompletionMap>(rawChecklist);

  cachedRawKey = compositeKey;
  cachedSnapshot = {
    isHydrated: true,
    savedPlan:
      parsedPlan && parsedPlan.id && parsedPlan.finalPlan ? parsedPlan : null,
    savedInput:
      parsedInput && parsedInput.eventType ? parsedInput : null,
    checklistMap:
      parsedChecklist && typeof parsedChecklist === "object"
        ? parsedChecklist
        : {},
  };

  return cachedSnapshot;
}

function getServerSnapshot(): LocalStoreSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribe(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  const onChange = () => callback();
  window.addEventListener("storage", onChange);
  window.addEventListener(STORE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(STORE_EVENT, onChange);
  };
}

export function useLocalPlan() {
  const snapshot = useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    getServerSnapshot
  );

  const persistPlan = useCallback((plan: FinalPlanPayload) => {
    safeWriteJson(STORAGE_KEYS.LAST_PLAN, plan);
  }, []);

  const persistInput = useCallback((input: EventInput) => {
    safeWriteJson(STORAGE_KEYS.LAST_INPUT, input);
  }, []);

  const clearSavedPlan = useCallback(() => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.removeItem(STORAGE_KEYS.LAST_PLAN);
        window.dispatchEvent(new Event(STORE_EVENT));
      } catch {
        // Ignore.
      }
    }
  }, []);

  const toggleChecklistTask = useCallback(
    (planId: string, taskId: string) => {
      const currentMap = getClientSnapshot().checklistMap;
      const current = new Set(currentMap[planId] ?? []);
      if (current.has(taskId)) {
        current.delete(taskId);
      } else {
        current.add(taskId);
      }
      const next: ChecklistCompletionMap = {
        ...currentMap,
        [planId]: Array.from(current),
      };
      safeWriteJson(STORAGE_KEYS.CHECKLIST_MAP, next);
    },
    []
  );

  const getCheckedTaskIds = useCallback(
    (planId: string | undefined): Set<string> => {
      if (!planId) return new Set();
      return new Set(snapshot.checklistMap[planId] ?? []);
    },
    [snapshot.checklistMap]
  );

  return {
    isHydrated: snapshot.isHydrated,
    savedPlan: snapshot.savedPlan,
    savedInput: snapshot.savedInput,
    persistPlan,
    persistInput,
    clearSavedPlan,
    toggleChecklistTask,
    getCheckedTaskIds,
  };
}
