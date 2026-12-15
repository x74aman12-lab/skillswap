import type { LedgerEntry, Member, Offer, SkillSwapState, TimeSlot } from './types';

const DAY = 24 * 60 * 60 * 1000;

function slotAt(daysFromNow: number, hour: number, minute = 0): Date {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, minute, 0, 0);
  return d;
}

function iso(d: Date) {
  return d.toISOString();
}

function futureSlot(id: string, daysFromNow: number, hour: number): TimeSlot {
  const start = slotAt(daysFromNow, hour);
  return {
    id,
    startTime: iso(start),
    endTime: iso(new Date(start.getTime() + 60 * 60 * 1000)),
    isBooked: false,
  };
}

export const MEMBERS: Member[] = [
  { id: 'm1', name: 'Aarav Sharma', headline: 'Frontend developer, loves teaching React', avatarColor: 'bg-emerald-600' },
  { id: 'm2', name: 'Priya Verma', headline: 'Product designer & illustration enthusiast', avatarColor: 'bg-sky-600' },
  { id: 'm3', name: 'Rohan Das', headline: 'Polyglot and language exchange host', avatarColor: 'bg-amber-600' },
  { id: 'm4', name: 'Meera Nair', headline: 'Music teacher, guitar and theory', avatarColor: 'bg-rose-600' },
  { id: 'm5', name: 'Kabir Mehta', headline: 'Math tutor and data science grad student', avatarColor: 'bg-teal-600' },
];

type SeedSlot = [days: number, hour: number];

interface SeedOffer {
  id: string;
  mentorId: string;
  title: string;
  category: Offer['category'];
  level: Offer['level'];
  durationMins: 30 | 60;
  creditCost: number;
  rating: number;
  ratingCount: number;
  slots: SeedSlot[];
  bookedSlots?: SeedSlot[]; // fully booked demonstration
}

const SEED_OFFERS: SeedOffer[] = [
  { id: 'o1', mentorId: 'm1', title: 'React Fundamentals Crash Course', category: 'Programming', level: 'Intermediate', durationMins: 60, creditCost: 4, rating: 4.8, ratingCount: 12, slots: [[1, 10], [2, 14], [3, 18]] },
  { id: 'o2', mentorId: 'm2', title: 'Watercolor Portrait Basics', category: 'Design', level: 'Beginner', durationMins: 30, creditCost: 2, rating: 4.6, ratingCount: 8, slots: [[1, 16], [3, 11], [5, 15]] },
  { id: 'o3', mentorId: 'm3', title: 'Conversational Spanish for Travel', category: 'Languages', level: 'Beginner', durationMins: 60, creditCost: 3, rating: 4.9, ratingCount: 15, slots: [[2, 9], [4, 17]] },
  { id: 'o4', mentorId: 'm4', title: 'Acoustic Guitar First Chords', category: 'Music', level: 'Beginner', durationMins: 30, creditCost: 2, rating: 4.7, ratingCount: 10, slots: [[1, 19], [4, 10], [6, 12]] },
  { id: 'o5', mentorId: 'm5', title: 'Calculus II Exam Prep', category: 'Academics', level: 'Advanced', durationMins: 60, creditCost: 5, rating: 4.9, ratingCount: 21, slots: [[2, 18], [5, 9]] },
  { id: 'o6', mentorId: 'm1', title: 'Python for Data Analysis', category: 'Data Science', level: 'Intermediate', durationMins: 60, creditCost: 4, rating: 4.5, ratingCount: 9, slots: [[3, 13], [6, 16]] },
  { id: 'o7', mentorId: 'm2', title: 'UI Design Critique Live', category: 'Design', level: 'Advanced', durationMins: 60, creditCost: 5, rating: 4.8, ratingCount: 11, slots: [], bookedSlots: [[1, 12], [2, 15]] },
  { id: 'o8', mentorId: 'm3', title: 'English Pronunciation Clinic', category: 'Languages', level: 'Intermediate', durationMins: 30, creditCost: 2, rating: 4.4, ratingCount: 7, slots: [[1, 17], [4, 19], [6, 10]] },
  { id: 'o9', mentorId: 'm4', title: 'Music Theory: Reading Notation', category: 'Music', level: 'Intermediate', durationMins: 60, creditCost: 3, rating: 4.3, ratingCount: 6, slots: [[2, 11], [5, 14]] },
  { id: 'o10', mentorId: 'm5', title: 'Statistics & Probability Tutoring', category: 'Academics', level: 'Intermediate', durationMins: 60, creditCost: 4, rating: 4.6, ratingCount: 13, slots: [[1, 15], [3, 10], [6, 17]] },
  { id: 'o11', mentorId: 'm2', title: 'Figma Auto Layout Deep Dive', category: 'Design', level: 'Intermediate', durationMins: 60, creditCost: 3, rating: 4.7, ratingCount: 14, slots: [[2, 13], [4, 12], [7, 11]] },
  { id: 'o12', mentorId: 'm1', title: 'Intro to SQL Queries', category: 'Programming', level: 'Beginner', durationMins: 30, creditCost: 2, rating: 4.2, ratingCount: 5, slots: [[1, 9], [3, 16], [5, 18]] },
  { id: 'o13', mentorId: 'm3', title: 'Tabla Rhythm Basics', category: 'Music', level: 'Beginner', durationMins: 30, creditCost: 1, rating: 4.5, ratingCount: 4, slots: [[4, 15], [6, 9]] },
];

