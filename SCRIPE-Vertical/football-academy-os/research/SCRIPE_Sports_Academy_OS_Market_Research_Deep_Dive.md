# SCRIPE Sports Academy OS — Market Research Deep-Dive

**Version:** 1.0  
**Date:** 2026-07-02  
**Status:** Desk research + strategic interpretation. Requires field validation before build commitments.  
**Parent docs:** `SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md`, `SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md`, `SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md`

> This document is not a final market proof. It is a research-backed decision document to sharpen the football-academy wedge, identify competitors, map gaps, and define validation work before execution. All market claims must be treated as sourced desk research unless confirmed through interviews/pilots.

---

## 0. Executive Decision

The first SCRIPE sports vertical should remain **Football Academy Management + Coach Intelligence**, not generic sports management and not a booking marketplace. The competitive landscape is not empty: 360Player, TeamSnap, SportsEngine HQ, LeagueApps, Spond, Heja, Pitchero, Hudl/Wyscout, Catapult, Playermaker, Playtomic and others cover substantial parts of sports operations, communication, payments, video, wearables, and booking. The opening is not “nobody manages clubs.” The opening is:

```text
MENA-first football academy operating system
+ Flutter coach workflow
+ offline-first pitch evaluation
+ position-trial evidence engine
+ fixed-position development
+ academy governance
+ Arabic/RTL readiness
+ SCRIPE enterprise foundation
```

The MVP should not try to copy every global sports platform. It should make one pain impossible to ignore: **academy owners and head coaches lack reliable, structured, repeated evidence about player development and position decisions.**

---

## 1. Locked Research Principles

| ID | Principle | Meaning |
|---|---|---|
| P-001 | No empty-market illusion | We must never claim there are no competitors. There are strong global adjacent competitors. |
| P-002 | No generic sports management positioning | If we sell generic club admin, we fight mature platforms. The wedge is football academy evidence and coach intelligence. |
| P-003 | MVP is academy-side only | No parent portal and no player portal in MVP; guardian data exists only as linked data. |
| P-004 | Flutter coach app from day one | The coach workflow is the data engine and must work on the pitch, offline, fast, and under pressure. |
| P-005 | Research-informed football engine | Use public FIFA Training Centre and other football-development references as inputs. Do not claim FIFA certification. |
| P-006 | Desk research is not enough | Every major decision must be validated with academy owners, head coaches, coaches, and operations admins. |
| P-007 | Horizontal/vertical separation | Sports vertical consumes SCRIPE horizontal modules. It must not rebuild CRM, Finance, Analytics, Documents, Workflow, HRMS, Organization, Communication, Inventory. |
| P-008 | Future-ready, scope-disciplined | Booking, parents, players, AI, video, wearables, equipment, medical ecosystem and hotels are future phases, not MVP. |

---

## 2. Market Map

### 2.1 Competitive Categories

| Category | Representative players | Meaning for SCRIPE |
|---|---|---|
| All-in-one club/academy management | 360Player, TeamSnap, SportsEngine HQ, LeagueApps, Pitchero | Strongest broad category. They manage registration, payments, scheduling, communication, websites, sometimes player development. |
| Team communication and scheduling | Spond, Heja | Small teams may use these instead of a full system. They solve coordination, attendance, messaging, payments/fundraising. |
| Video/scouting/performance platforms | Hudl, Wyscout, Catapult | Stronger in elite/pro analysis, video, athlete monitoring, scouting, hardware/data. |
| Wearables and player trackers | Playermaker, Catapult | Physical/movement data; potential later integrations. Not required for first wedge. |
| Booking marketplaces | Playtomic, Playfinder | Future Phase 2+ benchmark for public court/pitch booking. Not MVP. |
| Institutional academy benchmarks | Mahd Sports Academy, Aspire Academy | Not software competitors. Validate that organized talent development is strategically important in MENA. |
| Local/MENA fragmented operations | Spreadsheets, WhatsApp, manual payments, custom agency-built systems | Likely real competition in Egypt/MENA; must be validated by interviews. |

### 2.2 Immediate Strategic Implication

Do not launch as “the app to manage your football academy.” That can be copied mentally as TeamSnap/360Player/Spond-like. Launch as:

```text
The system that turns coach observations into structured player development evidence.
```

Then wrap that wedge with enough management capability so academies can actually operate day to day.

---

## 3. Competitor Profiles

### 3.1 360Player

**Category:** Global all-in-one club management + development platform  
**Threat level:** Direct/adjacent: strongest known strategic competitor

**Observed / reported capabilities:**

- Payments/registrations
- Communication
- Scheduling
- Websites
- Training/season planning
- Video
- Statistics
- Player development
- Multi-sport

