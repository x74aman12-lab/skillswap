import { useMemo, useState } from 'react';
import { useStore, getBalance } from '@/lib/store';
import type { Category, Level, Offer } from '@/lib/types';
import { Star, Users, Clock, Coins, Search, CalendarPlus } from 'lucide-react';
import { BookingModal } from './BookingModal';

const CATEGORIES: Array<Category | 'All'> = ['All', 'Programming', 'Design', 'Languages', 'Music', 'Academics', 'Data Science'];
const LEVELS: Array<Level | 'All'> = ['All', 'Beginner', 'Intermediate', 'Advanced'];

type SortKey = 'credits_asc' | 'credits_desc' | 'rating_desc';

function openSlotCount(offer: Offer): number {
  return offer.slots.filter(
    (s) => !s.isBooked && new Date(s.startTime).getTime() > Date.now()
  ).length;
}

export function Marketplace({ onNotify }: { onNotify: (kind: 'success' | 'error' | 'info', msg: string) => void }) {
  const { state } = useStore();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [level, setLevel] = useState<(typeof LEVELS)[number]>('All');
  const [sort, setSort] = useState<SortKey>('credits_asc');
  const [bookingOffer, setBookingOffer] = useState<Offer | null>(null);

  const activeId = state.activeMemberId;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = state.offers.filter((o) => {
      const matchQ =
        q === '' ||
        o.title.toLowerCase().includes(q) ||
        state.members.find((m) => m.id === o.mentorId)?.name.toLowerCase().includes(q);
      const matchC = category === 'All' || o.category === category;
      const matchL = level === 'All' || o.level === level;
      return matchQ && matchC && matchL;
    });
    list = [...list].sort((a, b) => {
      if (sort === 'credits_asc') return a.creditCost - b.creditCost;
      if (sort === 'credits_desc') return b.creditCost - a.creditCost;
      return b.rating - a.rating;
    });
    return list;
  }, [state.offers, state.members, search, category, level, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <div className="relative sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search skill or mentor…"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm focus:border-emerald-500 focus:outline-none"
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as (typeof CATEGORIES)[number])}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        >
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>Category: {c}</option>
          ))}
        </select>
        <select
          value={level}
          onChange={(e) => setLevel(e.target.value as (typeof LEVELS)[number])}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        >
          {LEVELS.map((l) => (
            <option key={l} value={l}>Level: {l}</option>
          ))}
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortKey)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        >
          <option value="credits_asc">Sort: Credit cost (low to high)</option>
          <option value="credits_desc">Sort: Credit cost (high to low)</option>
          <option value="rating_desc">Sort: Rating (high to low)</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed border-slate-300 bg-white/60 p-10 text-center">
          <p className="font-medium text-slate-600">No skill offers match your filters.</p>
          <p className="mt-1 text-sm text-slate-400">Try clearing the search or widening the filters.</p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((offer) => {
            const mentor = state.members.find((m) => m.id === offer.mentorId)!;
            const open = openSlotCount(offer);
            const fullyBooked = open === 0;
            const isOwn = offer.mentorId === activeId;
            const balance = getBalance(state, activeId);
            const cantAfford = balance < offer.creditCost;

            return (
              <div
                key={offer.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-slate-900">{offer.title}</h3>
                  {fullyBooked && (
                    <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                      Fully Booked
                    </span>
                  )}
                </div>
                <div className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                  <span className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${mentor.avatarColor}`}>
                    {mentor.name[0]}
                  </span>
                  {mentor.name}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5 text-xs font-medium">
                  <span className="rounded-full bg-sky-100 px-2 py-0.5 text-sky-800">{offer.category}</span>
                  <span className="rounded-full bg-violet-100 px-2 py-0.5 text-violet-800">{offer.level}</span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-sm text-slate-600">
                  <span className="flex items-center gap-1.5"><Clock className="h-4 w-4 text-slate-400" />{offer.durationMins} min</span>
                  <span className="flex items-center gap-1.5"><Coins className="h-4 w-4 text-amber-500" />{offer.creditCost} credits</span>
                  <span className="flex items-center gap-1.5"><Star className="h-4 w-4 fill-amber-400 text-amber-400" />{offer.rating.toFixed(1)} ({offer.ratingCount})</span>
                  <span className="flex items-center gap-1.5"><Users className="h-4 w-4 text-slate-400" />{open} open slot{open === 1 ? '' : 's'}</span>
                </div>

                <button
                  onClick={() => {
                    if (fullyBooked) {
                      onNotify('error', 'This offer is fully booked. No open slots left.');
                      return;
                    }
                    if (isOwn) {
                      onNotify('error', 'You cannot book your own skill offer.');
                      return;
                    }
                    setBookingOffer(offer);
                  }}
                  disabled={fullyBooked || isOwn}
                  className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                >
                  <CalendarPlus className="h-4 w-4" />
                  {isOwn ? 'Your own offer' : fullyBooked ? 'Fully Booked' : cantAfford ? 'Need more credits' : 'Book session'}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {bookingOffer && (
        <BookingModal
          offer={bookingOffer}
          onClose={() => setBookingOffer(null)}
          onSuccess={(msg) => onNotify('success', msg)}
          onError={(msg) => onNotify('error', msg)}
        />
      )}
    </div>
  );
}
