import { useState } from 'react';
import { useStore, cancelRefund } from '@/lib/store';
import type { Session } from '@/lib/types';
import { formatDateTime } from '@/lib/format';
import { Star, XCircle, ShieldAlert } from 'lucide-react';

const statusBadge: Record<Session['status'], string> = {
  Booked: 'bg-sky-100 text-sky-800',
  Completed: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-slate-200 text-slate-600',
};

function RatingStars({
  onRate,
}: {
  onRate: (stars: number) => void;
}) {
  const [hover, setHover] = useState(0);
  const [choice, setChoice] = useState(0);

  return (
    <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
      <p className="text-xs font-semibold text-amber-900">Rate this session (once):</p>
      <div className="mt-1 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            onClick={() => setChoice(n)}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
          >
            <Star
              className={`h-6 w-6 transition ${
                n <= (hover || choice)
                  ? 'fill-amber-400 text-amber-400 scale-110'
                  : 'text-amber-300'
              }`}
            />
          </button>
        ))}
        <button
          disabled={choice === 0}
          onClick={() => choice > 0 && onRate(choice)}
          className="ml-2 rounded-lg bg-amber-500 px-3 py-1 text-xs font-semibold text-white transition hover:bg-amber-600 disabled:opacity-40"
        >
          Submit rating
        </button>
      </div>
    </div>
  );
}

export function MySessions({ onNotify }: { onNotify: (kind: 'success' | 'error' | 'info', msg: string) => void }) {
  const { state, dispatch } = useStore();
  const activeId = state.activeMemberId;

  const mine = state.sessions
    .filter((s) => s.learnerId === activeId)
    .sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());

  const handleCancel = (session: Session) => {
    const refund = cancelRefund(session);
    const ok = confirm(
      refund > 0
        ? `Cancel this session? You will receive a refund of ${refund} credit${refund === 1 ? '' : 's'}.`
        : 'Cancel this session? It is too close to the start time, so no refund is available.'
    );
    if (!ok) return;
    dispatch({ type: 'CANCEL_SESSION', sessionId: session.id });
    onNotify(
      'success',
      refund > 0
        ? `Session ${session.id} cancelled. ${refund} credit${refund === 1 ? '' : 's'} refunded to your wallet.`
        : `Session ${session.id} cancelled. It was less than 2 hours before start, so no refund was issued.`
    );
  };

  const handleRate = (session: Session, stars: number) => {
    if (session.rated) {
      onNotify('error', 'You have already rated this session. Only one rating is allowed.');
      return;
    }
    dispatch({ type: 'RATE_SESSION', sessionId: session.id, stars });
    onNotify('success', `Thanks! You rated "${session.offerTitle}" ${stars} star${stars === 1 ? '' : 's'}.`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h2 className="text-xl font-bold text-slate-900">My Sessions (as learner)</h2>
      <p className="mt-1 text-sm text-slate-500">
        Cancel up to 2 hours before start for a full refund; later cancellations refund half (rounded down).
      </p>

      {mine.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center text-slate-500">
          You have no sessions yet. Head to the Marketplace to book your first skill swap.
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {mine.map((s) => {
            const canCancel = s.status === 'Booked';
            const canRate = s.status === 'Completed' && !s.rated;
            return (
              <div
                key={s.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-400">{s.id}</span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusBadge[s.status]}`}>
                        {s.status}
                      </span>
                    </div>
                    <h3 className="mt-1 font-semibold text-slate-900">{s.offerTitle}</h3>
                    <p className="text-sm text-slate-500">
                      Mentor: {state.members.find((m) => m.id === s.mentorId)?.name}
                    </p>
                    <p className="mt-1 text-sm text-slate-600">{formatDateTime(s.startTime)} – {formatDateTime(s.endTime).split(', ').pop()}</p>
                    <p className="mt-1 text-sm font-medium text-amber-700">Credits paid: {s.creditCost}</p>
                  </div>

                  {canCancel && (
                    <button
                      onClick={() => handleCancel(s)}
                      className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      <XCircle className="h-4 w-4" />
                      Cancel session
                    </button>
                  )}
                </div>

                {canRate && <RatingStars onRate={(n) => handleRate(s, n)} />}
                {s.status === 'Completed' && s.rated && (
                  <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                    <ShieldAlert className="h-4 w-4" /> You already rated this session.
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
