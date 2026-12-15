export type Category =
  | 'Programming'
  | 'Design'
  | 'Languages'
  | 'Music'
  | 'Academics'
  | 'Data Science';

export type Level = 'Beginner' | 'Intermediate' | 'Advanced';

export type LedgerType = 'Initial' | 'Booking' | 'Refund' | 'Earning';

export type SessionStatus = 'Booked' | 'Completed' | 'Cancelled';

export interface Member {
  id: string;
  name: string;
  headline: string;
  avatarColor: string;
}

export interface TimeSlot {
  id: string;
  startTime: string; // ISO
  endTime: string; // ISO
  isBooked: boolean;
}

export interface Offer {
  id: string;
  mentorId: string;
  title: string;
  category: Category;
  level: Level;
  durationMins: 30 | 60;
  creditCost: number; // 1..5
  rating: number; // average, e.g. 4.8
  ratingCount: number;
  slots: TimeSlot[];
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  dateTime: string; // ISO
  type: LedgerType;
  description: string; // offer/session title & booking id
  bookingId: string | null;
  amount: number; // + or -
}

export interface Session {
  id: string; // e.g. BK-1001
  offerId: string;
  offerTitle: string;
  learnerId: string;
  mentorId: string;
  startTime: string; // ISO
  endTime: string; // ISO
  slotId: string;
  creditCost: number;
  status: SessionStatus;
  rated: boolean;
}

export interface SkillSwapState {
  members: Member[];
  offers: Offer[];
  ledger: LedgerEntry[];
  sessions: Session[];
  activeMemberId: string;
  nextBookingNumber: number;
}