**Implication for SCRIPE:** High. Competes on breadth and credibility. SCRIPE must not position as generic club management. It must win with MENA-first football academy intelligence, Arabic/RTL, offline Flutter coach workflow, and position-trial evidence.

**Research note:** This is the most important benchmark because it already combines management and development. SCRIPE must not pretend it is alone; SCRIPE must be sharper, more localized, more coach-evidence-focused, and better integrated with its own enterprise foundation.

---

### 3.2 TeamSnap

**Category:** Youth sports team, club and league management  
**Threat level:** Adjacent operations competitor

**Observed / reported capabilities:**

- Registration
- Payments
- Rosters
- Schedules
- Communications
- Coaching resources
- Parent app
- Live streaming

**Implication for SCRIPE:** Medium/High in English-speaking markets. Less focused on football academy position intelligence. Useful benchmark for parent/family workflows later.

**Research note:** This is a benchmark for parent/family UX and youth-sports mainstream adoption. It is not the MVP target, but it will matter when parent/player portals are introduced.

---

### 3.3 SportsEngine HQ

**Category:** Youth sports organization management  
**Threat level:** Adjacent operations competitor

**Observed / reported capabilities:**

- Financials
- Registration
- Website
- Communication
- Mobile app
- Scheduling
- Eligibility
- Memberships
- Volunteers
- Private lessons
- Safety/background checks

**Implication for SCRIPE:** High in US-style youth sports organizations. Strong ops stack; SCRIPE should avoid generic US league-management battle at launch.

---

### 3.4 LeagueApps

**Category:** Youth sports management platform  
**Threat level:** Adjacent operations/facilities competitor

**Observed / reported capabilities:**

- Registration
- Payments
- Communication
- Scheduling
- Reporting
- Facilities
- Mobile apps
- Websites
- Analytics

**Implication for SCRIPE:** Medium/High. Strong operations and revenue management. Less focused on coach-evidence/position trial as wedge.

---

### 3.5 Spond

**Category:** Team/club app and club management  
**Threat level:** Communication + club ops competitor

**Observed / reported capabilities:**

- Events
- Invites/reminders
- File storage
- Messaging
- Payments
- Guardians
- Club management
- Courses/academies

**Implication for SCRIPE:** Medium. Could satisfy small teams who need simple communication/payments. Not a deep academy intelligence system.

---

### 3.6 Heja

**Category:** Team communication and scheduling  
**Threat level:** Communication competitor

**Observed / reported capabilities:**

- Schedule
- Availability
- Messaging
- Family/team comms
- Fundraising

**Implication for SCRIPE:** Low/Medium. Great simple team app but not full academy intelligence.

---

### 3.7 Pitchero

**Category:** Sports club website/app/management  
**Threat level:** Club presence + operations competitor

**Observed / reported capabilities:**

- Website/app
- Payments
- Member registration
- Team management
- Content/comms
- Fundraising

**Implication for SCRIPE:** Medium. Strong for volunteer-run clubs and web presence. Not the same as coach evidence intelligence.

---

### 3.8 Hudl / Wyscout

**Category:** Video/scouting/performance analysis  
**Threat level:** Future integration / high-performance competitor

**Observed / reported capabilities:**

- Video
- Scouting
- Match analysis
- Cameras
- Team communication/ops add-ons

**Implication for SCRIPE:** High at elite/pro layer, but not the first small-academy wedge. Later integration category.

---

### 3.9 Catapult

**Category:** Athlete monitoring + video + scouting  
**Threat level:** Hardware/data competitor/future integration

**Observed / reported capabilities:**

- Athlete monitoring
- Video analysis
- Recruiting/scouting
- Elite-team workflows

**Implication for SCRIPE:** High at elite performance layer. Not a cheap/simple academy management replacement.

---

### 3.10 Playermaker

**Category:** Foot-worn soccer wearable/player tracker  
**Threat level:** Performance hardware competitor/future integration

**Observed / reported capabilities:**

- Real-time motion
- Left/right foot analysis
- Game/practice mode
- Coach dashboard
- Benchmarks

**Implication for SCRIPE:** Medium. Could become integration later. SCRIPE should not require hardware in MVP.

---

### 3.11 Playtomic

**Category:** Racket-sports court booking/community app  
**Threat level:** Booking marketplace benchmark

**Observed / reported capabilities:**

- Find courts
- Book courts
- Community
- Leveling system
- Match history

**Implication for SCRIPE:** Not MVP competitor. Important Phase 2/3 benchmark for public booking marketplace.

**Research note:** It is a booking/community benchmark for later public booking, not the first academy intelligence wedge.

---

### 3.12 Playfinder

**Category:** Sports facility booking marketplace  
**Threat level:** Booking marketplace benchmark

**Observed / reported capabilities:**

