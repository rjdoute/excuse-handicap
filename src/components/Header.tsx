import type { Tab } from '../store';

const TABS: Array<{ id: Tab; label: string }> = [
  { id: 'round', label: 'Round' },
  { id: 'summary', label: 'Summary' },
  { id: 'history', label: 'History' },
];

export function Header({ tab, onTab }: { tab: Tab; onTab: (t: Tab) => void }) {
  return (
    <header className="sticky top-0 z-20 border-b border-fairway-200/70 bg-scorecard/85 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <span aria-hidden className="text-2xl">⛳</span>
          <div className="leading-tight">
            <div className="font-display text-lg font-bold text-fairway-800">Excuse Handicap</div>
            <div className="text-[11px] uppercase tracking-wider text-fairway-600">
              putts you definitely would have made
            </div>
          </div>
        </div>
        <nav aria-label="Primary" className="flex gap-1 rounded-xl bg-fairway-50 p-1">
          {TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTab(t.id)}
                aria-pressed={active}
                className={
                  'rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors ' +
                  (active
                    ? 'bg-white text-fairway-800 shadow-sm'
                    : 'text-fairway-600 hover:text-fairway-800')
                }
              >
                {t.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
