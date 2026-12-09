"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { DevilAdvocateOutput } from "@/lib/schemas/audit.schema";
import type { EventInput } from "@/lib/schemas/event.schema";
import type {
  AgentId,
  AgentStatus,
  FinalPlanPayload,
  StreamEvent,
  WarRoomTimelineEntry,
} from "@/lib/types";

export type GenerationUiPhase =
  | "empty"
  | "loading"
  | "success"
  | "warning"
  | "error";

export interface AgentCardState {
  status: AgentStatus;
  message: string;
  detail?: string;
}

export type AgentStatesMap = Record<AgentId, AgentCardState>;

const INITIAL_AGENT_STATES: AgentStatesMap = {
  mastermind: {
    status: "idle",
    message: "Waiting for event brief.",
  },
  workhorse: {
    status: "idle",
    message: "Ready to draft schedule, budget, and checklist.",
  },
  devils_advocate: {
    status: "idle",
    message: "Standing by for independent risk audit.",
  },
};

function parseSseDataPayload(rawEventBlock: string): StreamEvent | null {
  const lines = rawEventBlock.split("\n");
  const dataLines: string[] = [];

  for (const line of lines) {
    if (line.startsWith("data:")) {
      dataLines.push(line.slice(5).trimStart());
    }
  }

  if (dataLines.length === 0) {
    return null;
  }

  const joined = dataLines.join("\n").trim();
  if (!joined) {
    return null;
  }

  try {
    return JSON.parse(joined) as StreamEvent;
  } catch {
    return null;
  }
}

