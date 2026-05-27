// Keyword -> tier bias map. Positive bias = more legitimate, negative = less.
// The engine sums biases across all matched substrings, so ±1 keyword point
// translates to roughly ±1 tier of shift from the Tier 3 neutral baseline.
//
// Multi-word keys are matched as substrings against the normalized excuse text.
export const EXCUSE_KEYWORDS: Readonly<Record<string, number>> = {
  // Strong "the course did this to me" excuses -> Tier 1 territory
  'spike mark': 2,
  'pitch mark': 2,
  'ball mark': 2,
  'unrepaired divot': 2,
  'aerated greens': 2,
  'aeration': 2,
  'plugged ball': 2,
  'embedded ball': 2,
  'sand in line': 1,
  'sprinkler head': 2,
  'cart path': 1,
  'tree root': 1,
  'lightning': 2,
  'grain': 1,
  'mud ball': 1,
  'wet greens': 1,
  'rain': 1,
  'frost': 1,
  'sun in my eyes': 1,
  'sunset': 1,

  // Weather / surface excuses -> Tier 2 territory
  'wind': 1,
  'gust': 1,
  'breeze': 0,
  'cold': 0,
  'hot': 0,
  'humid': 0,
  'slope': 0,
  'mower lines': 0,
  'green speed': 0,
  'stimp': 0,
  'fast green': 0,
  'slow green': 0,

  // Neutral cope -> Tier 3 territory
  'distracted': 0,
  'phone': 0,
  'noise': 0,
  'cough': 0,
  'sneeze': 0,
  'shadow': 0,
  'bird': 0,
  'plane': 0,
  'cart': 0,

  // Reaching too far -> Tier 4 territory
  'partner blinked': -2,
  'they breathed': -2,
  'too quiet': -2,
  'energy was off': -2,
  'aura': -2,
  'vibes': -2,
  'mercury retrograde': -2,
  'stars': -1,
  'wrong ball': -1,
  'new putter': -1,
  'old putter': -1,
  'cheap ball': -1,

  // Just bad at golf -> Tier 5 territory
  'yanked': -2,
  'pushed': -1,
  'pulled': -1,
  'choked': -2,
  'yips': -2,
  'decel': -1,
  'jabbed': -1,
  'gagged': -2,
  'shanked': -2,
};

// Phrases that trigger the honesty bonus (+1 legitimacy tier).
// Intentionally NOT in EXCUSE_KEYWORDS so honesty isn't double-counted as
// a negative bias against itself.
export const HONESTY_PHRASES: readonly string[] = [
  'i chunked it',
  'i peeked',
  'i deserved that',
  'my fault',
  "i'm bad",
  'im bad',
  'i suck',
  'on me',
  'just missed it',
];

// Phrases that count as "weather excuses" for the sunny-day penalty.
export const WEATHER_PHRASES: readonly string[] = [
  'wind',
  'gust',
  'breeze',
  'rain',
  'cold',
  'hot',
  'humid',
  'sun',
  'frost',
];