- Venue discovery
- Facility booking
- Secure payment/calendar workflows

**Implication for SCRIPE:** Future booking benchmark. Not core Academy Intelligence MVP competitor.

---

### 3.13 Mahd Sports Academy

**Category:** Institutional sports academy benchmark  
**Threat level:** Not software competitor, but strategic benchmark

**Observed / reported capabilities:**

- Talent identification
- Talent development
- Multi-sport strategy
- Football + other sports

**Implication for SCRIPE:** Validates regional importance of structured talent development, but does not prove software demand among small/medium private academies.

---

## 4. Capability Matrix

Legend: `Strong` = clearly present or core positioning; `Partial/Future/Unknown` = present partially, adjacent, or uncertain from desk research; `—` = no clear evidence from current research.

| Platform | Academy/club management | Payments/registrations | Scheduling | Communication | Parent/player app | Coach mobile app | Offline-first pitch workflow | Position trial engine | Fixed-position development | Physical/gym mode | Mental/behavioral/wellness foundation | Arabic/RTL-first | MENA payment/manual activation readiness | Public booking marketplace | Video/wearable integration | Multi-sport expansion |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 360Player | Strong | Strong | Strong | Strong | Strong | Strong | Partial/Future/Unknown | Partial/Future/Unknown | Partial/Future/Unknown | Partial/Future/Unknown | — | — | — | — | Partial/Future/Unknown | Strong |
| TeamSnap | Strong | Strong | Strong | Strong | Strong | Partial/Future/Unknown | — | — | — | — | — | — | — | — | Partial/Future/Unknown | Strong |
| SportsEngine | Strong | Strong | Strong | Strong | Strong | Partial/Future/Unknown | — | — | — | — | — | — | — | — | — | Strong |
| LeagueApps | Strong | Strong | Strong | Strong | Strong | Partial/Future/Unknown | — | — | — | — | — | — | — | Partial/Future/Unknown | — | Strong |
| Spond | Partial/Future/Unknown | Partial/Future/Unknown | Strong | Strong | Strong | Partial/Future/Unknown | — | — | — | — | — | — | — | — | — | Strong |
| Heja | — | — | Strong | Strong | Strong | Partial/Future/Unknown | — | — | — | — | — | — | — | — | — | Strong |
| Pitchero | Partial/Future/Unknown | Strong | Partial/Future/Unknown | Strong | Partial/Future/Unknown | — | — | — | — | — | — | — | — | — | — | Strong |
| Hudl/Wyscout | — | — | — | Partial/Future/Unknown | — | Partial/Future/Unknown | — | Partial/Future/Unknown | — | — | — | — | — | — | Strong | Partial/Future/Unknown |
| Catapult | — | — | — | — | — | Partial/Future/Unknown | — | — | — | Strong | Partial/Future/Unknown | Partial/Future/Unknown | — | — | Strong | Strong |
| Playermaker | — | — | — | — | Partial/Future/Unknown | Partial/Future/Unknown | — | — | — | Strong | — | — | — | — | Strong | — |
| Playtomic | Partial/Future/Unknown | Strong | Strong | Partial/Future/Unknown | Strong | — | — | — | — | — | — | — | — | Strong | — | — |
| SCRIPE target | Strong | Partial/Future/Unknown | Strong | Partial/Future/Unknown | — | Strong | Strong | Strong | Strong | Strong | Strong | Strong | Strong | Partial/Future/Unknown | Partial/Future/Unknown | Strong |

### 4.1 Matrix Conclusion

The market is crowded around operations, payments, scheduling, communication, and family apps. The market is less clearly crowded around a **football-first, coach-offline, position-trial, fixed-position-development, academy-governance engine built for Arabic/MENA small and medium academies**. This is the wedge to validate.

---

## 5. Egypt/MENA Opportunity Hypotheses

| ID | Hypothesis | Rationale | Validation |
|---|---|---|---|
| H-001 | Small/medium academies are under-tooled | They likely rely on WhatsApp, spreadsheets, paper attendance, and memory-based coach evaluation. | Interview 20 academies; ask for current tools, payment tracking, evaluation method, and report process. |
| H-002 | Owner pain is visibility, not just admin | Owners may care less about fancy football science and more about whether coaches are doing their jobs and whether players are progressing. | Show owner dashboard concept and ask what would make them pay monthly. |
| H-003 | Coach pain is time and friction | If mobile input is slow, coaches will reject it even if management likes it. | Run prototype timing tests: attendance under 60 seconds, quick eval under 30 seconds per player. |
| H-004 | Head coach pain is standardization | Head coaches need consistent evaluation across branches/coaches. | Interview head coaches about current rubrics and how they approve/fix positions. |
| H-005 | Parents are monetization/value later | Parents are not MVP users but will become important for retention and proof of value. | Ask academies whether formal reports help justify fees and renewals. |
| H-006 | Arabic/RTL is a meaningful wedge | Global platforms may have weak Arabic/RTL/local payment/manual activation coverage. | Test competitor Arabic support, local payment support, and adoption in Egypt/MENA. |
| H-007 | Manual payment activation is practical | Gateway readiness may lag. Manual payment tracking lets sales validate before payment integration is ready. | Pilot with manual invoices/receipts and track operational friction. |
| H-008 | Booking is attractive but distracting | Field booking creates a different B2C marketplace problem. | Validate separately after academy-side demand is proven. |
---

