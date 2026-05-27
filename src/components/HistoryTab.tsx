import { useState } from 'react';
import { selectExcuseHandicap, useStore } from '../store';

export function HistoryTab() {
  const rounds = useStore((s) => s.rounds);
  const activeId = useStore((s) => s.activeRoundId);
  const resumeRound = useStore((s) => s.resumeRound);
  const deleteRound = useStore((s) => s.deleteRound);
  const clearAll = useStore((s) => s.clearAll);
  const [confirmClear, setConfirmClear] = useState(false);

  const list = Object.values(rounds).sort(
    (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime(),
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-bold text-fairway-900">History</h2>
        {list.length > 0 && (
          confirmClear ? (
            <div className="flex items-center gap-2">
              <span className="text-sm text-fairway-700">Really clear all rounds?</span>
              <button
                className="btn-danger"
                onClick={() => {
                  clearAll();
                  setConfirmClear(false);
                }}
              >
                Yes, clear
              </button>
              <button className="btn-ghost" onClick={() => setConfirmClear(false)}>
                Cancel
              </button>
            </div>
          ) : (
            <button className="btn-ghost text-bogey" onClick={() => setConfirmClear(true)}>
              Clear all data
            </button>
          )
        )}
      </div>

      {list.length === 0 ? (
        <div className="card p-6 text-center text-fairway-700">
          <p className="font-semibold">No rounds yet.</p>
          <p className="text-sm text-fairway-600">
            Go play badly and we'll log the reasons.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {list.map((r) => {
            const eh = selectExcuseHandicap(r);
            const isActive = r.id === activeId;
            return (
              <li key={r.id} className="card flex items-center justify-between gap-3 p-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-fairway-900">{r.course}</span>
                    {isActive && (
                      <span className="pill bg-fairway-100 text-fairway-700">active</span>
                    )}
                    {r.finishedAt && (
                      <span className="pill bg-sand-100 text-sand-700">finished</span>
                    )}
                  </div>
                  <div className="text-xs text-fairway-600">
                    {new Date(r.startedAt).toLocaleString()} · {r.holes} holes ·{' '}
                    {r.missedPutts.length} missed putts
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-[10px] uppercase tracking-wide text-fairway-600">
                      Excuse hcp
                    </div>
                    <div className="font-display text-lg font-bold text-fairway-800">
                      -{eh.toFixed(2)}
                    </div>
                  </div>
                  {!isActive && (
                    <button
                      className="btn-secondary px-3 py-1.5 text-sm"
                      onClick={() => resumeRound(r.id)}
                    >
                      Resume
                    </button>
                  )}
                  <button
                    className="btn-ghost px-2 py-1 text-sm text-fairway-500 hover:text-bogey"
                    onClick={() => deleteRound(r.id)}
                    aria-label={`Delete round at ${r.course}`}
                  >
                    ✕
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
