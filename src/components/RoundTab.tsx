import { useMemo, useState } from 'react';
import { selectActiveRound, selectExcuseHandicap, useStore } from '../store';
import { COURSES } from '../data/courses';
import { PuttModal, type PuttDraft } from './PuttModal';
import { TierBadge } from './TierBadge';

export function RoundTab() {
  const round = useStore(selectActiveRound);
  const startRound = useStore((s) => s.startRound);
  const setActualScore = useStore((s) => s.setActualScore);
  const logMissedPutt = useStore((s) => s.logMissedPutt);
  const removeMissedPutt = useStore((s) => s.removeMissedPutt);
  const finishRound = useStore((s) => s.finishRound);

  const [modalOpen, setModalOpen] = useState(false);

  const excuseHandicap = useMemo(() => selectExcuseHandicap(round), [round]);

  if (!round) return <NoActiveRound onStart={(course, holes) => startRound(course, holes)} />;

  const date = round.startedAt.slice(0, 10);
  const lastHole = round.missedPutts.at(-1)?.hole ?? 1;

  return (
    <div className="space-y-4">
      <section className="card p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="font-display text-xl font-bold text-fairway-900">{round.course}</div>
            <div className="text-sm text-fairway-700">
              {round.holes} holes · started {new Date(round.startedAt).toLocaleDateString()}
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs uppercase tracking-wide text-fairway-600">Excuse handicap</div>
            <div className="font-display text-3xl font-extrabold text-fairway-800">
              -{excuseHandicap.toFixed(2)}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-3">
          <div className="grow">
            <label className="field-label" htmlFor="score">Score you actually shot</label>
            <input
              id="score"
              type="number"
              inputMode="numeric"
              min={0}
              max={250}
              placeholder="e.g. 92"
              value={round.actualScore ?? ''}
              onChange={(e) => {
                const v = e.target.value;
                setActualScore(round.id, v === '' ? null : Number(v));
              }}
              className="field-input max-w-[160px]"
            />
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="btn-primary"
          >
            + Missed a putt
          </button>
          <button
            type="button"
            onClick={() => finishRound(round.id)}
            className="btn-secondary"
            disabled={round.missedPutts.length === 0}
          >
            Finish round
          </button>
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="font-display text-lg font-bold text-fairway-800">Missed putts</h3>
        {round.missedPutts.length === 0 ? (
          <div className="card p-6 text-center text-fairway-700">
            <p className="font-semibold">No missed putts logged yet.</p>
            <p className="text-sm text-fairway-600">
              Statistically improbable. Suspicious, even.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {round.missedPutts
              .slice()
              .reverse()
              .map((p) => (
                <li key={p.id} className="card p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-sm text-fairway-700">
                        <span className="font-semibold text-fairway-900">Hole {p.hole}</span>
                        {p.distanceFt !== null && <span>· {p.distanceFt} ft</span>}
                        {p.direction && <span>· {p.direction}</span>}
                      </div>
                      <p className="mt-1 text-fairway-900">“{p.excuse}”</p>
                      <p className="mt-1 text-sm italic text-fairway-600">{p.rating.verdict}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <TierBadge tier={p.rating.tier} />
                      <span className="text-xs text-fairway-600">
                        +{p.rating.strokeCredit.toFixed(2)} credit
                      </span>
                      <button
                        type="button"
                        onClick={() => removeMissedPutt(round.id, p.id)}
                        className="text-xs text-fairway-500 hover:text-bogey"
                      >
                        remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
          </ul>
        )}
      </section>

      <PuttModal
        open={modalOpen}
        defaultHole={Math.min(round.holes, lastHole)}
        date={date}
        onClose={() => setModalOpen(false)}
        onSubmit={(d: PuttDraft) => {
          logMissedPutt(round.id, d);
          setModalOpen(false);
        }}
      />
    </div>
  );
}

function NoActiveRound({ onStart }: { onStart: (course: string, holes: 9 | 18) => void }) {
  const [course, setCourse] = useState('');
  const [holes, setHoles] = useState<9 | 18>(18);
  return (
    <div className="card p-6">
      <h2 className="font-display text-xl font-bold text-fairway-900">Start a round</h2>
      <p className="mt-1 text-sm text-fairway-700">
        Everything is local. There is no server. There is no escape.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="course-name" className="field-label">Course</label>
          <input
            id="course-name"
            list="course-suggestions"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
            placeholder={COURSES[0]}
            className="field-input"
          />
          <datalist id="course-suggestions">
            {COURSES.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>
        <div>
          <span className="field-label">Holes</span>
          <div className="flex gap-2">
            {([9, 18] as const).map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => setHoles(h)}
                className={
                  'flex-1 rounded-xl border px-3 py-2 font-semibold ' +
                  (holes === h
                    ? 'border-fairway-500 bg-fairway-600 text-white'
                    : 'border-fairway-200 bg-white text-fairway-800 hover:bg-fairway-50')
                }
              >
                {h}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={() => onStart(course.trim(), holes)}
          className="btn-primary"
        >
          Tee off
        </button>
      </div>
    </div>
  );
}
