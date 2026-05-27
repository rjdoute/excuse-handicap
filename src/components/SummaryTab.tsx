import { useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { selectActiveRound, selectExcuseHandicap, useStore } from '../store';
import { TierBadge } from './TierBadge';
import { roundVerdict } from '../lib/engine';

export function SummaryTab() {
  const round = useStore(selectActiveRound);
  const setTab = useStore((s) => s.setTab);
  const cardRef = useRef<HTMLDivElement>(null);
  const [copying, setCopying] = useState(false);
  const [copyMsg, setCopyMsg] = useState<string | null>(null);

  const excuseHandicap = useMemo(() => selectExcuseHandicap(round), [round]);

  if (!round) {
    return (
      <div className="card p-6 text-center">
        <p className="text-fairway-700">No active round to summarize.</p>
        <button className="btn-primary mt-3" onClick={() => setTab('round')}>
          Start a round
        </button>
      </div>
    );
  }

  const top = round.missedPutts
    .slice()
    .sort((a, b) => b.rating.strokeCredit - a.rating.strokeCredit)
    .slice(0, 3);
  const adjusted = round.actualScore !== null ? round.actualScore - excuseHandicap : null;
  const verdict = roundVerdict(excuseHandicap, round.missedPutts.length);

  async function copyAsImage() {
    if (!cardRef.current) return;
    setCopying(true);
    setCopyMsg(null);
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#fdfaf2',
      });
      const blob = await (await fetch(dataUrl)).blob();
      const clipboard = navigator.clipboard as Clipboard & {
        write?: (items: ClipboardItem[]) => Promise<void>;
      };
      if (typeof ClipboardItem !== 'undefined' && clipboard.write) {
        await clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopyMsg('Copied to clipboard.');
      } else {
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = 'excuse-handicap.png';
        a.click();
        setCopyMsg('Downloaded as PNG.');
      }
    } catch (err) {
      console.error(err);
      setCopyMsg("Couldn't copy. Screenshot it the old way.");
    } finally {
      setCopying(false);
    }
  }

  return (
    <div className="space-y-4">
      <div
        ref={cardRef}
        className="card overflow-hidden bg-gradient-to-br from-white to-sand-50 p-6"
      >
        <div className="flex items-center justify-between text-xs uppercase tracking-widest text-fairway-600">
          <span>{round.course}</span>
          <span>{new Date(round.startedAt).toLocaleDateString()}</span>
        </div>

        <div className="mt-3">
          <div className="text-xs uppercase tracking-wide text-fairway-700">Excuse handicap</div>
          <div className="font-display text-6xl font-extrabold leading-none text-fairway-800">
            -{excuseHandicap.toFixed(2)}
          </div>
        </div>

        {round.actualScore !== null && adjusted !== null && (
          <p className="mt-3 text-fairway-800">
            You shot <span className="font-bold">{round.actualScore}</span>. With excuses
            applied, you really shot a <span className="font-bold">{adjusted.toFixed(2)}</span>.
          </p>
        )}

        <p className="mt-3 italic text-fairway-700">“{verdict}”</p>

        <div className="mt-5">
          <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-fairway-700">
            Top excuses
          </div>
          {top.length === 0 ? (
            <p className="text-sm text-fairway-600">No excuses logged this round.</p>
          ) : (
            <ol className="space-y-2">
              {top.map((p, i) => (
                <li key={p.id} className="flex items-start gap-2">
                  <span className="mt-0.5 font-display text-lg font-bold text-fairway-800">
                    {i + 1}.
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-fairway-900">“{p.excuse}”</p>
                    <div className="mt-0.5 flex items-center gap-2 text-xs text-fairway-600">
                      <TierBadge tier={p.rating.tier} />
                      <span>Hole {p.hole} · +{p.rating.strokeCredit.toFixed(2)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>

        <div className="mt-6 flex items-center justify-between text-[10px] uppercase tracking-widest text-fairway-500">
          <span>excuse-handicap</span>
          <span>⛳ no APIs were harmed</span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button className="btn-primary" onClick={copyAsImage} disabled={copying}>
          {copying ? 'Working…' : 'Copy as image'}
        </button>
        <button className="btn-secondary" onClick={() => setTab('round')}>
          Back to round
        </button>
        {copyMsg && <span className="self-center text-sm text-fairway-700">{copyMsg}</span>}
      </div>
    </div>
  );
}