## 6. Positioning Strategy

### 6.1 Bad Positioning

- ❌ All-in-one sports management software
- ❌ Football academy CRM
- ❌ Booking app for academies
- ❌ AI football coach
- ❌ FIFA-based certified academy system
- ❌ ERP for sports clubs

Why bad: these are either too generic, too broad, too risky legally, or too easy to compare against mature global platforms.


### 6.2 Strong Positioning

- ✅ MENA-first Football Academy Operating System
- ✅ Coach Intelligence and Player Development Evidence Platform
- ✅ Structured player evaluation and position-trial system for football academies
- ✅ Academy governance + Flutter coach app + position evidence engine
- ✅ From coach memory to academy intelligence

### 6.3 One-Line Market Message

> SCRIPE Football Academy OS helps football academies run their operations and prove player development through a Flutter coach app, structured evaluations, position trials, fixed-position development, and management dashboards.


### 6.4 Founder/Internal Message

> This is not a sports admin app. It is the first SCRIPE super-vertical: a football-first wedge that uses SCRIPE horizontal modules to become the operating system for sports academies, starting with coach-side player intelligence.

---

## 7. ICP Segmentation

| Segment | Customer | Size signal | Current ops style | Fit | Risk |
|---|---|---|---|---|---|
| A1 | Small football academy | 50–150 players | Owner-led, WhatsApp/manual operations | Fast sale, low budget, strong need | High churn if onboarding is weak |
| A2 | Medium football academy | 150–700 players | Multiple coaches, squads, maybe branches | Best first ICP: painful enough and reachable | Needs credible reporting, permissions, data import |
| A3 | Large academy / franchise | 700–5,000+ players | Branches, hierarchy, finance complexity | High value and strategic | Longer sales, more customization |
| A4 | Club academy | Professional or semi-pro club youth sector | More technical staff, higher standards | High credibility if won | May demand video/wearables/integrations |
| A5 | Sports center / facility | Pitches + training programs | Booking + coaching + payments | Future expansion | Different product: marketplace/scheduling |

**Recommended first ICP:** A2 medium football academies, plus selected A1 academies for quick pilots. Avoid A4 first unless a strategic relationship appears.

---

## 8. MVP Scope Implications From Market Research

### 8.1 Keep In MVP

- Academy-side admin portal
- Flutter coach app
- Player registry
- Guardian data only, no portal
- Coaches/staff/squads/age groups
- Training sessions and attendance
- Quick evaluation and detailed evaluation
- Position Trial Engine
- Fixed position development
- Physical/gym mode foundation
- Mental/behavioral/wellness restricted fields
- Scrimmage/match-like mode foundation
- Internal management/head-coach reports
- Manual payment tracking/manual activation
- Analytics foundation
- Arabic/English and RTL/LTR from first release

### 8.2 Keep Out of MVP

- Parent portal login
- Player portal login
- Public booking marketplace
- Full automatic payments if legal/provider setup is not ready
- Full AI recommendations
- Video analysis/computer vision
- Wearable integrations
- Equipment marketplace
- Nutrition/medical provider marketplace
- Hotels/tournament travel
- Multi-sport UI/market launch

### 8.3 Architectural Hooks Required In MVP

- Player and guardian data model must support future portal accounts.
- Evaluation forms must be versioned.
- Metric definitions must be configurable and tenant-aware.
- Scoring must be explainable and auditable.
- Offline sync must be idempotent.
- Sensitive fields must support field-level permission and masking.
- Position decisions must support head-coach approval/override with reason.
- Reports must be export-permission-controlled.
- Payment activation must be decoupled from automatic gateway providers.
- Sports Core must be general enough for later multi-sport packs.
---

## 9. Customer Discovery Plan

### 9.1 Target Interview Counts

| Persona | Minimum interviews | Purpose |
|---|---:|---|
| Academy owners | 10 | Buying pain, budget, dashboard value, pricing. |
| Academy directors/admins | 8 | Operational workflows, registrations, players, fees, reports. |
| Head coaches | 8 | Evaluation governance, position fixation, coach standardization. |
| Active coaches | 12 | Mobile friction, attendance/evaluation realism. |
| Physical/medical staff | 4 | Sensitive data, physical/gym/wellness boundaries. |
| Parents | 6 | Future report value; not MVP user. |
| Sports centers/pitch owners | 5 | Phase 2 booking validation. |

