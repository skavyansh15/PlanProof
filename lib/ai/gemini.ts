import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

export type GeminiErrorCode =
  | "MISSING_API_KEY"
  | "INVALID_API_KEY"
  | "RATE_LIMIT"
  | "TIMEOUT"
  | "CANCELLED"
  | "MALFORMED_OUTPUT"
  | "SCHEMA_VALIDATION_FAILED"
  | "MODEL_ERROR";

export class GeminiServiceError extends Error {
  readonly code: GeminiErrorCode;
  readonly statusCode: number;

  constructor(code: GeminiErrorCode, message: string, statusCode = 500) {
    super(message);
    this.name = "GeminiServiceError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export function getGeminiConfig(): { apiKey: string; model: string } {
  const apiKey = process.env.GEMINI_API_KEY?.trim() ?? "";
  if (!apiKey) {
    throw new GeminiServiceError(
      "MISSING_API_KEY",
      "GEMINI_API_KEY is missing on the server. Add GEMINI_API_KEY to .env.local or your Vercel project environment variables.",
      500
    );
  }

  const model = process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
  return { apiKey, model };
}

function getThinkingLevelForModel(model: string): "minimal" | "low" {
  // gemini-3.1-flash-lite supports "minimal" (fastest for multi-agent JSON);
  // 3.5/3.6/3.7/3.8 flash models use "low" (reject "minimal" with 400).
  if (model.includes("3.1-flash-lite")) {
    return "minimal";
  }
  return "low";
}

const STRIPPED_JSON_SCHEMA_KEYS = new Set([
  "$schema",
  "minLength",
  "maxLength",
  "pattern",
  "minItems",
  "maxItems",
  "minimum",
  "maximum",
]);

function sanitizeJsonSchemaForGemini(node: unknown): unknown {
  if (Array.isArray(node)) {
    return node.map(sanitizeJsonSchemaForGemini);
  }
  if (node && typeof node === "object") {
    const out: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(node as Record<string, unknown>)) {
      if (STRIPPED_JSON_SCHEMA_KEYS.has(key)) {
        continue;
      }
      out[key] = sanitizeJsonSchemaForGemini(value);
    }
    return out;
  }
  return node;
}

function buildGeminiJsonSchema(schema: z.ZodType): Record<string, unknown> {
  const jsonSchema = z.toJSONSchema(schema);
  return sanitizeJsonSchemaForGemini(jsonSchema) as Record<string, unknown>;
}

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

function extractInteractionText(interaction: {
  output_text?: string;
  steps?: Array<{
    type?: string;
    content?: Array<{ type?: string; text?: string }>;
  }>;
}): string {
  if (
    typeof interaction.output_text === "string" &&
    interaction.output_text.trim()
  ) {
    return interaction.output_text.trim();
  }

  const textParts: string[] = [];
  for (const step of interaction.steps ?? []) {
    if (step.type === "model_output" && Array.isArray(step.content)) {
      for (const item of step.content) {
        if (item.type === "text" && typeof item.text === "string") {
          textParts.push(item.text);
        }
      }
    }
  }
  return textParts.join("").trim();
}

function classifySdkError(
  error: unknown,
  agentLabel: string,
  parentSignal?: AbortSignal,
  timeoutTriggered?: boolean
): GeminiServiceError {
  if (error instanceof GeminiServiceError) {
    return error;
  }

  if (timeoutTriggered) {
    return new GeminiServiceError(
      "TIMEOUT",
      `${agentLabel} timed out waiting for Gemini. Please try again.`,
      504
    );
  }

  if (parentSignal?.aborted) {
    return new GeminiServiceError(
      "CANCELLED",
      "Plan generation was cancelled.",
      499
    );
  }

  const errObj = error as {
    name?: string;
    message?: string;
    status?: number;
    statusCode?: number;
    code?: string | number;
  };
  const message = errObj?.message ?? String(error);
  const status =
    typeof errObj?.status === "number"
      ? errObj.status
      : typeof errObj?.statusCode === "number"
        ? errObj.statusCode
        : undefined;

  if (
    errObj?.name === "AbortError" ||
    /aborted|cancelled/i.test(message)
  ) {
    return new GeminiServiceError(
      "CANCELLED",
      "Plan generation was cancelled before completion.",
      499
    );
  }

  if (
    errObj?.name === "APIConnectionTimeoutError" ||
    errObj?.name === "TimeoutError" ||
    errObj?.name === "ContinuationInterruptedError" ||
    status === 408 ||
    status === 504 ||
    /timeout|timed out/i.test(message)
  ) {
    return new GeminiServiceError(
      "TIMEOUT",
      `${agentLabel} timed out waiting for Gemini. Please try again.`,
      504
    );
  }

  if (
    status === 429 ||
    /rate limit|quota|resource_exhausted|429/i.test(message)
  ) {
    return new GeminiServiceError(
      "RATE_LIMIT",
      "Gemini API rate limit or quota exceeded. Wait a moment and retry.",
      429
    );
  }

  if (
    status === 401 ||
    status === 403 ||
    /api key|permission_denied|unauthenticated|invalid.*key/i.test(message)
  ) {
    return new GeminiServiceError(
      "INVALID_API_KEY",
      "Gemini API authentication failed. Verify your server GEMINI_API_KEY.",
      401
    );
  }

  return new GeminiServiceError(
    "MODEL_ERROR",
    `${agentLabel} failed: ${message}`,
    status && status >= 400 ? status : 502
  );
}

