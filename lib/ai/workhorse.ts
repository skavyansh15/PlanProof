import {
  WorkhorsePlanSchema,
  WorkhorseRevisionSchema,
  type WorkhorsePlan,
  type WorkhorseRevision,
} from "../schemas/workhorse.schema";
import type { AuditFinding, DevilAdvocateOutput } from "../schemas/audit.schema";
import type { EventInput } from "../schemas/event.schema";
import type { MastermindOutput } from "../schemas/mastermind.schema";
import { callStructuredAgent } from "./gemini";
import {
  WORKHORSE_REVISION_SYSTEM_INSTRUCTION,
  WORKHORSE_V1_SYSTEM_INSTRUCTION,
  buildWorkhorseRevisionPrompt,
  buildWorkhorseV1Prompt,
} from "./prompts";

export async function runWorkhorseV1Agent(
  input: EventInput,
  mastermind: MastermindOutput,
  signal?: AbortSignal
): Promise<{ output: WorkhorsePlan; model: string }> {
  const { data, model } = await callStructuredAgent({
    agentLabel: "Workhorse V1",
    systemInstruction: WORKHORSE_V1_SYSTEM_INSTRUCTION,
    prompt: buildWorkhorseV1Prompt(input, mastermind),
    schema: WorkhorsePlanSchema,
    temperature: 0.25,
    maxOutputTokens: 4096,
    timeoutMs: 22_000,
    signal,
  });

  return { output: data, model };
}

export async function runWorkhorseRevisionAgent(
  params: {
    input: EventInput;
    workhorseV1: WorkhorsePlan;
    devilAdvocate: DevilAdvocateOutput;
    actionableFindings: AuditFinding[];
  },
  signal?: AbortSignal
): Promise<{ output: WorkhorseRevision; model: string }> {
  const { data, model } = await callStructuredAgent({
    agentLabel: "Workhorse V2",
    systemInstruction: WORKHORSE_REVISION_SYSTEM_INSTRUCTION,
    prompt: buildWorkhorseRevisionPrompt(params),
    schema: WorkhorseRevisionSchema,
    temperature: 0.2,
    maxOutputTokens: 4096,
    timeoutMs: 22_000,
    signal,
  });

  return { output: data, model };
}
