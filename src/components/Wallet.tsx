import { useStore, getBalance, getLedgerForMember } from '@/lib/store';
import { Coins, Wallet as WalletIcon } from 'lucide-react';
import { formatDateTime } from '@/lib/format';

const typeBadge: Record<string, string> = {
  Initial: 'bg-emerald-100 text-emerald-800',
  Booking: 'bg-rose-100 text-rose-800',
  Refund: 'bg-sky-100 text-sky-800',
  Earning: 'bg-amber-100 text-amber-800',
};

export function Wallet() {
  const { state } = useStore();
  const activeId = state.activeMemberId;
  const balance = getBalance(state, activeId);
  const entries = getLedgerForMember(state, activeId);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 p-6 text-white shadow-lg sm:p-8">
        <div className="flex items-center gap-3">
          <WalletIcon className="h-8 w-8" />
          <div>
            <p className="text-sm font-medium text-amber-100">Credit Wallet</p>
            <p className="text-4xl font-bold">{balance}</p>
            <p className="text-sm text-amber-100">available credits</p>
          </div>
        </div>
        <p className="mt-4 rounded-lg bg-white/15 px-3 py-2 text-xs text-amber-50 ring-1 ring-white/30">
          Your balance always equals the sum of every entry in your ledger below — every
          booking, refund, and earning is recorded here.
        </p>
      </div>

      <h3 className="mt-8 text-lg font-bold text-slate-900">Ledger History</h3>
      {entries.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center text-slate-500">
          No ledger entries yet.
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-semibold">Date / Time</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Session / Offer</th>
                <th className="px-4 py-3 font-semibold">Booking ID</th>
                <th className="px-4 py-3 text-right font-semibold">Credit Change</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-4 py-3 text-slate-600">{formatDateTime(e.dateTime)}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${typeBadge[e.type] ?? 'bg-slate-100 text-slate-700'}`}>
                      {e.type}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-800">{e.description}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{e.bookingId ?? '—'}</td>
                  <td className={`px-4 py-3 text-right font-bold ${e.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {e.amount >= 0 ? `+${e.amount}` : e.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 flex items-center justify-end gap-2 text-sm text-slate-500">
        <Coins className="h-4 w-4 text-amber-500" />
        Sum of ledger: <span className="font-bold text-slate-800">{balance}</span> credits
      </div>
    </div>
  );
}