### 9.2 Owner Interview Script

1. How many players, coaches, squads, and branches do you manage?
2. What tools do you currently use for attendance, payments, players, reports and coach management?
3. What do you not know today that you wish you knew every week?
4. How do you know if a coach is actually improving players?
5. Do parents ask for reports or proof of development?
6. How do you handle late payments and renewals?
7. Would you pay for a system that tracks player development evidence and coach activity? What would the price need to be?
8. What would stop your coaches from using a mobile app?
9. What data would you consider too sensitive to store?
10. Would you start with manual activation/payments before automatic online payments?

### 9.3 Coach Interview Script

1. Walk me through a normal training session from arrival to finish.
2. How do you track attendance now?
3. How do you remember player observations after several weeks?
4. How often do players change positions during training?
5. What makes a player suitable for a position?
6. What would be too slow to enter during the session?
7. What could be entered after the session instead?
8. Would offline mode matter at your training ground?
9. What would make you trust or reject a fit score?
10. Do you accept head-coach review/override if the system records the reason?

### 9.4 Prototype Tests

| Test | Success question |
|---|---|
| Attendance timing | Can coach mark 20 players in under 60 seconds? |
| Quick eval friction | Can coach evaluate a player in under 30 seconds from pitch tap? |
| Offline stress | Can a full session be captured offline and synced without duplicates? |
| Position trial comprehension | Does head coach understand why trial status/recommendation happened? |
| Dashboard value | Does owner find weekly dashboard worth paying for? |
| Sensitive data trust | Do staff understand field masking and access levels? |
---

## 10. Pricing Hypotheses

| Tier hypothesis | Target | Scope | Pricing direction | Notes |
|---|---|---|---|---|
| Starter Academy | Small academies | Up to 150 players / limited coaches | Monthly local subscription or annual discount | Manual activation initially |
| Growth Academy | Medium academies | Up to 700 players / branches / reports | Higher recurring + onboarding | Best first revenue tier |
| Pro Academy | Large academies/franchises | Multi-branch, advanced reports, custom onboarding | Quote-based | Needs account management |
| Club/Enterprise | Semi-pro/pro club academies | Custom data governance, integrations, support | Enterprise quote | Not first target unless strategic |

**Do not lock final pricing from desk research.** Pricing must be tested in interviews and pilots. The important early decision is pricing architecture: support manual activation and future gateway automation.

---

## 11. Competitive Battlecards

### If buyer says: We can use 360Player.
Reply: 360Player is a strong broad platform. SCRIPE is not trying to be a generic global club tool first; it is built for MENA football academies with Arabic/RTL, offline Flutter coach workflows, position trial evidence, fixed-position development and SCRIPE enterprise tenant/branch governance.

### If buyer says: We only need WhatsApp and Excel.
Reply: WhatsApp and Excel coordinate people but do not preserve player development evidence, standardize coach evaluation, or give management reliable progress dashboards.

### If buyer says: TeamSnap/Spond is enough.
Reply: They are strong for schedules and communication. SCRIPE focuses on evidence-backed football player development and coach intelligence, not just family/team coordination.

### If buyer says: We will build our own app.
Reply: Building offline sync, permissions, player evaluation, reports, dashboards, tenant architecture, and mobile UX from scratch is expensive and risky. SCRIPE gives the academy a ready operating system.

### If buyer says: Does FIFA certify it?
Reply: No. The engine is research-informed and configurable. It can use public FIFA Training Centre materials as references, but SCRIPE will not claim certification unless officially obtained.

---

## 12. Risk Register

| ID | Risk | Severity | Why it matters | Mitigation |
|---|---|---|---|---|
| R-001 | Coach adoption failure | High | Mobile app too slow or too much data entry. | Prototype fast; optimize for under-60-second workflows; allow post-session detail. |
| R-002 | Too broad scope | High | Booking/parents/AI/equipment distract from wedge. | Strict MVP guardrails; keep future hooks only. |
| R-003 | 360Player comparison | Medium/High | Buyer compares to broader global platform. | Narrow positioning around MENA football academy evidence engine. |
| R-004 | Weak local willingness to pay | High | Academies may want value but resist subscription. | Pilot pricing interviews; start with manual activation; prove retention/renewals. |
| R-005 | Sensitive youth data concerns | High | Medical/wellness/guardian data increases trust burden. | Permissions, masking, audit, consent readiness, export controls. |
| R-006 | Bad scoring credibility | High | Coaches reject black-box scoring. | Explainable scoring, coach-configurable weights, override with reason. |
| R-007 | No local competitor means no budget category | Medium | If market not used to paying for software, sales cycle may require education. | Sell owner visibility and parent-proof future value, not software features. |
| R-008 | Research bias | Medium | Desk research overfits global sources. | Field validation in Egypt/MENA before heavy build. |
---

