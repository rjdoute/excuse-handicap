import type { ExcuseRating, Tier } from '../types';
import {
  EXCUSE_KEYWORDS,
  HONESTY_PHRASES,
  WEATHER_PHRASES,
} from '../data/excuseKeywords';
import { SNARK, TIER_LABELS, TIER_STROKE_CREDIT } from '../data/snark';
import { getStubWeather } from '../data/weather';
import { hashString, mulberry32 } from './rng';

export interface RateInput {
  excuse: string;
  distanceFt?: number | null;
  date?: string;
}

const TIERS: readonly Tier[] = [1, 2, 3, 4, 5] as const;

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9'\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function clampTier(n: number): Tier {
  if (n <= 1) return 1;
  if (n >= 5) return 5;
  return Math.round(n) as Tier;
}

function sumKeywordBias(normalized: string): number {
  let total = 0;
  for (const [keyword, bias] of Object.entries(EXCUSE_KEYWORDS)) {
    if (normalized.includes(keyword)) total += bias;
  }
  return total;
}

function hasAny(normalized: string, phrases: readonly string[]): boolean {
  return phrases.some((p) => normalized.includes(p));
}

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/**
 * Rate an excuse deterministically. Same input -> same output, always.
 *
 * Algorithm:
 *   1. Start at Tier 3.
 *   2. Shift by summed keyword bias (negative = down a tier = less legitimate).
 *      Bias here is in keyword-points, not tiers, so we divide by 2.
 *   3. Apply modifiers (short putt, sunny weather day, honesty bonus).
 *   4. Clamp to [1, 5].
 *   5. Pick a verdict line via seeded RNG on the excuse text.
 */
export function rateExcuse(input: RateInput): ExcuseRating {
  const excuse = (input.excuse ?? '').trim();
  if (!excuse) {
    return {
      tier: 5,
      label: TIER_LABELS[5],
      strokeCredit: TIER_STROKE_CREDIT[5],
      verdict: 'No excuse offered. The silence is damning.',
    };
  }

  const normalized = normalize(excuse);
  const biasPoints = sumKeywordBias(normalized);
  // Higher legitimacy = lower tier number. Bias is "+ legitimacy" so we subtract.
  // Bias is calibrated so ±1 keyword point ≈ ±1 tier of shift.
  let tierFloat = 3 - biasPoints;

  if (typeof input.distanceFt === 'number' && input.distanceFt >= 0 && input.distanceFt < 4) {
    tierFloat += 1;
  }

  const date = input.date ?? todayIso();
  const weather = getStubWeather(date);
  if (weather.condition === 'sunny' && hasAny(normalized, WEATHER_PHRASES)) {
    tierFloat += 1;
  }

  if (hasAny(normalized, HONESTY_PHRASES)) {
    tierFloat -= 1;
  }

  const tier = clampTier(tierFloat);
  const pool = SNARK[tier];
  const rand = mulberry32(hashString(`verdict:${normalized}:${tier}`));
  const verdict = pool[Math.floor(rand() * pool.length)] ?? pool[0]!;

  return {
    tier,
    label: TIER_LABELS[tier],
    strokeCredit: TIER_STROKE_CREDIT[tier],
    verdict,
  };
}

export function tierColor(tier: Tier): string {
  switch (tier) {
    case 1:
      return 'bg-fairway-100 text-fairway-800 border-fairway-300';
    case 2:
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 3:
      return 'bg-sand-100 text-sand-700 border-sand-300';
    case 4:
      return 'bg-orange-100 text-orange-800 border-orange-200';
    case 5:
      return 'bg-red-100 text-bogey border-red-200';
  }
}

export function roundVerdict(creditTotal: number, putts: number): string {
  if (putts === 0) return 'No missed putts. Suspicious.';
  const avg = creditTotal / putts;
  if (avg >= 0.85) return 'The course was clearly out to get you.';
  if (avg >= 0.6) return 'A respectable suite of grievances.';
  if (avg >= 0.4) return "Mostly the wind's fault. Mostly.";
  if (avg >= 0.2) return 'The committee has reviewed and is unmoved.';
  return 'You should consider taking up a different sport.';
}

export const ALL_TIERS = TIERS;
