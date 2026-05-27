import type { Tier } from '../types';

// Per-tier verdict pools. The engine picks one deterministically from the
// hash of the excuse text so the same excuse always returns the same line.
export const SNARK: Readonly<Record<Tier, readonly string[]>> = {
  1: [
    'Course is at fault. Carry on.',
    "Couldn't have happened to a more deserving putt.",
    'The committee accepts your appeal.',
    'Genuinely unlucky. We saw it.',
    'Logged as a course condition, not a stroke.',
  ],
  2: [
    'Reasonable. Borderline reasonable.',
    'We will allow it. Once.',
    'Half credit. The other half is on you.',
    'Plausible to anyone who has never played golf.',
    'Sure, the wind. The wind did that.',
  ],
  3: [
    "That's a cope, but it's an inventive cope.",
    'Workshopping this one. Could go either way.',
    'Acknowledged. Not endorsed.',
    "If you say so. We're not saying so.",
    'A solid mid-tier excuse from the catalogue.',
  ],
  4: [
    'Bro, no.',
    'This is the part where we look at each other.',
    'Tell that to your foursome and report back.',
    'Bold of you to put that in writing.',
    'The rules committee has questions.',
  ],
  5: [
    "You're shit at golf.",
    "There's a tier below this one and you found it.",
    "That's a you problem.",
    "Even your putter is embarrassed.",
    'Have you considered tennis.',
  ],
} as const;

export const TIER_LABELS: Readonly<Record<Tier, string>> = {
  1: 'Plausible',
  2: 'Reaching',
  3: 'Cope',
  4: 'Bro, no',
  5: "You're shit at golf",
};

export const TIER_STROKE_CREDIT: Readonly<Record<Tier, number>> = {
  1: 1.0,
  2: 0.75,
  3: 0.5,
  4: 0.25,
  5: 0.0,
};