export function usePlanGeneration(options?: {
  onPlanCompleted?: (payload: FinalPlanPayload) => void;
}) {
  const [phase, setPhase] = useState<GenerationUiPhase>("empty");
  const [isGenerating, setIsGenerating] = useState(false);
  const [agentStates, setAgentStates] =
    useState<AgentStatesMap>(INITIAL_AGENT_STATES);
  const [timeline, setTimeline] = useState<WarRoomTimelineEntry[]>([]);
  const [liveAudit, setLiveAudit] = useState<{
    devilAdvocate: DevilAdvocateOutput;
    preAuditNotes: string[];
  } | null>(null);
  const [plan, setPlan] = useState<FinalPlanPayload | null>(null);
  const [error, setError] = useState<{ message: string; code?: string } | null>(
    null
  );

  const abortRef = useRef<AbortController | null>(null);
  const onPlanCompletedRef = useRef(options?.onPlanCompleted);
  useEffect(() => {
    onPlanCompletedRef.current = options?.onPlanCompleted;
  }, [options?.onPlanCompleted]);

  const hydrateSavedPlan = useCallback((saved: FinalPlanPayload) => {
    setPlan(saved);
    setLiveAudit({
      devilAdvocate: saved.devilAdvocate,
      preAuditNotes: saved.preAudit.summaryNotes,
    });
    setAgentStates({
      mastermind: {
        status: "completed",
        message: "Mastermind identified event constraints.",
        detail: `${saved.mastermind.subtasks.length} subtasks • ${saved.mastermind.feasibility.replace("_", " ")}`,
      },
      workhorse: {
        status: "completed",
        message: saved.revisionApplied
          ? "Workhorse generated V1 and applied V2 revisions."
          : "Workhorse generated V1 (no revisions required).",
        detail: `${saved.finalPlan.schedule.length} schedule items • ${saved.finalBudget.allocations.length} budget categories`,
      },
      devils_advocate: {
        status:
          saved.verificationStatus === "verified" ? "completed" : "warning",
        message: saved.devilAdvocate.summary,
        detail: `${saved.devilAdvocate.findings.length} finding(s) • ${saved.llmCallsCount} AI calls`,
      },
    });
    setTimeline([]);
    setError(null);
    setPhase(
      saved.verificationStatus === "verified" ? "success" : "warning"
    );
  }, []);

  const reset = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsGenerating(false);
    setPhase("empty");
    setAgentStates(INITIAL_AGENT_STATES);
    setTimeline([]);
    setLiveAudit(null);
    setPlan(null);
    setError(null);
  }, []);

  const cancel = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsGenerating(false);
    setAgentStates((prev) => {
      const next = { ...prev };
      for (const key of ["mastermind", "workhorse", "devils_advocate"] as const) {
        if (next[key].status === "working") {
          next[key] = {
            status: "error",
            message: "Generation cancelled.",
          };
        }
      }
      return next;
    });
    setError({ message: "Generation was cancelled.", code: "CANCELLED" });
    setPhase("error");
  }, []);

  const generate = useCallback(
    async (input: EventInput) => {
      if (isGenerating) {
        return;
      }

      if (abortRef.current) {
        abortRef.current.abort();
      }
      const controller = new AbortController();
      abortRef.current = controller;

      setIsGenerating(true);
      setPhase("loading");
      setError(null);
      setLiveAudit(null);
      setPlan(null);
      setTimeline([]);
      setAgentStates({
        mastermind: {
          status: "working",
          message: "Connecting to Mastermind...",
        },
        workhorse: {
          status: "idle",
          message: "Waiting for Mastermind brief.",
        },
        devils_advocate: {
          status: "idle",
          message: "Waiting for Workhorse V1 draft.",
        },
      });

      let receivedTerminalEvent = false;

      const markInterrupted = (message: string, code?: string) => {
        setAgentStates((prev) => {
          const next = { ...prev };
          for (const key of [
            "mastermind",
            "workhorse",
            "devils_advocate",
          ] as const) {
            if (next[key].status === "working") {
              next[key] = {
                status: "error",
                message,
              };
            }
          }
          return next;
        });
        setTimeline((prev) => {
          const lastWorking = [...prev]
            .reverse()
            .find((entry) => entry.status === "working");
          return [
            ...prev,
            {
              id: `error-${prev.length}`,
              agent: lastWorking?.agent ?? "mastermind",
              status: "error",
              step: lastWorking?.step ?? "mastermind",
              message,
              timestamp: new Date().toISOString(),
            },
          ];
        });
        setError({ message, code });
        setPhase("error");
      };

      try {
        const response = await fetch("/api/plan", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "text/event-stream",
          },
          body: JSON.stringify(input),
          signal: controller.signal,
        });

        if (!response.ok) {
          let errorMessage = `Request failed with status ${response.status}.`;
          let errorCode: string | undefined;
          try {
            const errJson = (await response.json()) as {
              error?: string;
              code?: string;
            };
            if (errJson.error) errorMessage = errJson.error;
            if (errJson.code) errorCode = errJson.code;
          } catch {
            // Keep default HTTP status message.
          }
          markInterrupted(errorMessage, errorCode);
          return;
        }

        if (!response.body) {
          markInterrupted(
            "Server did not return a readable stream.",
            "EMPTY_STREAM"
          );
          return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        const processBlock = (block: string) => {
          const event = parseSseDataPayload(block);
          if (!event) return;

          if (event.type === "started") {
            setTimeline((prev) => [
              ...prev,
              {
                id: `started-${prev.length}`,
                agent: "mastermind",
                status: "working",
                step: "mastermind",
                message: event.message,
                timestamp: event.timestamp,
              },
            ]);
          } else if (event.type === "stage") {
            setAgentStates((prev) => ({
              ...prev,
              [event.agent]: {
                status: event.status,
                message: event.message,
                detail: event.detail,
              },
            }));
            setTimeline((prev) => [
              ...prev,
              {
                id: `${event.step}-${event.status}-${prev.length}`,
                agent: event.agent,
                status: event.status,
                step: event.step,
                message: event.message,
                detail: event.detail,
                timestamp: event.timestamp,
              },
            ]);
          } else if (event.type === "audit") {
            setLiveAudit({
              devilAdvocate: event.devilAdvocate,
              preAuditNotes: event.preAuditNotes,
            });
          } else if (event.type === "completed") {
            receivedTerminalEvent = true;
            setPlan(event.payload);
            setPhase(
              event.payload.verificationStatus === "verified"
                ? "success"
                : "warning"
            );
            onPlanCompletedRef.current?.(event.payload);
          } else if (event.type === "error") {
            receivedTerminalEvent = true;
            markInterrupted(event.message, event.code);
          }
        };

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }
          buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");
          let separatorIdx = buffer.indexOf("\n\n");
          while (separatorIdx !== -1) {
            const block = buffer.slice(0, separatorIdx).trim();
            buffer = buffer.slice(separatorIdx + 2);
            if (block) {
              processBlock(block);
            }
            separatorIdx = buffer.indexOf("\n\n");
          }
        }

        const trailing = buffer.trim();
        if (trailing) {
          processBlock(trailing);
        }

        if (!receivedTerminalEvent && !controller.signal.aborted) {
          markInterrupted(
            "Connection closed before the final plan was delivered. Please retry.",
            "STREAM_INTERRUPTED"
          );
        }
      } catch (err) {
        if (controller.signal.aborted) {
          return;
        }
        const message =
          err instanceof Error
            ? err.message
            : "Network error while generating plan.";
        markInterrupted(message, "NETWORK_ERROR");
      } finally {
        setIsGenerating(false);
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [isGenerating]
  );

  return {
    phase,
    isGenerating,
    agentStates,
    timeline,
    liveAudit,
    plan,
    error,
    generate,
    cancel,
    reset,
    hydrateSavedPlan,
  };
}