## 13. Field Validation Scorecard

Use this to decide whether to build, narrow, or pivot.

| Validation area | Green signal | Decision | Red signal response |
|---|---|---|---|
| Pain intensity | Owner/head coach rates problem ≥ 8/10 | Proceed | If <6/10, reposition. |
| Current workaround pain | Academy uses messy WhatsApp/Excel/paper and complains | Proceed | If current tools satisfy, wedge weak. |
| Coach workflow fit | Coach can realistically use app during session | Proceed | If not, move more entry to post-session. |
| Position trial demand | Head coach cares about multi-session position decisions | Proceed | If weak, focus more on academy governance. |
| Willingness to pay | At least 5 pilots accept paid pilot or LOI | Proceed | If free-only interest, rework pricing/value. |
| Data sensitivity acceptance | Academies accept stored restricted data with controls | Proceed | If not, restrict sensitive fields in MVP. |
| Competitive differentiation | Buyers understand why not just TeamSnap/Spond/Excel | Proceed | If not, messaging unclear. |
---

## 14. Research Backlog

- Verify if 360Player has meaningful Arabic/RTL support, MENA payment options, and regional adoption.
- Search app stores in Egypt/Saudi/UAE for football academy management, coach evaluation, and field booking apps.
- Interview 20 Egyptian football academies in Cairo/Giza/Alexandria/Mansoura and record actual tools used.
- Map local football field booking behavior: WhatsApp, Facebook pages, Google Maps, third-party apps, manual calls.
- Analyze payment readiness: Instapay, Vodafone Cash, bank transfer, Paymob/Fawry/PayTabs/Mada/STC Pay depending market.
- Create list of 50 target academies and classify by player count, branches, public/private, pricing, social media activity.
- Review public FIFA Training Centre references into a metric-library appendix without claiming certification.
- Review Egyptian child data/privacy implications and terms/consent language before collecting guardian/medical data.
- Validate Flutter offline sync architecture against real training-ground internet conditions.
- Create competitor teardown screenshots manually for 360Player, TeamSnap, Spond, Heja, and local apps.
---

## 15. Source Appendix

| Source | URL | Why it matters |
|---|---|---|
| 360Player official website | https://www.360player.com/ | Features listed include payments/registrations, communication, scheduling, websites, training/season planning, video, statistics, player development, and multi-sport support. |
| AS.com report on 360Player | https://as.com/futbol/360player-la-app-de-referencia-de-barca-academy-y-rafa-nadal-academy-acelera-su-expansion-n/ | Reported 450,000+ users in 50 countries, elite academy usage, and €20M+ investment. |
| TeamSnap official website | https://www.teamsnap.com/ | TeamSnap ONE includes registration/payments, rosters, schedules, communications, coaching resources, parent app, live streaming. |
| SportsEngine HQ official website | https://www.sportsengine.com/hq/ | SportsEngine HQ lists financials, registration, website, communication, mobile app, scheduling, eligibility, memberships, volunteers, private lessons, safety/background checks. |
| LeagueApps official website | https://leagueapps.com/ | Youth sports platform covering registration, payments, communication, scheduling, reporting, facilities, mobile app, websites, analytics. |
| Spond official website | https://www.spond.com/ | Team/club app with events, invites/reminders, file storage, messaging, payments, guardian handling, club management. |
| Heja official website | https://www.heja.io/ | Team communication and scheduling app, free, for teams/families/coaches, trusted by 500,000+ teams according to site. |
| Pitchero official website | https://www.pitchero.com/ | Club website/app, member registration, low-cost payments, team management, communications, fundraising. |
| Hudl product pages | https://www.hudl.com/products/hudl | Video, coaching, Focus cameras, fan engagement, and operations products including communication, scheduling, management, registration. |
| Wyscout / Hudl | https://wyscout.hudl.com/ | Football scouting/video/data platform category. |
| Catapult official website | https://www.catapult.com/ | Athlete monitoring, recruiting/scouting, video analysis, football and multiple sports; 128+ countries, 40+ sports, 5,500+ elite teams according to site. |
| Playermaker official website | https://www.playermaker.com/ | Wearable soccer performance tracker with real-time motion tracking, left/right foot analysis, practice/match mode, coach dashboard, benchmarks. |
| Playtomic official website | https://playtomic.com/ | Racket-sports booking/community marketplace: find, book, join community, court booking and player app. |
| Playfinder reference | https://en.wikipedia.org/wiki/Playfinder | Sports facility booking marketplace category reference. |
| FIFA Training Centre — Talent Development | https://www.fifatrainingcentre.com/en/practice/talent_development.php | Talent development, high-quality youth academies, dynamic methodology, position-specific training references. |
| FIFA Training Centre — Grassroots | https://www.fifatrainingcentre.com/en/practice/grassroots.php | Age-specific grassroots/youth coaching guidance and inclusive player-centred development. |
| FIFA Enhanced Football Intelligence | https://www.fifatrainingcentre.com/en/fifa-to-introduce-enhanced-football-intelligence-at-fifa-world-cup-2022.php | Modern metrics such as possession control, line breaks, pressure on ball, phases of play; data + technical interpretation. |
| Mahd Sports Academy official website | https://mahd.gov.sa/en | Saudi national sports academy: talent identification, development, current sports including football, athletics, judo, taekwondo. |
| Reuters Egypt grassroots sports article | https://www.reuters.com/sports/tiny-hall-far-cairo-club-forges-egyptian-girls-olympic-wrestling-dreams-2025-12-22/ | Qualitative signal: grassroots clubs can be underfunded and resource-constrained; validation needed for football academies specifically. |
| Business Insider youth sports investment / GameChanger articles | https://www.businessinsider.com/dicks-sporting-goods-youth-sports-app-expected-100-million-revenue-2024-5 | Youth sports apps can become meaningful businesses when they combine engagement, media, and operations. |
---

