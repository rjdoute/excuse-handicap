# ⛳ Excuse Handicap

A funny putt tracker that only counts the putts you missed for reasons that were definitely not your fault.

You log a missed putt and a freeform excuse. An on-device **Excuse Legitimacy Engine** rates the excuse on a 5-tier scale from *Plausible* to *You're shit at golf*, returns a stroke credit, and serves you a deadpan one-liner. The credits add up to your **Excuse Handicap** — the difference between the score you actually shot and the score you would have shot if every excuse held up in court.

## Why

The World Handicap System is accurate, fair, and emotionally devastating. Amateur golf needed a softer landing.

## Constraints (and they are non-negotiable)

- **Simple.** Single-page React app, three tabs, no router.
- **No external APIs.** Not weather, not courses, not LLMs, not auth, not analytics. Everything runs in the browser.
- **Stubbed data only.** Anything that would normally need an API lives in `src/data/`.
- **Public.** MIT licensed, source open, easy to clone and run.

See [`prd.md`](./prd.md) for the full product spec.

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS for styling
- Zustand for state, persisted to `localStorage` under `excuse-handicap:v1`
- `html-to-image` for the "Copy as image" share card
- Vitest for unit tests

## Getting started

```bash
npm install
npm run dev      # local dev at http://localhost:5173
npm run test     # run the engine unit tests
npm run build    # production build into ./dist
npm run preview  # preview the production build locally
```

## Project layout

```
src/
  App.tsx                  app shell + tab routing via URL hash
  main.tsx                 React entrypoint
  index.css                Tailwind layer + theme tokens
  store.ts                 Zustand store + localStorage persistence
  types.ts                 shared types (Round, MissedPutt, ExcuseRating, …)
  lib/
    engine.ts              the Excuse Legitimacy Engine
    rng.ts                 tiny seedable PRNG + string hash
  data/                    stub data, no network calls
    courses.ts             12 invented courses
    weather.ts             getStubWeather(date) -> deterministic fake weather
    excuseKeywords.ts      keyword -> tier-bias map
    snark.ts               per-tier verdict pools + tier labels + credits
    seedRound.json         demo round for the empty state
  components/
    Header.tsx             logo + tab switcher
    RoundTab.tsx           start round, log putts, see live ratings
    SummaryTab.tsx         big-number summary + "Copy as image" card
    HistoryTab.tsx         past rounds, resume, delete, clear all
    PuttModal.tsx          the missed-putt modal with live tier preview
    TierBadge.tsx          tier pill component
tests/
  engine.test.ts           Vitest unit tests for the engine
```

## The Excuse Legitimacy Engine

The engine is a deterministic rules-based scorer (no models, no network):

1. Normalize the excuse text (lowercase, strip punctuation).
2. Sum keyword biases from `excuseKeywords.ts` — positives raise legitimacy, negatives lower it.
3. Start at Tier 3 and shift by half the summed bias.
4. Apply modifiers:
   - **Short-putt penalty:** putt distance < 4 ft → -1 tier.
   - **Sunny-day penalty:** weather excuse on a `getStubWeather` "sunny" day → -1 tier.
   - **Honesty bonus:** "my fault" / "I peeked" / "on me" → +1 tier.
5. Clamp to `[1, 5]`.
6. Pick a verdict line for that tier via a seeded RNG keyed on the excuse, so the same excuse always gets the same line.

Tiers and stroke credit:

| Tier | Label                  | Stroke credit |
| ---- | ---------------------- | ------------- |
| 1    | Plausible              | 1.00          |
| 2    | Reaching               | 0.75          |
| 3    | Cope                   | 0.50          |
| 4    | Bro, no                | 0.25          |
| 5    | You're shit at golf    | 0.00          |

## Deploying to GitHub Pages

This repo ships with a `.github/workflows/deploy.yml` workflow that builds the app and publishes it to GitHub Pages on every push to `main`. The build uses `VITE_BASE=/<repo-name>/` so paths resolve correctly on a project page.

After enabling Pages in repo settings (Source: GitHub Actions), the site is live at `https://<your-username>.github.io/excuse-handicap/`.

## License

[MIT](./LICENSE).
