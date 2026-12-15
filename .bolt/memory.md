# Project memory

## Product intent & audience

- **SkillSwap** — peer skill exchange & time-credit platform (Vite + React + Tailwind + lucide-react).
- Single-user demo/evaluator app: no login; "Active Member" navbar switcher toggles between 5 fictional members (Aarav Sharma, Priya Verma, Rohan Das, Meera Nair, Kabir Mehta) to test learner and mentor flows.
- Full persistence via browser localStorage; "Reset Demo Data" restores seed state; roll number `2601030133` shown in header, hero, and footer (hardcoded, survives refresh and reset).
- Audience: a course evaluator who must immediately test booking, cancellation, refunds, ratings, and completion without waiting for real time to pass.

## Brand personality & voice

- Friendly, clear, transactional-yet-warm peer-to-peer community tone.
- Every success and blocked action gets an explicit, user-friendly message (toasts/banners); helpful empty states.

## Visual design & UX direction

- Clean, modern, responsive layout; tab navigation: Marketplace, Credit Wallet, My Sessions, Mentor Desk.
- Green hero on landing with roll number emphasized.
- Category/level shown as badges; status badges per session (`Booked`, `Completed`, `Cancelled`); "Fully Booked" badge on sold-out offers.
- Disabled buttons preferred over hidden actions for blocked states (e.g., own offers, fully booked).
- Booking flows use a modal slot picker; success banners surface Booking IDs (`BK-####`).

## Decisions, constraints & rationale

- All business logic centralized in one state module; invariant: wallet balance always equals the sum of that member's ledger entries (initial 10-credit "Welcome Bonus" entry per member, incl. on reset).
- Ledger entry types: Initial, Booking (−), Refund (+), Earning (+ to mentor on completion only — credits held in escrow between booking and completion).
- Booking validation blocks (all 5, with distinct messages): insufficient credits; taken or past slots; max 3 active bookings; time-window overlap with existing bookings; booking own offer.
- Cancellation refunds: ≥2h before start → 100%; <2h → `Math.floor(creditCost / 2)`; frees the slot for rebooking.
- One-time learner rating (1–5 stars) allowed only on `Completed` sessions; recalculates offer average/count immediately.
- Mentor completion allowed only for `Booked` sessions whose start time has passed (action-level ownership checks being hardened; reducer-level validation listed as TODO).
- Offer creation validation: no empty fields, credit cost 1–5, no past slots, ≥1 slot required.
- Seed data: 13 offers across 6 categories/3 levels, dynamic dates relative to `new Date()`; 1 fully booked offer; 1–2 pre-seeded past "Booked" sessions (mentors Meera Nair / Priya Verma) so "Mark as Completed" is testable instantly.
- Known fixed: roll-number placeholder replaced app-wide; typecheck and production build pass with zero errors.
- Known deferred fixes (user acknowledged as minor hardening): 30-minute seeded offers currently generate 60-minute slots; pre-seeded bookings lack corresponding ledger entries.
- Package discipline per `.bolt/prompt` (no extra UI/icon libs); `@/` path alias for imports.

## Open questions & assumptions

- Assumed localStorage-only persistence is acceptable (no backend/sync across devices).
- Rating updates offer averages globally; no mentor-rating dedup beyond one rating per booking — assumed sufficient.
- Deferred slot-duration and pre-seeded-ledger fixes to be addressed in a later pass if requested.