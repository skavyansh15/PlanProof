# PlanProof — The Agent Trio

### Deployed vercel link - https://planproof-five.vercel.app/

PlanProof is an AI-powered event planning workspace built with Next.js App Router, TypeScript, Tailwind CSS, Zod 4, and the official Google `@google/genai` SDK.

Three specialized agents collaborate in a live War Room to turn four inputs (event type, date, total budget + currency, and guest count) into a verified schedule, mathematically exact budget split, actionable checklist, and Caught & Fixed audit trail:

1. **Mastermind** — Analyzes feasibility, assumptions, constraints, and subtasks.
2. **Workhorse (V1 & conditional V2)** — Drafts the chronological schedule, basis-point budget weights, and phased checklist, and revises them when audit tickets are issued.
3. **Devil's Advocate** — Independently audits Workhorse V1 alongside programmatic schedule and budget checks, returning structured revision tickets.

## Architecture Highlights

- **Hard cap of 4 Gemini API calls** per generation using `@google/genai` Interactions API with JSON Schema `response_format` and independent Zod 4 revalidation.
- **Exact integer minor-unit budget arithmetic** via `BigInt` largest-remainder distribution so category allocations always sum 100% to the user's budget with zero remaining units.
- **Live SSE War Room streaming** over Node.js Web Streams (`POST /api/plan`, `maxDuration = 60`).
- **Stateless backend + `localStorage` persistence** for the latest plan, inputs, and checklist progress.
- **One-click Markdown & Print/PDF export** with clean print CSS.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from `.env.example` and set your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.1-flash-lite
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Verify typechecking and production build:
   ```bash
   npm run typecheck
   npm run build
   ```
