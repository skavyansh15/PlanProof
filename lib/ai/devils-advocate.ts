import {
  DevilAdvocateOutputSchema,
  type DevilAdvocateOutput,
} from "../schemas/audit.schema";
import type { EventInput } from "../schemas/event.schema";
import type { MastermindOutput } from "../schemas/mastermind.schema";
import type { WorkhorsePlan } from "../schemas/workhorse.schema";
import type { ProgrammaticPreAudit } from "../types";
import { callStructuredAgent } from "./gemini";
import {
  DEVILS_ADVOCATE_SYSTEM_INSTRUCTION,
  buildDevilsAdvocatePrompt,
} from "./prompts";

export async function runDevilsAdvocateAgent(
  params: {
    input: EventInput;
    mastermind: MastermindOutput;
    workhorseV1: WorkhorsePlan;
    preAudit: ProgrammaticPreAudit;
  },
  signal?: AbortSignal
): Promise<{ output: DevilAdvocateOutput; model: string }> {
  const { data, model } = await callStructuredAgent({
    agentLabel: "Devil's Advocate",
    systemInstruction: DEVILS_ADVOCATE_SYSTEM_INSTRUCTION,
    prompt: buildDevilsAdvocatePrompt(params),
    schema: DevilAdvocateOutputSchema,
    temperature: 0.2,
    maxOutputTokens: 4096,
    timeoutMs: 25_000,
    signal,
  });

  return { output: data, model };
}
