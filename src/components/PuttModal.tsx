import { useEffect, useRef, useState } from 'react';
import type { MissDirection } from '../types';
import { rateExcuse } from '../lib/engine';
import { TierBadge } from './TierBadge';

const DIRECTIONS: MissDirection[] = ['left', 'right', 'short', 'long', 'lip-out'];

export interface PuttDraft {
  hole: number;
  distanceFt: number | null;
  direction: MissDirection | null;
  excuse: string;
}

export function PuttModal({
  open,
  defaultHole,
  date,
  onSubmit,
  onClose,
}: {
  open: boolean;
  defaultHole: number;
  date: string;
  onSubmit: (draft: PuttDraft) => void;
  onClose: () => void;
}) {
  const [hole, setHole] = useState(defaultHole);
  const [distance, setDistance] = useState<string>('');
  const [direction, setDirection] = useState<MissDirection | ''>('');
  const [excuse, setExcuse] = useState('');
  const excuseRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!open) return;
    setHole(defaultHole);
    setDistance('');
    setDirection('');
    setExcuse('');
    setTimeout(() => excuseRef.current?.focus(), 30);
  }, [open, defaultHole]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const distanceNum = distance === '' ? null : Number(distance);
  const distanceValid = distanceNum === null || (Number.isFinite(distanceNum) && distanceNum >= 0);
  const preview =
    excuse.trim().length > 0
      ? rateExcuse({ excuse, distanceFt: distanceNum, date })
      : null;

  const canSubmit = excuse.trim().length > 0 && distanceValid;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    onSubmit({
      hole,
      distanceFt: distanceNum,
      direction: direction === '' ? null : direction,
      excuse: excuse.trim(),
    });
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Log a missed putt"
      className="fixed inset-0 z-30 flex items-end justify-center bg-fairway-900/40 px-3 py-4 sm:items-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl bg-scorecard p-5 shadow-xl ring-1 ring-fairway-200"
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-fairway-800">Log a missed putt</h2>
          <button type="button" onClick={onClose} className="btn-ghost px-2 py-1" aria-label="Close">
            ✕
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="field-label" htmlFor="hole">Hole</label>
            <input
              id="hole"
              type="number"
              min={1}
              max={18}
              value={hole}
              onChange={(e) => setHole(Math.max(1, Math.min(18, Number(e.target.value) || 1)))}
              className="field-input"
            />
          </div>
          <div>
            <label className="field-label" htmlFor="distance">Distance (ft)</label>
            <input
              id="distance"
              type="number"
              inputMode="numeric"
              min={0}
              max={120}
              placeholder="optional"
              value={distance}
              onChange={(e) => setDistance(e.target.value)}
              className="field-input"
            />
          </div>
        </div>

        <div className="mt-3">
          <span className="field-label">Miss direction</span>
          <div className="flex flex-wrap gap-1.5">
            {DIRECTIONS.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDirection(direction === d ? '' : d)}
                className={
                  'rounded-full border px-3 py-1 text-xs font-semibold capitalize ' +
                  (direction === d
                    ? 'border-fairway-500 bg-fairway-600 text-white'
                    : 'border-fairway-200 bg-white text-fairway-700 hover:bg-fairway-50')
                }
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-3">
          <label className="field-label" htmlFor="excuse">Excuse <span className="text-bogey">*</span></label>
          <textarea
            id="excuse"
            ref={excuseRef}
            value={excuse}
            onChange={(e) => setExcuse(e.target.value.slice(0, 200))}
            placeholder="Spike mark dead on my line."
            rows={3}
            className="field-input resize-none"
          />
          <div className="mt-1 flex items-center justify-between text-xs text-fairway-600">
            <span>{excuse.length}/200</span>
            {preview ? (
              <span className="flex items-center gap-2">
                <TierBadge tier={preview.tier} />
                <span className="italic text-fairway-700 max-w-[180px] truncate">
                  “{preview.verdict}”
                </span>
              </span>
            ) : (
              <span>Type an excuse to see a live rating.</span>
            )}
          </div>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-ghost">Cancel</button>
          <button type="submit" disabled={!canSubmit} className="btn-primary">
            Log it
          </button>
        </div>
      </form>
    </div>
  );
}
