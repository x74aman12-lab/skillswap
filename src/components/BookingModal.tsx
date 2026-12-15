import { useState } from 'react';
import { useStore, checkBookingBlocks, BOOKING_BLOCK_MESSAGES } from '@/lib/store';
import type { Offer } from '@/lib/types';
import { formatDateTime, formatTime } from '@/lib/format';
import { CalendarClock, X } from 'lucide-react';

export function BookingModal({
  offer,
  onClose,
  onSuccess,
  onError,
}: {
  offer: Offer;
  onClose: () => void;
  onSuccess: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const { state, dispatch } = useStore();
  const liveOffer = state.offers.find((o) => o.id === offer.id) ?? offer;
  const activeId = state.activeMemberId;

  const openSlots = liveOffer.slots
    .filter((s) => !s.isBooked && new Date(s.startTime).getTime() > Date.now())
    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const handleBook = () => {
    if (!selectedSlot) {
      onError('Please pick a time slot first.');
      return;
    }
    const reason = checkBookingBlocks(state, liveOffer, selectedSlot, activeId);
    if (reason) {
      onError(BOOKING_BLOCK_MESSAGES[reason]);
      return;
    }
    dispatch({ type: 'BOOK_SESSION', offerId: liveOffer.id, slotId: selectedSlot });
    onSuccess(`Session booked successfully! Booking ID: BK-${state.nextBookingNumber}`);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/50 p-0 sm:items-center sm:p-4">
      <div className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">{liveOffer.title}</h3>
            <p className="mt-0.5 text-sm text-slate-500">
              {liveOffer.category} · {liveOffer.level} · {liveOffer.durationMins} min ·{' '}
              {liveOffer.creditCost} credits
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <h4 className="mt-5 flex items-center gap-1.5 text-sm font-semibold text-slate-800">
          <CalendarClock className="h-4 w-4" />
          Pick a time slot
        </h4>

        {openSlots.length === 0 ? (
          <p className="mt-3 rounded-lg bg-slate-50 px-4 py-3 text-sm text-slate-500">
            No open slots right now. Check back later.
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {openSlots.map((s) => {
              const selected = selectedSlot === s.id;
              const blocked = checkBookingBlocks(state, liveOffer, s.id, activeId) !== null;
              return (
                <button
                  key={s.id}
                  disabled={blocked}
                  onClick={() => setSelectedSlot(s.id)}
                  className={`rounded-xl border px-3 py-2 text-left text-sm transition ${
                    selected
                      ? 'border-emerald-600 bg-emerald-50 font-semibold text-emerald-900 ring-1 ring-emerald-600'
                      : blocked
                        ? 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400'
                        : 'border-slate-300 text-slate-700 hover:border-emerald-400 hover:bg-emerald-50/50'
                  }`}
                >
                  <span className="block font-medium">{formatDateTime(s.startTime)}</span>
                  <span className="text-xs opacity-75">until {formatTime(s.endTime)}</span>
                </button>
              );
            })}
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
          >
            Cancel
          </button>
          <button
            onClick={handleBook}
            disabled={!selectedSlot}
            className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Confirm booking ({liveOffer.creditCost} credits)
          </button>
        </div>
      </div>
    </div>
  );
}
