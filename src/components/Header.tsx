import { ConnectButton, useAiConnect } from '@tensorpass/aiconnect-react';
import type { Tab } from '../App.tsx';

export function ConnectionBadge() {
  const { state } = useAiConnect();
  if (state.status === 'connected') {
    return (
      <span className="account" title="Your answers run on this account">
        <span className="account-dot" aria-hidden="true" />
        On your {state.providerName}{state.model ? ` (${state.model})` : ''}
      </span>
    );
  }
  if (state.status === 'noWallet' && state.free?.left) {
    return <span className="account">{state.free.left} free answers left</span>;
  }
  return null;
}

export function Header({ tab }: { tab: Tab }) {
  const link = (to: Tab, label: string) => (
    <a href={`#${to}`} className="nav-link" aria-current={tab === to ? 'page' : undefined}>{label}</a>
  );
  return (
    <header className="masthead">
      <a className="wordmark" href="#review" aria-label="FinePrint, home">
        Fine<span>Print</span>
        <svg className="wordmark-stroke" viewBox="0 0 120 12" aria-hidden="true" preserveAspectRatio="none">
          <path d="M2 8 C 30 3, 70 11, 118 4" />
        </svg>
      </a>
      <nav className="nav" aria-label="Pages">
        {link('review', 'Review')}
        {link('benchmark', 'Benchmark your AI')}
        {link('about', 'How it works')}
      </nav>
      <div className="masthead-end">
        <ConnectionBadge />
        <ConnectButton className="connect" />
      </div>
    </header>
  );
}
