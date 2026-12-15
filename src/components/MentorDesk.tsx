import { useState } from 'react';
import { useStore } from '@/lib/store';
import type { NewSlotInput } from '@/lib/store';
import type { Category, Level } from '@/lib/types';
import type { Session } from '@/lib/types';
import { formatDateTime, formatTime, toLocalInputValue } from '@/lib/format';
import { CalendarPlus, CheckCircle2, Clock, Plus, Trash2 } from 'lucide-react';

const CATEGORIES: Category[] = ['Programming', 'Design', 'Languages', 'Music', 'Academics', 'Data Science'];
const LEVELS: Level[] = ['Beginner', 'Intermediate', 'Advanced'];

const statusBadge: Record<Session['status'], string> = {
  Booked: 'bg-sky-100 text-sky-800',
  Completed: 'bg-emerald-100 text-emerald-800',
  Cancelled: 'bg-slate-200 text-slate-600',
};

export function MentorDesk({ onNotify }: { onNotify: (kind: 'success' | 'error' | 'info', msg: string) => void }) {
  const { state, dispatch } = useStore();
  const mentorId = state.activeMemberId;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Category>('Programming');
  const [level, setLevel] = useState<Level>('Beginner');
  const [duration, setDuration] = useState<'30' | '60'>('60');
  const [cost, setCost] = useState('2');
  const [slots, setSlots] = useState<Array<{ date: string; time: string }>>([
    { date: '', time: '' },
  ]);

  const myOffers = state.offers.filter((o) => o.mentorId === mentorId);
  const incoming = state.sessions
    .filter((s) => s.mentorId === mentorId)
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const handleComplete = (session: Session) => {
    if (session.status !== 'Booked') {
      onNotify('error', `Session ${session.id} is already ${session.status.toLowerCase()}.`);
      return;
    }
    if (new Date().getTime() < new Date(session.startTime).getTime()) {
      onNotify('error', 'Cannot mark session completed before its start time.');
      return;
    }
    dispatch({ type: 'COMPLETE_SESSION', sessionId: session.id });
    onNotify(
      'success',
      `Session ${session.id} marked completed. You earned ${session.creditCost} credit${session.creditCost === 1 ? '' : 's'}.`
    );
  };

  const handleCreate = () => {
    const errors: string[] = [];
    if (!title.trim()) errors.push('Offer title is required.');

    const creditCost = Number(cost);
    if (!Number.isInteger(creditCost) || creditCost < 1 || creditCost > 5) {
      errors.push('Credit cost must be a whole number between 1 and 5.');
    }

    const validSlots: NewSlotInput[] = [];
    for (const s of slots) {
      if (!s.date || !s.time) continue;
      const start = new Date(`${s.date}T${s.time}`);
      if (isNaN(start.getTime())) {
        errors.push('One of the slot date/times is invalid.');
        continue;
      }
      if (start.getTime() <= Date.now()) {
        errors.push('Slots must be in the future — pick a later date/time.');
        continue;
      }
      const end = new Date(start.getTime() + Number(duration) * 60 * 1000);
      validSlots.push({ startTime: start.toISOString(), endTime: end.toISOString() });
    }
    if (validSlots.length === 0) errors.push('Add at least one future time slot.');

    if (errors.length > 0) {
      onNotify('error', errors[0]);
      return;
    }

    dispatch({
      type: 'CREATE_OFFER',
      title: title.trim(),
      category,
      level,
      durationMins: Number(duration) === 30 ? 30 : 60,
      creditCost,
      slots: validSlots,
    });
    setTitle('');
    setSlots([{ date: '', time: '' }]);
    onNotify('success', `"${title.trim()}" is now live on the Marketplace with ${validSlots.length} slot${validSlots.length === 1 ? '' : 's'}.`);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <h2 className="text-xl font-bold text-slate-900">Mentor Desk</h2>
      <p className="mt-1 text-sm text-slate-500">
        Create skill offers and manage incoming bookings. Credits land in your wallet only
        after you mark a session completed.
      </p>

      {/* Create offer form */}
      <div className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="flex items-center gap-2 font-semibold text-slate-900">
          <CalendarPlus className="h-5 w-5 text-emerald-600" />
          Create a New Offer
        </h3>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Offer title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Intro to Graphic Design"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </label>
          <label>
            <span className="text-sm font-medium text-slate-700">Category</span>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>
            <span className="text-sm font-medium text-slate-700">Level</span>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as Level)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              {LEVELS.map((l) => <option key={l}>{l}</option>)}
            </select>
          </label>
          <label>
            <span className="text-sm font-medium text-slate-700">Duration</span>
            <select
              value={duration}
              onChange={(e) => setDuration(e.target.value as '30' | '60')}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="30">30 minutes</option>
              <option value="60">60 minutes</option>
            </select>
          </label>
          <label>
            <span className="text-sm font-medium text-slate-700">Credit cost (1–5)</span>
            <input
              type="number"
              min={1}
              max={5}
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-700">Time slots (must be in the future)</span>
            <button
              onClick={() => setSlots([...slots, { date: '', time: '' }])}
              className="flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
            >
              <Plus className="h-3.5 w-3.5" /> Add slot
            </button>
          </div>
          <div className="mt-2 space-y-2">
            {slots.map((s, i) => (
              <div key={i} className="flex flex-wrap items-center gap-2">
                <input
                  type="date"
                  value={s.date}
                  min={toLocalInputValue(new Date()).split('T')[0]}
                  onChange={(e) => {
                    const next = [...slots];
                    next[i] = { ...next[i], date: e.target.value };
                    setSlots(next);
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
                <input
                  type="time"
                  value={s.time}
                  onChange={(e) => {
                    const next = [...slots];
                    next[i] = { ...next[i], time: e.target.value };
                    setSlots(next);
                  }}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                />
                {slots.length > 1 && (
                  <button
                    onClick={() => setSlots(slots.filter((_, j) => j !== i))}
                    className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Remove slot"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleCreate}
          className="mt-5 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow transition hover:bg-emerald-700"
        >
          Publish offer
        </button>
      </div>

      {/* Incoming bookings */}
      <h3 className="mt-8 flex items-center gap-2 text-lg font-bold text-slate-900">
        <Clock className="h-5 w-5 text-slate-500" />
        Incoming Bookings on My Offers
      </h3>
      {incoming.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center text-slate-500">
          No bookings on your offers yet. Publish an offer and wait for learners.
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {incoming.map((s) => {
            const learner = state.members.find((m) => m.id === s.learnerId);
            const started = new Date().getTime() >= new Date(s.startTime).getTime();
            return (
              <div
                key={s.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-slate-400">{s.id}</span>
                    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusBadge[s.status]}`}>
                      {s.status}
                    </span>
                  </div>
                  <p className="mt-1 font-semibold text-slate-900">{s.offerTitle}</p>
                  <p className="text-sm text-slate-500">
                    Learner: {learner?.name} · {formatDateTime(s.startTime)} – {formatTime(s.endTime)}
                  </p>
                  <p className="text-sm font-medium text-amber-700">Credits: {s.creditCost}</p>
                </div>

                {s.status === 'Booked' && (
                  <button
                    onClick={() => handleComplete(s)}
                    className={`flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold text-white transition ${
                      started
                        ? 'bg-emerald-600 hover:bg-emerald-700'
                        : 'cursor-not-allowed bg-slate-300 text-slate-500'
                    }`}
                    title={started ? 'Mark completed' : 'Available after the start time'}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Mark as Completed
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* My offers summary */}
      <h3 className="mt-8 text-lg font-bold text-slate-900">My Published Offers ({myOffers.length})</h3>
      {myOffers.length === 0 ? (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center text-slate-500">
          You haven't published any offers yet.
        </div>
      ) : (
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {myOffers.map((o) => (
            <div key={o.id} className="rounded-xl border border-slate-200 bg-white p-4 text-sm shadow-sm">
              <p className="font-semibold text-slate-900">{o.title}</p>
              <p className="mt-0.5 text-slate-500">
                {o.category} · {o.level} · {o.durationMins} min · {o.creditCost} credits ·{' '}
                {o.rating.toFixed(1)} ★ ({o.ratingCount})
              </p>
              <p className="mt-1 text-xs text-slate-400">{o.slots.length} total slot{o.slots.length === 1 ? '' : 's'}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
