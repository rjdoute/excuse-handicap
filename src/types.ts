export type Tier = 1 | 2 | 3 | 4 | 5;

export type MissDirection = 'left' | 'right' | 'short' | 'long' | 'lip-out';

export interface ExcuseRating {
  tier: Tier;
  label: string;
  strokeCredit: number;
  verdict: string;
}

export interface MissedPutt {
  id: string;
  hole: number;
  distanceFt: number | null;
  direction: MissDirection | null;
  excuse: string;
  rating: ExcuseRating;
  createdAt: string;
}

export interface Round {
  id: string;
  startedAt: string;
  finishedAt: string | null;
  course: string;
  holes: 9 | 18;
  actualScore: number | null;
  missedPutts: MissedPutt[];
}

export interface StubWeather {
  date: string;
  condition: 'sunny' | 'cloudy' | 'windy' | 'rainy';
  tempF: number;
  windMph: number;
}