export interface StructuredAgentCallParams<T> {
  agentLabel: string;
  systemInstruction: string;
  prompt: string;
  schema: z.ZodType<T>;
  temperature?: number;
  maxOutputTokens?: number;
  timeoutMs?: number;
  signal?: AbortSignal;
}

export async function callStructuredAgent<T>(
  params: StructuredAgentCallParams<T>
): Promise<{ data: T; model: string }> {
  const {
    agentLabel,
    systemInstruction,
    prompt,
    schema,
    maxOutputTokens = 3072,
    timeoutMs = 20_000,
    signal,
  } = params;

  if (signal?.aborted) {
    throw new GeminiServiceError(
      "CANCELLED",
      "Plan generation was cancelled.",
      499
    );
  }

  const { apiKey, model } = getGeminiConfig();
  const ai = new GoogleGenAI({ apiKey });
  const jsonSchema = buildGeminiJsonSchema(schema);
  const thinkingLevel = getThinkingLevelForModel(model);

  const timeoutController = new AbortController();
  let timeoutTriggered = false;
  const timer = setTimeout(() => {
    timeoutTriggered = true;
    timeoutController.abort(new Error(`${agentLabel} timed out.`));
  }, timeoutMs);

  const combinedSignal = signal
    ? AbortSignal.any([signal, timeoutController.signal])
    : timeoutController.signal;

  let rawText = "";
  try {
    const interaction = await ai.interactions.create(
      {
        model,
        system_instruction: systemInstruction,
        input: prompt,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: jsonSchema,
        },
        generation_config: {
          max_output_tokens: maxOutputTokens,
          thinking_level: thinkingLevel,
          thinking_summaries: "none",
        },
        store: false,
      },
      {
        retries: { strategy: "none" },
        signal: combinedSignal,
      }
    );

    if (
      interaction.status === "failed" ||
      interaction.status === "cancelled" ||
      interaction.status === "incomplete" ||
      interaction.status === "budget_exceeded"
    ) {
      const errorDetail = interaction.errors?.[0]?.message;
      throw new GeminiServiceError(
        "MODEL_ERROR",
        errorDetail
          ? `${agentLabel} failed (${interaction.status}): ${errorDetail}`
          : `${agentLabel} returned interaction status "${interaction.status}".`,
        502
      );
    }

    rawText = extractInteractionText(interaction);
  } catch (error) {
    throw classifySdkError(error, agentLabel, signal, timeoutTriggered);
  } finally {
    clearTimeout(timer);
  }

  if (!rawText) {
    throw new GeminiServiceError(
      "MALFORMED_OUTPUT",
      `${agentLabel} returned an empty response.`,
      502
    );
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(stripMarkdownFences(rawText));
  } catch {
    throw new GeminiServiceError(
      "MALFORMED_OUTPUT",
      `${agentLabel} returned invalid JSON that could not be parsed.`,
      502
    );
  }

  const validated = schema.safeParse(parsedJson);
  if (!validated.success) {
    const issueSummary = validated.error.issues
      .slice(0, 3)
      .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
      .join("; ");
    throw new GeminiServiceError(
      "SCHEMA_VALIDATION_FAILED",
      `${agentLabel} output failed schema validation (${issueSummary}).`,
      502
    );
  }

  return { data: validated.data, model };
}
