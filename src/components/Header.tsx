import { useStore } from '@/lib/store';
import { resetDemoData } from '@/lib/store';
import { Coins, RotateCcw, Users } from 'lucide-react';
import { getBalance } from '@/lib/store';

export function Header({
  activeTab,
  onTabChange,
}: {
  activeTab: string;
  onTabChange: (tab: string) => void;
}) {
  const { state, dispatch } = useStore();
  const active = state.members.find((m) => m.id === state.activeMemberId)!;
  const balance = getBalance(state, active.id);

  const tabs = ['Marketplace', 'Credit Wallet', 'My Sessions', 'Mentor Desk'];

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-center gap-3 py-3">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight text-slate-900">SkillSwap</h1>
              <p className="text-xs text-slate-500">Peer Skill Exchange &amp; Time-Credit Platform</p>
            </div>
          </div>

          <div className="ml-auto flex flex-wrap items-center gap-2">
            <div className="hidden rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-800 sm:block">
              Roll Number: 2601030133
            </div>
            <div className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-semibold text-amber-800 ring-1 ring-amber-200">
              <Coins className="h-4 w-4" />
              {balance} credits
            </div>
            <div className="flex items-center gap-1.5">
              <Users className="h-4 w-4 text-slate-500" />
              <select
                value={state.activeMemberId}
                onChange={(e) => dispatch({ type: 'SET_ACTIVE_MEMBER', memberId: e.target.value })}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-medium text-slate-800 focus:border-emerald-500 focus:outline-none"
                aria-label="Active member"
              >
                {state.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => {
                if (confirm('Reset all demo data back to the original seed?')) {
                  resetDemoData();
                  window.location.reload();
                }
              }}
              className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4" />
              Reset Demo Data
            </button>
          </div>
        </div>

        <nav className="flex gap-1 overflow-x-auto pb-1">
          {tabs.map((t) => (
            <button
              key={t}
              onClick={() => onTabChange(t)}
              className={`whitespace-nowrap rounded-t-lg px-4 py-2 text-sm font-medium transition ${
                activeTab === t
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}

export function HeroBanner() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6">
      <div className="rounded-2xl bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-600 p-6 text-white shadow-lg sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-emerald-100">
          SkillSwap Demo
        </p>
        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
          Trade skills, earn time credits.
        </h2>
        <p className="mt-2 max-w-2xl text-sm text-emerald-50 sm:text-base">
          Learn from peers, mentor others, and grow a community currency of time
          credits. Every member starts with a 10-credit welcome bonus.
        </p>
        <div className="mt-4 inline-block rounded-lg bg-white/15 px-4 py-2 text-sm font-bold ring-1 ring-white/30">
          Roll Number: 2601030133
        </div>
      </div>
    </div>
  );
}
