# SCRIPE Academy — Full-Stack UX Foundation & Design Specification

**Date:** 2026-10-24  
**Status:** Sprint 0 Verified Implementation  

---

## 1. Information Architecture (IA) & Route Map

The Academy information architecture is structured around the operator's daily jobs-to-be-done: **Setup → Find/Reuse Family → Trial → Enroll → Place in Group → Schedule & Deliver → Attendance → Review/Renew**.

```text
Academy Sovereign Workspace (/academy)
├── 1. Command Center / Operations
│   └── Today / Operations Dashboard (`/academy`) — Exception queues, live attendance pulse, daily sessions
├── 2. Intake & Families
│   ├── Athletes & Families (`/academy/athletes`) — Search-before-create, PartyKernel reuse, sibling graphs
│   ├── Trials & Evaluations (`/academy/trials`) — Intake requests, technical review queue, expiry tracking
│   └── Enrollments (`/academy/enrollments`) — Active/paused enrollments, group transfer, finance pending
├── 3. Training Delivery
│   ├── Programs & Offerings (`/academy/programs`) — Curriculum levels, term schedules, age bracket rules
│   ├── Groups & Rosters (`/academy/groups`) — Cohort capacity, effective-dated memberships, coach binding
│   ├── Schedule & Sessions (`/academy/sessions`) — Weekly session grid, external locations, substitutions
│   └── Attendance Register (`/academy/attendance`) — Field-side coach register, bulk marking, audit log
└── 4. Settings & Locations
    ├── Training Locations (`/academy/locations`) — External pitch and pool facility registry
    └── Skill Benchmarks (`/academy/assessments`) — Sport-neutral developmental assessment criteria
```

---

## 2. Core Screen Specifications (S0 Baseline to S1–S3 Handoff)

### Screen 1: Command Center (`/academy`) — **As-Built in Sprint 0**
- **Purpose:** Morning triage of exceptions, unassigned athletes, today's uncovered sessions, and operational health.
- **States:**
  - *Loading:* Centered `LoadingSpinner` with accessible `aria-busy`.
  - *Unauthorized:* Explanatory `Alert variant="destructive"` explaining missing PBAC grant or disabled capability pack.
  - *Failed:* Inline error description with a dedicated "Retry Connection" `Button`.
  - *Empty (Sprint 0 Baseline):* `EmptyState` explaining that the verified Sprint 0 foundation is active, with actionable workflow cards to begin program setup in Sprint 1.
  - *Ready:* Live KPI strip (`Active Programs`, `Term Offerings`, `Active Enrollments`, `Pending Trials`) backed strictly by backend queries without fabricated numbers.
- **UI Architecture:** Implemented in `AcademyOverviewView.tsx` with clean MVVM data flow via `useAcademyOverviewViewModel`.

### Screen 2: Program & Offering Setup (`/academy/programs`) — **Sprint 1 Specification**
- **Purpose:** Configure sports, curriculum levels, seasonal offerings, and external training places.
- **User Actions:**
  - Create Program: Select sport, name (EN/AR), age bracket (e.g. U9, U11, U13), skill level.
  - Create Offering: Assign term dates, branch, external location, capacity cap, and fee quote reference.
- **States:** Draft, Open for Enrollment, Capacity Warning, Archived.

### Screen 3: Athlete & Family Search (`/academy/athletes`) — **Sprint 2 Specification**
- **Purpose:** Rapid parent phone/name search before creating duplicate athlete records.
- **User Actions:**
  - Search parent phone: Displays candidate guardians and existing enrolled siblings.
  - Link Existing Guardian: Attaches new child `AthleteProfile` without re-entering family data.
  - Register New Family: Enters guardian contact details with purpose-bound privacy flags.
- **Safeguarding Control:** Redacts child national ID and unassigned minor records.

### Screen 4: Trial Intake & Technical Review (`/academy/trials`) — **Sprint 3 Specification**
- **Purpose:** Schedule candidate evaluations and capture coach admission recommendations.
- **User Actions:**
  - Schedule Trial: Date, time, program, coach assignment.
  - Technical Review: Head Coach records trial score, recommendation (`Accept`, `Second Trial`, `Waitlist`, `Reject`), and notes.
- **Security Control:** Technical review requires `academy-trials.review` permission; administrative staff cannot forge coach technical recommendations.

---

## 5. SCRIPE Nexus Design System Compliance

The Academy UI adheres strictly to the **Nexus Design System** invariants set forth in root `AGENTS.md`:

1. **Semantic Surface Elevation:**
   - Canvas: `bg-nx-ground`
   - Cards / Modules: `bg-nx-surface`
   - Nested Containers / Badges: `bg-nx-raised`
2. **Hairline Border Discipline:**
   - Card borders: `border border-nx-line`
   - Interactive hover: `hover:border-nx-line-hi`
   - **Prohibited:** Resting box shadows (`shadow-sm`, `shadow-md`) and fake accent gradient bars.
3. **High-Contrast Signal Lime Rule:**
   - When Signal Lime (`--nx-accent-fill`) is used, foreground text MUST use `text-nx-on-fill`, never white text (`text-white`).
4. **Shared `@core/ui/*` Primitives:**
   - Built exclusively with shared UI components (`Card`, `Button`, `Alert`, `EmptyState`, `LoadingSpinner`, `Badge`). Native HTML form widgets (`<input>`, `<button>`, `<select>`) are 100% prohibited.
5. **Bilingual & RTL Parity:**
   - Full English and Arabic translations in `locales/en.json` and `locales/ar.json`.
   - Layout automatically dynamically adapts via `dir={language === 'ar' ? 'rtl' : 'ltr'}`.
