import {
  MastermindOutputSchema,
  type MastermindOutput,
} from "../schemas/mastermind.schema";
import type { EventInput } from "../schemas/event.schema";
import { callStructuredAgent } from "./gemini";
import {
  MASTERMIND_SYSTEM_INSTRUCTION,
  buildMastermindPrompt,
} from "./prompts";

export async function runMastermindAgent(
  input: EventInput,
  signal?: AbortSignal
): Promise<{ output: MastermindOutput; model: string }> {
  const { data, model } = await callStructuredAgent({
    agentLabel: "Mastermind",
    systemInstruction: MASTERMIND_SYSTEM_INSTRUCTION,
    prompt: buildMastermindPrompt(input),
    schema: MastermindOutputSchema,
    temperature: 0.2,
    maxOutputTokens: 4096,
    timeoutMs: 35_000,
    signal,
  });

  return { output: data, model };
}
