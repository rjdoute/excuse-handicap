# PRD: Excuse Handicap — putts you definitely would have made

> ⛳ **Excuse Handicap** is a single-page web app that tracks only the putts you missed because of "course conditions" and other excuses, then rates each excuse on a 5-tier legitimacy scale from *Plausible* all the way down to *You're shit at golf*. No accounts, no APIs, no real handicap math — just a small, funny, public toy app.

## Document control

| Field          | Value                                                                                                  |
| -------------- | ------------------------------------------------------------------------------------------------------ |
| Product name   | Excuse Handicap                                                                                        |
| One-liner      | A putt tracker that only counts the putts you missed for reasons that were definitely not your fault.  |
| Author         | Ryan Doute                                                                                             |
| Status         | Draft v0.1                                                                                             |
| Last updated   | 2026-05-27                                                                                             |
| Repository     | `excuse-handicap` — public, MIT-licensed, deployed to GitHub Pages                                     |
| Notion source  | https://www.notion.so/36dda74ef0458016a631c0d9bcf95087                                                 |

## Table of contents

1. [TL;DR](#1-tldr)
2. [Background & problem](#2-background--problem)
3. [Goals & non-goals](#3-goals--non-goals)
4. [Target users](#4-target-users)
5. [User stories](#5-user-stories)
6. [Functional requirements](#6-functional-requirements)
7. [UX requirements](#7-ux-requirements)
8. [Technical requirements](#8-technical-requirements)
9. [Stub data (in lieu of APIs)](#9-stub-data-in-lieu-of-apis)
10. [Success metrics](#10-success-metrics)
11. [Milestones](#11-milestones)
12. [Open questions](#12-open-questions)
13. [Out of scope / future ideas](#13-out-of-scope--future-ideas)

---

## 1. TL;DR

Golfers love two things: missing putts and explaining why they missed putts. **Excuse Handicap** lets a golfer log a missed putt and a freeform excuse ("wind shifted," "spike mark," "guy coughed on my backswing"), then runs the excuse through an on-device **Excuse Legitimacy Engine** that returns a tier, a stroke credit, and a snarky one-liner. The app aggregates those credits into a fictional **Excuse Handicap** — the gap between the score you actually shot and the score you would have shot if every excuse held up in court.

It is intentionally a small toy: a static site, no backend, no third-party APIs, all data lives in the browser, source is public.

## 2. Background & problem

The official World Handicap System is accurate, fair, and emotionally devastating. The amateur-golf community has self-medicated by inventing an enormous folk taxonomy of excuses, but no product treats that folk taxonomy as a first-class data structure. We will.

## 3. Goals & non-goals

### Goals

- Make a new visitor laugh within 10 seconds of landing on the page.
- Let a user log a missed putt + excuse in **under 15 seconds** on mobile, one-handed, on a tee box.
- Deliver a rating that feels personal, opinionated, and never mean toward the user — only toward the excuse.
- Ship a portfolio-quality, fully open-source toy app that a stranger can clone and run with `npm install && npm run dev`.

### Non-goals

- Real WHS / USGA handicap calculation.
- Accounts, login, social feed, multiplayer, leaderboards.
- Native mobile app.
- Any backend. Any external API. Any auth. Ever.

## 4. Target users

| Persona                   | Profile                                            | Why they use it                                                |
| ------------------------- | -------------------------------------------------- | -------------------------------------------------------------- |
| Weekend Warrior Wally     | 20 handicap, $700 driver, plays once a month       | Primary user. Genuinely wants the bit.                         |
| Country Club Carl         | Single digit, will insist his excuses are real     | Uses ironically, secretly competitive about Tier 1 ratings.    |
| Non-golfer Nora           | Sent the link by Wally                             | Here for the screenshots, never logs a round.                  |

## 5. User stories

- [ ] As a golfer, I can start a new round and record a missed putt with hole number, distance, and excuse text.
- [ ] As a golfer, I can see each excuse rated on a 5-tier legitimacy scale with a one-line verdict.
- [ ] As a golfer, I can view my round's **Excuse Handicap** — the difference between my actual strokes and my excuse-adjusted strokes.
- [ ] As a golfer, I can generate a screenshot-friendly summary card for the round.
- [ ] As a returning golfer, I can see a local-only history of past rounds and clear it whenever I want.

## 6. Functional requirements

### 6.1 Round logging

- Start a new round; default 18 holes, optional 9-hole mode.
- Per hole, tap **Missed a putt** → modal asks for:
  - Putt distance in feet (number)
  - Miss direction (left / right / short / long / lip-out) — optional
  - Excuse text (required, free text, max 200 chars)
- Multiple missed putts per hole are supported.
- All inputs except excuse text are optional. The app never blocks the user for missing data.

### 6.2 Excuse Legitimacy Engine

A rules-based scorer that runs **entirely in the browser**. No model calls. No network. Pure TypeScript.

**Tiers:**

| Tier | Label                  | Example                                          | Stroke credit |
| ---- | ---------------------- | ------------------------------------------------ | ------------- |
| 1    | Plausible              | "Spike mark on the line, 8 feet."                | 1.00          |
| 2    | Reaching               | "Wind picked up mid-stroke."                     | 0.75          |
| 3    | Cope                   | "The mower lines were misleading."               | 0.50          |
| 4    | Bro, no                | "My playing partner blinked too loud."           | 0.25          |
| 5    | You're shit at golf    | "3-foot straight putt, just yanked it."          | 0.00          |

**Scoring algorithm (local, deterministic):**

1. Tokenize excuse text, lowercase, strip punctuation.
2. Look up each token in `excuseKeywords.ts` to gather tier biases (e.g. `spike mark: +1`, `yips: -1`, `wind: 0`).
3. Start at Tier 3 and shift up/down by the summed bias.
4. Apply modifiers:
   - **Short-putt penalty:** if distance < 4 ft, shift down one tier.
   - **Sunny-day penalty:** if the excuse mentions weather and the stub weather for that date is sunny, shift down one tier.
   - **Honesty bonus:** if the excuse contains first-person honesty words ("I chunked it," "I peeked," "I deserved that"), shift up one tier.
5. Clamp to [1, 5].
6. Pick a snark line from the matching tier bucket via seeded RNG so the same excuse always returns the same line.

### 6.3 Excuse Handicap calculation

```ts
const excuseHandicap = missedPutts.reduce((sum, p) => sum + p.strokeCredit, 0);
const adjustedScore = actualScore - excuseHandicap;
```

Displayed verbatim:

> You shot **92**. With excuses applied, you really shot a **84.5**. Excuse Handicap: **−7.5**.

### 6.4 Round summary card

- Big number: Excuse Handicap.
- Top 3 excuses with tier badges.
- Auto-generated one-line verdict for the round (e.g. "Mostly the wind's fault. Mostly.").
- **Copy as image** button using `html-to-image` — runs entirely client-side.

### 6.5 History

- Local-only list of past rounds: date, course, actual score, excuse handicap.
- **Clear all data** button with confirm modal.

## 7. UX requirements

- Single page, three tabs: **Round**, **Summary**, **History**. Tab state in URL hash so refresh doesn't lose context.
- **Voice:** dry, deadpan sportscaster. Never mean-spirited toward the user — the joke is always at the excuse, not the person.
- **Palette:** fairway green, sand-trap tan, scorecard cream, double-bogey red accent.
- **Mobile-first.** Must be usable one-handed on a tee box.
- **A11y:** keyboard navigable, AA contrast, screen-reader-labeled inputs, no color-only meaning.

## 8. Technical requirements

| Area           | Choice                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------- |
| Stack          | Vite + React + TypeScript + Tailwind                                                         |
| State          | Zustand, single store                                                                        |
| Persistence    | `localStorage`, namespaced `excuse-handicap:v1`                                              |
| External APIs  | **None.** No weather, no courses, no LLMs, no auth, no analytics SaaS.                       |
| Hosting        | Static site on GitHub Pages                                                                  |
| Repo           | **Public** on GitHub, MIT licensed, README with screenshots + a "Why" section                |
| Testing        | Vitest unit tests for the Excuse Engine; one Playwright smoke test for a full round flow     |
| CI             | GitHub Actions: lint + typecheck + tests on PR; deploy to Pages on `main`                    |

## 9. Stub data (in lieu of APIs)

All data lives in `src/data/` as TypeScript constants or JSON. **No network calls are made by the app at runtime.**

- `courses.ts` — 12 invented courses ("Slow Play Springs," "Three-Putt Hollow," "Lost Ball Lakes").
- `weather.ts` — `getStubWeather(date)` returns deterministic fake weather seeded off the date so excuses are repeatable in demos.
- `excuseKeywords.ts` — keyword → tier-bias map. Seeded with ~150 entries.
- `snark.ts` — per-tier arrays of one-liners; engine picks one via seeded RNG.
- `seedRound.json` — a demo round preloaded on first visit so the empty state isn't actually empty.

## 10. Success metrics

This is a toy, so the metrics are vanity:

- A friend forwards the link to another friend unprompted.
- At least one person says "this is stupid" and keeps using it.
- ⭐ on the public repo: nice-to-have, not a goal.

## 11. Milestones

- [ ] **M1 — Engine** (week 1): Excuse Engine + unit tests, no UI yet.
- [ ] **M2 — MVP** (week 2): Round tab + Summary tab, stub data wired, deployable.
- [ ] **M3 — Polish** (week 3): History, share card, copy pass, README, screenshots.
- [ ] **M4 — Public launch**: push to GitHub, deploy to Pages, post to exactly one (1) group chat.

## 12. Open questions

- Do we expose a "Pro mode" with custom snark lines? *(Probably no — kills the joke.)*
- Should the engine ever rate something as **Tier 0 — Heroic**? *(Tabled.)*
- Putt-only forever, or add tee shots and approaches in v2?

## 13. Out of scope / future ideas

- Tee-shot, approach, and chunk-chip excuse modules.
- A "League" mode that syncs via copy-pasted JSON codes (still no backend).
- Browser extension that grades excuses anywhere you type them.

---

> 📌 **Hard constraints recap:** simple, no external APIs, all API-shaped data is stubbed locally, and the repo is public.