function buildOffers(): Offer[] {
  let slotSeq = 1;
  return SEED_OFFERS.map((o) => {
    const slots: TimeSlot[] = [];
    for (const [days, hour] of o.slots) {
      slots.push(futureSlot(`s${slotSeq++}`, days, hour));
    }
    for (const [days, hour] of o.bookedSlots ?? []) {
      const s = futureSlot(`s${slotSeq++}`, days, hour);
      s.isBooked = true;
      slots.push(s);
    }
    return {
      id: o.id,
      mentorId: o.mentorId,
      title: o.title,
      category: o.category,
      level: o.level,
      durationMins: o.durationMins,
      creditCost: o.creditCost,
      rating: o.rating,
      ratingCount: o.ratingCount,
      slots,
    };
  });
}

// Pre-seed two past-start-time "Booked" sessions so Mentor Desk "Mark as
// Completed" can be tested immediately.
function seedPastBooked(offers: Offer[]): { sessions: SkillSwapState['sessions']; slots: TimeSlot[] } {
  const now = Date.now();
  const pastSlots: TimeSlot[] = [];
  const sessions: SkillSwapState['sessions'] = [];

  const specs: Array<{ offerId: string; learnerId: string; hoursAgo: number; mins: number }> = [
    { offerId: 'o5', learnerId: 'm1', hoursAgo: 3, mins: 60 },
    { offerId: 'o3', learnerId: 'm2', hoursAgo: 2, mins: 60 },
  ];

  let seq = 1;
  for (const spec of specs) {
    const offer = offers.find((o) => o.id === spec.offerId)!;
    const start = new Date(now - spec.hoursAgo * 60 * 60 * 1000);
    start.setSeconds(0, 0);
    const end = new Date(start.getTime() + spec.mins * 60 * 1000);
    const slot: TimeSlot = {
      id: `ps${seq}`,
      startTime: iso(start),
      endTime: iso(end),
      isBooked: true,
    };
    pastSlots.push(slot);
    offer.slots.push(slot);
    sessions.push({
      id: `BK-10${seq + 10}`,
      offerId: offer.id,
      offerTitle: offer.title,
      learnerId: spec.learnerId,
      mentorId: offer.mentorId,
      startTime: iso(start),
      endTime: iso(end),
      slotId: slot.id,
      creditCost: offer.creditCost,
      status: 'Booked',
      rated: false,
    });
    seq++;
  }
  return { sessions, slots: pastSlots };
}

export function createSeedState(): SkillSwapState {
  const offers = buildOffers();
  const now = new Date().toISOString();

  const ledger: LedgerEntry[] = [];
  MEMBERS.forEach((m, i) => {
    ledger.push({
      id: `l${i + 1}`,
      memberId: m.id,
      dateTime: now,
      type: 'Initial',
      description: 'Welcome Bonus',
      bookingId: null,
      amount: 10,
    });
  });

  const { sessions } = seedPastBooked(offers);

  return {
    members: MEMBERS,
    offers,
    ledger,
    sessions,
    activeMemberId: MEMBERS[0].id,
    nextBookingNumber: 101,
  };
}

export const _DAY = DAY;
