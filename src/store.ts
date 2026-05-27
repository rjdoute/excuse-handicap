import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { MissDirection, MissedPutt, Round } from './types';
import { rateExcuse } from './lib/engine';
import seedRoundJson from './data/seedRound.json';
import { COURSES } from './data/courses';

const STORAGE_KEY = 'excuse-handicap:v1';

export type Tab = 'round' | 'summary' | 'history';

interface State {
  activeRoundId: string | null;
  rounds: Record<string, Round>;
  tab: Tab;
}

interface Actions {
  setTab: (tab: Tab) => void;
  startRound: (course: string, holes: 9 | 18) => string;
  setActualScore: (roundId: string, score: number | null) => void;
  finishRound: (roundId: string) => void;
  resumeRound: (roundId: string) => void;
  logMissedPutt: (
    roundId: string,
    putt: { hole: number; distanceFt: number | null; direction: MissDirection | null; excuse: string },
  ) => void;
  removeMissedPutt: (roundId: string, puttId: string) => void;
  deleteRound: (roundId: string) => void;
  clearAll: () => void;
}

export type StoreState = State & Actions;

function genId(): string {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function buildSeedRound(): Round {
  const id = 'seed-' + genId();
  const startedAt = new Date().toISOString();
  const date = startedAt.slice(0, 10);
  const seed = seedRoundJson as {
    course: string;
    holes: 9 | 18;
    actualScore: number;
    missedPutts: Array<{
      hole: number;
      distanceFt: number | null;
      direction: MissDirection | null;
      excuse: string;
    }>;
  };
  const missedPutts: MissedPutt[] = seed.missedPutts.map((p) => ({
    id: genId(),
    hole: p.hole,
    distanceFt: p.distanceFt,
    direction: p.direction,
    excuse: p.excuse,
    rating: rateExcuse({ excuse: p.excuse, distanceFt: p.distanceFt, date }),
    createdAt: startedAt,
  }));
  return {
    id,
    startedAt,
    finishedAt: null,
    course: seed.course,
    holes: seed.holes,
    actualScore: seed.actualScore,
    missedPutts,
  };
}

const initialState: State = (() => {
  const seed = buildSeedRound();
  return {
    activeRoundId: seed.id,
    rounds: { [seed.id]: seed },
    tab: 'round',
  };
})();

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      ...initialState,
      setTab: (tab) => set({ tab }),
      startRound: (course, holes) => {
        const id = genId();
        const startedAt = new Date().toISOString();
        const round: Round = {
          id,
          startedAt,
          finishedAt: null,
          course: course || COURSES[Math.floor(Math.random() * COURSES.length)]!,
          holes,
          actualScore: null,
          missedPutts: [],
        };
        set((s) => ({
          rounds: { ...s.rounds, [id]: round },
          activeRoundId: id,
          tab: 'round',
        }));
        return id;
      },
      setActualScore: (roundId, score) =>
        set((s) => {
          const r = s.rounds[roundId];
          if (!r) return s;
          return { rounds: { ...s.rounds, [roundId]: { ...r, actualScore: score } } };
        }),
      finishRound: (roundId) =>
        set((s) => {
          const r = s.rounds[roundId];
          if (!r) return s;
          return {
            rounds: {
              ...s.rounds,
              [roundId]: { ...r, finishedAt: new Date().toISOString() },
            },
            tab: 'summary',
          };
        }),
      resumeRound: (roundId) =>
        set((s) => {
          if (!s.rounds[roundId]) return s;
          return { activeRoundId: roundId, tab: 'round' };
        }),
      logMissedPutt: (roundId, putt) =>
        set((s) => {
          const r = s.rounds[roundId];
          if (!r) return s;
          const date = r.startedAt.slice(0, 10);
          const id = genId();
          const newPutt: MissedPutt = {
            id,
            hole: putt.hole,
            distanceFt: putt.distanceFt,
            direction: putt.direction,
            excuse: putt.excuse,
            rating: rateExcuse({ excuse: putt.excuse, distanceFt: putt.distanceFt, date }),
            createdAt: new Date().toISOString(),
          };
          return {
            rounds: {
              ...s.rounds,
              [roundId]: { ...r, missedPutts: [...r.missedPutts, newPutt] },
            },
          };
        }),
      removeMissedPutt: (roundId, puttId) =>
        set((s) => {
          const r = s.rounds[roundId];
          if (!r) return s;
          return {
            rounds: {
              ...s.rounds,
              [roundId]: {
                ...r,
                missedPutts: r.missedPutts.filter((p) => p.id !== puttId),
              },
            },
          };
        }),
      deleteRound: (roundId) =>
        set((s) => {
          const next = { ...s.rounds };
          delete next[roundId];
          const nextActive = s.activeRoundId === roundId ? null : s.activeRoundId;
          return { rounds: next, activeRoundId: nextActive };
        }),
      clearAll: () => set({ rounds: {}, activeRoundId: null, tab: 'round' }),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);

export function selectActiveRound(s: StoreState): Round | null {
  if (!s.activeRoundId) return null;
  return s.rounds[s.activeRoundId] ?? null;
}

export function selectExcuseHandicap(round: Round | null): number {
  if (!round) return 0;
  return round.missedPutts.reduce((sum, p) => sum + p.rating.strokeCredit, 0);
}
