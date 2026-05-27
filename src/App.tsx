import { useEffect } from 'react';
import { Header } from './components/Header';
import { RoundTab } from './components/RoundTab';
import { SummaryTab } from './components/SummaryTab';
import { HistoryTab } from './components/HistoryTab';
import { useStore, type Tab } from './store';

const VALID_TABS: Tab[] = ['round', 'summary', 'history'];

function hashToTab(): Tab | null {
  const raw = window.location.hash.replace(/^#/, '');
  return VALID_TABS.includes(raw as Tab) ? (raw as Tab) : null;
}

export function App() {
  const tab = useStore((s) => s.tab);
  const setTab = useStore((s) => s.setTab);

  useEffect(() => {
    const fromHash = hashToTab();
    if (fromHash) setTab(fromHash);
    function onHash() {
      const t = hashToTab();
      if (t) setTab(t);
    }
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [setTab]);

  useEffect(() => {
    if (window.location.hash.replace(/^#/, '') !== tab) {
      window.history.replaceState(null, '', `#${tab}`);
    }
  }, [tab]);

  return (
    <div className="min-h-full pb-12">
      <Header tab={tab} onTab={setTab} />
      <main className="mx-auto max-w-3xl px-4 py-5">
        {tab === 'round' && <RoundTab />}
        {tab === 'summary' && <SummaryTab />}
        {tab === 'history' && <HistoryTab />}
      </main>
      <footer className="mx-auto max-w-3xl px-4 pb-8 text-center text-xs text-fairway-600">
        Built locally. No APIs. <a className="underline" href="./prd.md">PRD</a>.
      </footer>
    </div>
  );
}
