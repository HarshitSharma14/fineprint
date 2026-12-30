import { useEffect, useState } from 'react';
import { Header } from './components/Header.tsx';
import { ReviewPage } from './components/ReviewPage.tsx';
import { BenchmarkPage } from './components/BenchmarkPage.tsx';
import { AboutPage } from './components/AboutPage.tsx';
import { EXAMPLE_FLAGS } from './data/example.ts';
import { store } from './reviewContext.ts';

export type Tab = 'review' | 'benchmark' | 'about';
const TABS: Tab[] = ['review', 'benchmark', 'about'];

// The address #example opens the review with the hand-written example marks, as a link to show the app.
if (location.hash === '#example') {
  store.showExample(EXAMPLE_FLAGS);
}

function tabOfHash(): Tab {
  const wanted = location.hash.replace('#', '') as Tab;
  return TABS.includes(wanted) ? wanted : 'review';
}

export function App() {
  const [tab, setTab] = useState<Tab>(tabOfHash);
  useEffect(() => {
    const follow = () => setTab(tabOfHash());
    addEventListener('hashchange', follow);
    return () => removeEventListener('hashchange', follow);
  }, []);
  return (
    <div className="app">
      <Header tab={tab} />
      <main>
        {/* The review stays mounted, so its chat and its board survive a look at the benchmark. */}
        <div hidden={tab !== 'review'}><ReviewPage /></div>
        {tab === 'benchmark' ? <BenchmarkPage /> : null}
        {tab === 'about' ? <AboutPage /> : null}
      </main>
    </div>
  );
}
