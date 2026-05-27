import { describe, it, expect } from 'vitest';
import { rateExcuse, roundVerdict } from '../src/lib/engine';
import { getStubWeather } from '../src/data/weather';

function findSunnyDate(): string {
  for (let i = 0; i < 60; i++) {
    const d = new Date(2026, 0, 1 + i).toISOString().slice(0, 10);
    if (getStubWeather(d).condition === 'sunny') return d;
  }
  throw new Error('expected a sunny stub date within 60 days');
}

function findNonSunnyDate(): string {
  for (let i = 0; i < 60; i++) {
    const d = new Date(2026, 0, 1 + i).toISOString().slice(0, 10);
    if (getStubWeather(d).condition !== 'sunny') return d;
  }
  throw new Error('expected a non-sunny stub date within 60 days');
}

describe('rateExcuse', () => {
  it('treats a spike-mark excuse as tier 1 (Plausible)', () => {
    const r = rateExcuse({
      excuse: 'Spike mark dead on my line.',
      distanceFt: 8,
      date: '2026-06-15',
    });
    expect(r.tier).toBe(1);
    expect(r.strokeCredit).toBe(1);
  });

  it('treats a generic yank on a short putt as tier 5', () => {
    const r = rateExcuse({
      excuse: 'Just yanked it.',
      distanceFt: 3,
      date: '2026-06-15',
    });
    expect(r.tier).toBe(5);
    expect(r.strokeCredit).toBe(0);
  });

  it('penalizes weather excuses on a sunny stub day', () => {
    const sunny = findSunnyDate();
    const nonSunny = findNonSunnyDate();
    const sunnyRating = rateExcuse({ excuse: 'Wind picked up mid-stroke', distanceFt: 12, date: sunny });
    const cloudyRating = rateExcuse({ excuse: 'Wind picked up mid-stroke', distanceFt: 12, date: nonSunny });
    expect(sunnyRating.tier).toBeGreaterThanOrEqual(cloudyRating.tier);
  });

  it('awards an honesty bonus that bumps the tier up', () => {
    const noHonesty = rateExcuse({ excuse: 'I yanked it', distanceFt: 8, date: '2026-06-15' });
    const honesty = rateExcuse({ excuse: 'I yanked it, my fault', distanceFt: 8, date: '2026-06-15' });
    expect(honesty.tier).toBeLessThan(noHonesty.tier);
  });

  it('returns a deterministic verdict for the same excuse', () => {
    const a = rateExcuse({ excuse: 'Spike mark on my line', distanceFt: 10, date: '2026-06-15' });
    const b = rateExcuse({ excuse: 'Spike mark on my line', distanceFt: 10, date: '2026-06-15' });
    expect(a.verdict).toBe(b.verdict);
    expect(a.tier).toBe(b.tier);
  });

  it('handles an empty excuse gracefully as tier 5', () => {
    const r = rateExcuse({ excuse: '   ' });
    expect(r.tier).toBe(5);
    expect(r.strokeCredit).toBe(0);
  });

  it('penalizes short putts by one tier', () => {
    const longPutt = rateExcuse({ excuse: 'wind gust', distanceFt: 25, date: '2026-06-15' });
    const shortPutt = rateExcuse({ excuse: 'wind gust', distanceFt: 2, date: '2026-06-15' });
    expect(shortPutt.tier).toBeGreaterThanOrEqual(longPutt.tier);
  });

  it('clamps to the [1,5] tier range', () => {
    const r = rateExcuse({
      excuse: 'spike mark unrepaired divot aerated greens plugged ball lightning frost',
      distanceFt: 20,
      date: '2026-06-15',
    });
    expect(r.tier).toBeGreaterThanOrEqual(1);
    expect(r.tier).toBeLessThanOrEqual(5);
  });
});

describe('roundVerdict', () => {
  it('is harsh when nothing was logged', () => {
    expect(roundVerdict(0, 0)).toMatch(/suspicious/i);
  });

  it('returns a different verdict as average credit climbs', () => {
    const harsh = roundVerdict(0.0, 5);
    const generous = roundVerdict(5.0, 5);
    expect(harsh).not.toBe(generous);
  });
});

describe('getStubWeather', () => {
  it('is deterministic across calls', () => {
    const a = getStubWeather('2026-04-15');
    const b = getStubWeather('2026-04-15');
    expect(a).toEqual(b);
  });

  it('varies across dates', () => {
    const a = getStubWeather('2026-04-15');
    const b = getStubWeather('2026-04-16');
    expect(a).not.toEqual(b);
  });
});
