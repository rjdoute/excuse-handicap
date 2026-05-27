import type { StubWeather } from '../types';
import { mulberry32, hashString } from '../lib/rng';

const CONDITIONS: StubWeather['condition'][] = ['sunny', 'cloudy', 'windy', 'rainy'];

// Deterministic, seedable, totally fake weather. Same date in -> same weather out.
// This stands in for any external weather API; the spec forbids network calls.
export function getStubWeather(date: string): StubWeather {
  const seed = hashString(`weather:${date}`);
  const rand = mulberry32(seed);

  const condition = CONDITIONS[Math.floor(rand() * CONDITIONS.length)]!;
  const tempF = Math.round(48 + rand() * 44);
  const windMph = Math.round(rand() * (condition === 'windy' ? 22 : 10));

  return { date, condition, tempF, windMph };
}
