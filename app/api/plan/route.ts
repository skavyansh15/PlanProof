import { NextResponse } from "next/server";
import { GeminiServiceError, getGeminiConfig } from "@/lib/ai/gemini";
import { orchestrateEventPlan } from "@/lib/ai/orchestrator";
import { EventInputSchema } from "@/lib/schemas/event.schema";
import type { StreamEvent } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

function encodeSseEvent(event: StreamEvent): Uint8Array {
  const payload = `event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`;
  return new TextEncoder().encode(payload);
}

export async function POST(request: Request): Promise<Response> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: "Request body must be valid JSON.",
        code: "INVALID_JSON",
      },
      { status: 400 }
    );
  }

  const parsedInput = EventInputSchema.safeParse(rawBody);
  if (!parsedInput.success) {
    return NextResponse.json(
      {
        error:
          parsedInput.error.issues[0]?.message ?? "Invalid event input fields.",
        code: "VALIDATION_ERROR",
        issues: parsedInput.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  try {
    getGeminiConfig();
  } catch (error) {
    if (error instanceof GeminiServiceError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
        },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Server configuration error.", code: "SERVER_ERROR" },
      { status: 500 }
    );
  }

  const abortController = new AbortController();
  let clientCancelled = false;
  let routeTimedOut = false;

  const timeoutId = setTimeout(() => {
    routeTimedOut = true;
    abortController.abort(new Error("Request timed out at 58 seconds."));
  }, 58_000);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;
      const encoder = new TextEncoder();

      const keepAliveId = setInterval(() => {
        if (closed || clientCancelled) return;
        try {
          controller.enqueue(encoder.encode(": keepalive\n\n"));
        } catch {
          closed = true;
        }
      }, 10_000);

      const safeEnqueue = (event: StreamEvent) => {
        if (closed || clientCancelled) {
          return;
        }
        try {
          controller.enqueue(encodeSseEvent(event));
        } catch {
          closed = true;
        }
      };

      const safeClose = () => {
        clearInterval(keepAliveId);
        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {
            // Stream may already be closed on disconnect.
          }
        }
      };

      try {
        await orchestrateEventPlan(
          parsedInput.data,
          safeEnqueue,
          abortController.signal
        );
      } catch (error) {
        const message = routeTimedOut
          ? "Plan generation timed out after 58 seconds. Try using GEMINI_MODEL=gemini-3.1-flash-lite or gemini-3.5-flash."
          : error instanceof GeminiServiceError
            ? error.message
            : error instanceof Error
              ? error.message
              : "Unexpected error during event planning.";
        const code = routeTimedOut
          ? "TIMEOUT"
          : error instanceof GeminiServiceError
            ? error.code
            : "ORCHESTRATION_ERROR";

        if (!clientCancelled) {
          safeEnqueue({
            type: "error",
            timestamp: new Date().toISOString(),
            message,
            code,
          });
        }
      } finally {
        clearTimeout(timeoutId);
        safeClose();
      }
    },
    cancel() {
      clientCancelled = true;
      clearTimeout(timeoutId);
      abortController.abort(new Error("Stream cancelled by client."));
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