## 16. Final Research Conclusion

The opportunity is not a blank-space opportunity; it is a wedge opportunity. The global market proves that clubs and academies use software for operations and development. The most dangerous adjacent competitor is 360Player because it already combines management and player development across multiple sports. The best SCRIPE wedge is to be sharper and more local: football academies in MENA, Arabic/RTL, academy-side first, Flutter offline coach app, position-trial evidence, fixed-position development, and SCRIPE enterprise-grade tenant/branch/security/analytics foundation.


The next artifact should be either:

1. **Validation Interview Pack** — forms, scripts, scoring sheet, pilot offer, WhatsApp outreach messages; or

2. **Competitor Teardown Pack** — profile pages for every competitor with screenshots/features/pricing notes; or

3. **MVP PRD v1** — if we decide desk research is enough to start product specification.


Recommendation: create the **Validation Interview Pack** next, because field validation is now more valuable than more desk research.


---
# Appendix A — Detailed Competitor Evaluation Templates

## 360Player — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Global all-in-one club management + development platform |
| Most relevant capabilities | Payments/registrations, Communication, Scheduling, Websites, Training/season planning, Video, Statistics, Player development, Multi-sport |
| Threat to SCRIPE | Direct/adjacent: strongest known strategic competitor |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | High. Competes on breadth and credibility. SCRIPE must not position as generic club management. It must win with MENA-first football academy intelligence, Arabic/RTL, offline Flutter coach workflow, and position-trial evidence. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## TeamSnap — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Youth sports team, club and league management |
| Most relevant capabilities | Registration, Payments, Rosters, Schedules, Communications, Coaching resources, Parent app, Live streaming |
| Threat to SCRIPE | Adjacent operations competitor |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | Medium/High in English-speaking markets. Less focused on football academy position intelligence. Useful benchmark for parent/family workflows later. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## SportsEngine HQ — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Youth sports organization management |
| Most relevant capabilities | Financials, Registration, Website, Communication, Mobile app, Scheduling, Eligibility, Memberships, Volunteers, Private lessons, Safety/background checks |
| Threat to SCRIPE | Adjacent operations competitor |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | High in US-style youth sports organizations. Strong ops stack; SCRIPE should avoid generic US league-management battle at launch. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## LeagueApps — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Youth sports management platform |
| Most relevant capabilities | Registration, Payments, Communication, Scheduling, Reporting, Facilities, Mobile apps, Websites, Analytics |
| Threat to SCRIPE | Adjacent operations/facilities competitor |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | Medium/High. Strong operations and revenue management. Less focused on coach-evidence/position trial as wedge. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## Spond — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Team/club app and club management |
| Most relevant capabilities | Events, Invites/reminders, File storage, Messaging, Payments, Guardians, Club management, Courses/academies |
| Threat to SCRIPE | Communication + club ops competitor |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | Medium. Could satisfy small teams who need simple communication/payments. Not a deep academy intelligence system. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## Heja — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Team communication and scheduling |
| Most relevant capabilities | Schedule, Availability, Messaging, Family/team comms, Fundraising |
| Threat to SCRIPE | Communication competitor |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | Low/Medium. Great simple team app but not full academy intelligence. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## Pitchero — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Sports club website/app/management |
| Most relevant capabilities | Website/app, Payments, Member registration, Team management, Content/comms, Fundraising |
| Threat to SCRIPE | Club presence + operations competitor |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | Medium. Strong for volunteer-run clubs and web presence. Not the same as coach evidence intelligence. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## Hudl / Wyscout — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Video/scouting/performance analysis |
| Most relevant capabilities | Video, Scouting, Match analysis, Cameras, Team communication/ops add-ons |
| Threat to SCRIPE | Future integration / high-performance competitor |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | High at elite/pro layer, but not the first small-academy wedge. Later integration category. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## Catapult — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Athlete monitoring + video + scouting |
| Most relevant capabilities | Athlete monitoring, Video analysis, Recruiting/scouting, Elite-team workflows |
| Threat to SCRIPE | Hardware/data competitor/future integration |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | High at elite performance layer. Not a cheap/simple academy management replacement. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## Playermaker — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Foot-worn soccer wearable/player tracker |
| Most relevant capabilities | Real-time motion, Left/right foot analysis, Game/practice mode, Coach dashboard, Benchmarks |
| Threat to SCRIPE | Performance hardware competitor/future integration |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | Medium. Could become integration later. SCRIPE should not require hardware in MVP. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## Playtomic — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Racket-sports court booking/community app |
| Most relevant capabilities | Find courts, Book courts, Community, Leveling system, Match history |
| Threat to SCRIPE | Booking marketplace benchmark |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | Not MVP competitor. Important Phase 2/3 benchmark for public booking marketplace. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## Playfinder — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Sports facility booking marketplace |
| Most relevant capabilities | Venue discovery, Facility booking, Secure payment/calendar workflows |
| Threat to SCRIPE | Booking marketplace benchmark |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | Future booking benchmark. Not core Academy Intelligence MVP competitor. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


