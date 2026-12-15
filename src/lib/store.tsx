import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type { Dispatch, ReactNode } from 'react';
import type {
  Category,
  LedgerEntry,
  LedgerType,
  Level,
  Offer,
  Session,
  SkillSwapState,
} from './types';
import { createSeedState } from './seed';

const STORAGE_KEY = 'skillswap-state-v1';

/* ---------------- Central business rules ----------------
   Invariant: member balance === sum of that member's ledger entries.
   Every credit movement (initial, booking, refund, earning) goes through
   appendLedger so the wallet balance can only ever equal the ledger sum. */

function appendLedger(
  state: SkillSwapState,
  memberId: string,
  type: LedgerType,
  description: string,
  bookingId: string | null,
  amount: number,
  dateTime?: string
): LedgerEntry[] {
  const entry: LedgerEntry = {
    id: `l${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    memberId,
    dateTime: dateTime ?? new Date().toISOString(),
    type,
    description,
    bookingId,
    amount,
  };
  return [...state.ledger, entry];
}

export type NewSlotInput = { startTime: string; endTime: string };

export type Action =
  | { type: 'SET_ACTIVE_MEMBER'; memberId: string }
  | { type: 'BOOK_SESSION'; offerId: string; slotId: string }
  | { type: 'CANCEL_SESSION'; sessionId: string }
  | { type: 'RATE_SESSION'; sessionId: string; stars: number }
  | { type: 'COMPLETE_SESSION'; sessionId: string }
  | {
      type: 'CREATE_OFFER';
      title: string;
      category: Category;
      level: Level;
      durationMins: 30 | 60;
      creditCost: number;
      slots: NewSlotInput[];
    };

export function getBalance(state: SkillSwapState, memberId: string): number {
  return state.ledger
    .filter((e) => e.memberId === memberId)
    .reduce((sum, e) => sum + e.amount, 0);
}

export function getLedgerForMember(state: SkillSwapState, memberId: string): LedgerEntry[] {
  return state.ledger
    .filter((e) => e.memberId === memberId)
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
}

export type BookingBlockReason =
  | 'insufficient_credits'
  | 'slot_unavailable'
  | 'booking_limit'
  | 'time_clash'
  | 'own_offer';

export const BOOKING_BLOCK_MESSAGES: Record<BookingBlockReason, string> = {
  insufficient_credits: 'Insufficient credits. You need more credits to book this session.',
  slot_unavailable: 'Slot unavailable or in the past.',
  booking_limit: 'Booking limit reached: maximum 3 active bookings allowed.',
  time_clash: 'Time clash: you already have a session during this time.',
  own_offer: 'You cannot book your own skill offer.',
};

// Returns null when booking is allowed, otherwise the block reason.
export function checkBookingBlocks(
  state: SkillSwapState,
  offer: Offer,
  slotId: string,
  memberId: string
): BookingBlockReason | null {
  const now = new Date();
  const offer_ = state.offers.find((o) => o.id === offer.id);
  const slot = offer_?.slots.find((s) => s.id === slotId);
  if (!offer_ || !slot) return 'slot_unavailable';

  if (offer_.mentorId === memberId) return 'own_offer';

  const balance = getBalance(state, memberId);
  if (balance < offer_.creditCost) return 'insufficient_credits';

  if (slot.isBooked || new Date(slot.startTime).getTime() <= now.getTime()) {
    return 'slot_unavailable';
  }

  const activeBookings = state.sessions.filter(
    (s) => s.learnerId === memberId && s.status === 'Booked'
  );
  if (activeBookings.length >= 3) return 'booking_limit';

  const clash = activeBookings.some((s) => {
    const st = new Date(s.startTime).getTime();
    const et = new Date(s.endTime).getTime();
    const slotStart = new Date(slot.startTime).getTime();
    const slotEnd = new Date(slot.endTime).getTime();
    return slotStart < et && slotEnd > st; // [start, end) overlap
  });
  if (clash) return 'time_clash';

  return null;
}

export function cancelRefund(session: Session): number {
  // 100% refund if >= 2 hours before start, else 50% floored.
  const hoursUntil = (new Date(session.startTime).getTime() - Date.now()) / (1000 * 60 * 60);
  if (hoursUntil >= 2) return session.creditCost;
  return Math.floor(session.creditCost / 2);
}

function reducer(state: SkillSwapState, action: Action): SkillSwapState {
  switch (action.type) {
    case 'SET_ACTIVE_MEMBER':
      return { ...state, activeMemberId: action.memberId };

    case 'BOOK_SESSION': {
      const learnerId = state.activeMemberId;
      const offer = state.offers.find((o) => o.id === action.offerId);
      if (!offer) return state;
      if (checkBookingBlocks(state, offer, action.slotId, learnerId) !== null) return state;

      const slot = offer.slots.find((s) => s.id === action.slotId)!;
      const bookingId = `BK-${state.nextBookingNumber}`;

      const newSession: Session = {
        id: bookingId,
        offerId: offer.id,
        offerTitle: offer.title,
        learnerId,
        mentorId: offer.mentorId,
        startTime: slot.startTime,
        endTime: slot.endTime,
        slotId: slot.id,
        creditCost: offer.creditCost,
        status: 'Booked',
        rated: false,
      };

      return {
        ...state,
        nextBookingNumber: state.nextBookingNumber + 1,
        offers: state.offers.map((o) =>
          o.id === offer.id
            ? {
                ...o,
                slots: o.slots.map((s) => (s.id === slot.id ? { ...s, isBooked: true } : s)),
              }
            : o
        ),
        sessions: [...state.sessions, newSession],
        ledger: appendLedger(
          state,
          learnerId,
          'Booking',
          `${offer.title} (${bookingId})`,
          bookingId,
          -offer.creditCost
        ),
      };
    }

    case 'CANCEL_SESSION': {
      const session = state.sessions.find((s) => s.id === action.sessionId);
      if (!session || session.status !== 'Booked') return state;

      const refund = cancelRefund(session);
      const ledger = appendLedger(
        state,
        session.learnerId,
        'Refund',
        `${session.offerTitle} (${session.id})`,
        session.id,
        refund
      );

      return {
        ...state,
        sessions: state.sessions.map((s) =>
          s.id === session.id ? { ...s, status: 'Cancelled' } : s
        ),
        offers: state.offers.map((o) =>
          o.id === session.offerId
            ? {
                ...o,
                slots: o.slots.map((s) => (s.id === session.slotId ? { ...s, isBooked: false } : s)),
              }
            : o
        ),
        ledger,
      };
    }

    case 'RATE_SESSION': {
      const session = state.sessions.find((s) => s.id === action.sessionId);
      if (!session || session.status !== 'Completed' || session.rated) return state;
      const stars = Math.min(5, Math.max(1, Math.round(action.stars)));
      const offer = state.offers.find((o) => o.id === session.offerId);
      if (!offer) return state;

      const ratingCount = offer.ratingCount + 1;
      const rating =
        Math.round(((offer.rating * offer.ratingCount + stars) / ratingCount) * 10) / 10;

      return {
        ...state,
        sessions: state.sessions.map((s) =>
          s.id === session.id ? { ...s, rated: true } : s
        ),
        offers: state.offers.map((o) =>
          o.id === offer.id ? { ...o, rating, ratingCount } : o
        ),
      };
    }

    case 'COMPLETE_SESSION': {
      const session = state.sessions.find((s) => s.id === action.sessionId);
      if (!session || session.status !== 'Booked') return state;
      if (new Date().getTime() < new Date(session.startTime).getTime()) return state;

      return {
        ...state,
        sessions: state.sessions.map((s) =>
          s.id === session.id ? { ...s, status: 'Completed' } : s
        ),
        ledger: appendLedger(
          state,
          session.mentorId,
          'Earning',
          `${session.offerTitle} (${session.id})`,
          session.id,
          session.creditCost
        ),
      };
    }

    case 'CREATE_OFFER': {
      const mentorId = state.activeMemberId;
      const offer: Offer = {
        id: `o${Date.now()}`,
        mentorId,
        title: action.title,
        category: action.category,
        level: action.level,
        durationMins: action.durationMins,
        creditCost: action.creditCost,
        rating: 0,
        ratingCount: 0,
        slots: action.slots.map((s, i) => ({
          id: `cs${Date.now()}-${i}`,
          startTime: s.startTime,
          endTime: s.endTime,
          isBooked: false,
        })),
      };
      return { ...state, offers: [...state.offers, offer] };
    }

    default:
      return state;
  }
}

function loadState(): SkillSwapState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SkillSwapState;
      if (parsed && Array.isArray(parsed.members) && Array.isArray(parsed.offers)) {
        return parsed;
      }
    }
  } catch {
    // fall through to seed
  }
  return createSeedState();
}

function persist(state: SkillSwapState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // storage unavailable; app still works in-memory
  }
}

interface Store {
  state: SkillSwapState;
  dispatch: Dispatch<Action>;
}

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, null, loadState);

  useEffect(() => {
    persist(state);
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}

export function resetDemoData() {
  const seed = createSeedState();
  persist(seed);
  return seed;
}
