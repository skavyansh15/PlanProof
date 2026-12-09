# PlanProof — The Agent Trio

**Live Deployment:** https://planproof-five.vercel.app/

PlanProof is an AI-powered event planning command center where three specialized AI agents collaborate in real time to turn four user inputs into an audited schedule, a mathematically exact budget split, and an actionable execution checklist.

---

## 1. Chosen Vertical

**Event Planning & Operations**

Single-prompt AI event planners often produce plans that look plausible at a glance but break down in execution—budgets that do not add up, overlapping schedule blocks with no setup or teardown buffers, missing logistics, and unrealistic per-guest spend.

PlanProof targets this vertical by pairing **three specialized AI roles** with **deterministic programmatic verification** and a transparent **Agent War Room** + **Caught & Fixed** audit ledger, turning four lightweight inputs—**Event Type**, **Event Date**, **Total Budget + Currency**, and **Guest Count**—into a practical, verifiable execution plan.

---

## 2. Approach and Logic

### Three-Agent Adversarial Collaboration
Instead of relying on one monolithic prompt, PlanProof enforces strict separation of concerns across three distinct agent personas using the Google `@google/genai` Interactions API and strict **Zod 4** schemas:

1. **Mastermind (Strategy & Constraints)**
   - Analyzes the event brief and implied per-guest budget.
   - Assesses feasibility (`feasible`, `tight`, `at_risk`), surfaces explicit planning assumptions, decomposes the work into 4–12 dependency-linked subtasks (`before`, `event_day`, `after`), and defines risk focus areas.
2. **Workhorse (Drafting & Targeted Revision)**
   - **V1 Draft:** Converts Mastermind's constraints into a 24-hour chronological schedule, basis-point (`weightBps`) budget allocations, and a phased checklist.
   - **V2 Revision (Conditional):** Runs **only** when Devil's Advocate raises actionable issues, returning an updated complete plan plus explicit resolutions mapped to every actionable finding ID.
3. **Devil's Advocate (Independent Risk Audit)**
   - Reviews Workhorse V1 alongside programmatic pre-audit checks for budget feasibility, guest-to-budget ratios, schedule overlaps, missing setup/teardown buffers, and forgotten logistics.
   - Emits structured audit tickets (`critical`, `high`, `medium`, `low`) with concrete evidence and recommended fixes.

### Deterministic Guardrails (Code Over Blind AI Trust)
- **Exact Budget Reconciliation (`lib/validation/budget.ts`):** The AI never outputs final currency totals—only integer basis-point weights (`weightBps`). Server code normalizes weights to `10,000` bps and distributes total minor currency units using `BigInt` **Hamilton / largest-remainder arithmetic**, guaranteeing category amounts sum to **100% of the user's budget with `0` remaining units**.
- **Schedule & Checklist Validation (`lib/validation/schedule.ts`, `lib/validation/final-plan.ts`):** Programmatically checks 24-hour `HH:mm` validity, positive durations (`endTime > startTime`), chronological order, time overlaps, and checklist phase-to-offset consistency.
- **Strict Audit Accountability:** Unknown resolution IDs are rejected, and any plan with unresolved critical/actionable issues or math/schedule errors is never marked `verified`.
- **Hard 4-Call Cap:** Maximum **4 Gemini calls** per run (`Mastermind → Workhorse V1 → Devil's Advocate → conditional Workhorse V2`) with zero silent retry loops.

---

## 3. How the Solution Works

1. **Input & Validation:** The user enters Event Type, Event Date, Budget + ISO Currency, and Guest Count (or selects one of 3 quick-fill presets: *College Tech Fest*, *Weekend Workshop*, *Birthday Party*). Inputs are validated client-side and server-side against `EventInputSchema`.
2. **Live SSE Orchestration (`POST /api/plan`):**
   - Validates the input and server configuration (`GEMINI_API_KEY`) before opening a Node.js Web Stream (`maxDuration = 60`).
   - Streams real-time `started`, `stage`, `audit`, `completed`, and `error` Server-Sent Events to the browser.
   - Executes the 7-step deterministic pipeline:
     1. Normalize budget into integer minor currency units.
     2. Run **Mastermind** (Call 1).
     3. Run **Workhorse V1** (Call 2).
     4. Run programmatic pre-audit (budget reconciliation, schedule overlap/duration check, checklist integrity).
     5. Run **Devil's Advocate** (Call 3).
     6. Conditionally run **Workhorse V2** if actionable tickets exist (Call 4; skipped if none).
     7. Run final validation and assemble the `FinalPlanPayload`.
3. **Live War Room & Results Workspace:**
   - The **Agent War Room** displays live step progression (`Mastermind → Workhorse V1 → Devil's Advocate → Workhorse V2`), individual agent status cards, and a real-time activity feed.
   - The **Results Dashboard** presents tabbed views for **Schedule**, **Budget**, **Checklist** (interactive completion tracking persisted in `localStorage`), and **Caught & Fixed** (separating AI-reported findings/resolutions from deterministic system checks).
4. **Exports & Persistence:**
   - **Copy Markdown:** Generates a formatted Markdown report via the Clipboard API.
   - **Print / Save PDF:** Renders a dedicated print-only standalone Event Execution Brief (`PrintBrief`) containing only Event Overview, Schedule, Budget Split, and Checklist while hiding all navigation, forms, buttons, and War Room logs.
   - **Persistence:** Saves the latest generated plan, inputs, and checklist completion state in browser `localStorage` (no database or auth required).

### Tech Stack
- **Framework:** Next.js 16 (App Router), React 19, TypeScript (`strict: true`)
- **Styling & Icons:** Tailwind CSS 4, Lucide React
- **Validation & AI:** Zod 4 (`z.strictObject` + `z.toJSONSchema`), Google `@google/genai` SDK (Interactions API)
- **Hosting:** Vercel (`nodejs` runtime, `maxDuration = 60`)

---

## 4. Assumptions Made

- **Default One-Day Agenda & Unspecified Location:** Because the user provides only event type, date, budget, and guest count (without start/end times, venue, or city), the planner defaults to a practical single-day schedule and states its scheduling/operational assumptions explicitly.
- **No Fabricated Venues or Market Quotes:** Agents are instructed never to invent real venue names, specific vendor companies, or claimed supplier quotes; budget categories represent proportional planning allocations rather than verified local pricing.
- **Stateless Backend & Client Storage:** There is no database or user authentication; generated plans, last inputs, and checklist progress are stored locally in `localStorage`, and `GEMINI_API_KEY` remains strictly server-side.
- **Input Constraints:** Event dates must be valid calendar dates on or after today (`YYYY-MM-DD`), guest counts range from `1` to `5,000`, budgets are positive finite values up to `1,000,000,000`, and currencies must be valid 3-letter ISO-4217 codes supported by `Intl.NumberFormat`.
- **Free-Tier Latency & Serverless Limits:** Default model is configured as `gemini-3.1-flash-lite` via `GEMINI_MODEL` so up to 4 sequential structured JSON calls complete comfortably within Vercel's 60-second function limit.

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` from `.env.example` and configure your Gemini API key:
   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   GEMINI_MODEL=gemini-3.1-flash-lite
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Run lint, typecheck, and production build:
   ```bash
   npm run lint
   npm run typecheck
   npm run build
   ```
