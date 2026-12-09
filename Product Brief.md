# Product Brief: The Agent Trio — AI Event Planner ("War Room" MVP)

## 1. Objective
Build and deploy a web application for a 4-hour solo hackathon (PromptWars) where three distinct AI agents collaborate to turn 4 user inputs into a practical, audited, ready-to-use event plan.

## 2. Explicit Scope
- **Inputs:** Event Type (string), Date (date), Budget (number + currency), Number of Guests (integer).
- **Outputs:** Schedule (chronological timeline), Budget Split (categorized allocations summing accurately to budget), Checklist (actionable tasks grouped by phase).
- **Agents:**
  1. **Mastermind:** Breaks the event brief into structured planning subtasks and constraints.
  2. **Workhorse:** Executes the subtasks to draft the Schedule, Budget Split, and Checklist (and later revises them based on feedback).
  3. **Devil's Advocate:** Audits Workhorse's draft for budget math errors, schedule clashes, missing buffers, unrealistic guest-to-budget assumptions, and forgotten logistics, returning structured revision tickets.

## 3. Core UX & Differentiator
- **No black box:** Stream or step-update each agent's progress live in a "War Room" feed so users/judges see Mastermind -> Workhorse (v1) -> Devil's Advocate (Audit) -> Workhorse (Final v2).
- **Audit Trail:** Display a "Caught & Fixed" summary listing the exact mistakes Devil's Advocate flagged and how Workhorse resolved them.
- **Ready-to-Use Output:** Tabbed view for Schedule, Budget Split (with programmatic sum verification), and interactive Checklist, plus a one-click Copy Markdown / Print-to-PDF export.
- **Demo Presets:** 3 quick-fill buttons (e.g., College Tech Fest, Weekend Workshop, Birthday Party) for instant testing.

## 4. Technical Constraints & Guardrails
- **Build Window:** ~4 hours solo using Antigravity.
- **Stack:** Next.js (App Router, TypeScript), Tailwind CSS, Zod, Lucide React, deployed on Vercel.
- **AI Provider:** Free-tier Gemini API (e.g., gemini-2.5-flash) with native JSON structured outputs.
- **No Auth / No DB:** Stateless backend; optional `localStorage` on the client.
- **No Heavy Agent Frameworks:** Implement the 3 agents as clean, modular TypeScript service functions with strict Zod schemas.
- **Loop Cap:** Hard cap at 1 revision loop (4 total LLM calls max per run) to protect free-tier rate limits and keep total generation under ~15–20 seconds.
- **Edge Cases to Handle:** Impossible budgets/guest ratios (Devil's Advocate flags feasibility warnings clearly), past dates, malformed JSON fallback, and programmatic budget sum reconciliation.

## 5. Next Step Requested from Architect
Design the minimal folder structure, exact Zod schemas for each agent's input/output, the streaming or step-by-step API route architecture (avoiding Vercel serverless timeouts), and the exact orchestration flow so Antigravity can implement it cleanly.