## Mahd Sports Academy — Evaluation Template

| Dimension | Notes |
|---|---|
| Primary buyer | To be confirmed through website review / sales calls. |
| Primary users | Admins, coaches, players, parents/families depending product category. |
| Core pain solved | Institutional sports academy benchmark |
| Most relevant capabilities | Talent identification, Talent development, Multi-sport strategy, Football + other sports |
| Threat to SCRIPE | Not software competitor, but strategic benchmark |
| Where SCRIPE should not compete head-on | Generic operations breadth unless required for MVP adoption. |
| Where SCRIPE can differentiate | Validates regional importance of structured talent development, but does not prove software demand among small/medium private academies. |
| Arabic/RTL evidence | Unknown unless explicitly found; must validate. |
| MENA payment evidence | Unknown unless explicitly found; must validate. |
| Offline coach workflow evidence | Unknown/partial unless explicitly found; must validate. |
| Position-trial evidence engine evidence | Unknown/partial unless explicitly found; must validate. |
| Takeaway | Use as benchmark, not as product blueprint. |


---
# Appendix B — MVP Feature Validation Cards

## Academy setup

**Description:** Owner can create/activate academy tenant and configure basic academy profile.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Branch setup

**Description:** Academy can create branches and assign squads/coaches.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Coach/staff management

**Description:** StaffMember from SCRIPE HRMS links to CoachSportProfile.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Player registry

**Description:** Player is not User; player profile stores sports fields and guardian links.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Guardian data

**Description:** Data only in MVP, no login.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Squads

**Description:** Age-group/team organization with coaches and capacity.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Training session

**Description:** Session planning and execution container.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Attendance

**Description:** Mobile bulk-friendly attendance.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Interactive pitch

**Description:** Coach can select player on pitch and evaluate quickly.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Quick evaluation

**Description:** Low-friction capture during session.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Detailed rubric

**Description:** Versioned and configurable evaluation form.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Position trial

**Description:** Multi-session trial with minimum evidence requirements.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Fixed position development

**Description:** Baseline, strengths, gaps and plan after fixation.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Scrimmage mode

**Description:** Match-like mode for pressure, transitions, tactical discipline.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Physical/gym mode

**Description:** Foundation for speed/endurance/agility/strength/power/flexibility.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Mental/behavioral/wellness

**Description:** Restricted internal fields; not medical diagnosis.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Internal reports

**Description:** Coach/head coach/management reports only.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Manual finance activation

**Description:** Manual payment entry and activation until gateways ready.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.

## Analytics dashboard

**Description:** Owner/head coach command center.

**Must validate:**

- Does the target academy understand the value?
- Who enters the data?
- Who reviews the output?
- How often is it used?
- What would make it unusable?
- What would make it worth paying for?

**Build note:** Must include tenant scoping, permission key, audit where mutation, analytics event where meaningful, Arabic/English labels, loading/empty/error states, tests, and documentation.
