# SCRIPE Sports Academy OS - Validation Interview Pack

**Football Academy Management + Coach Intelligence | Discovery Sprint 0**

**Version:** v1.0 EN | **Date:** July 2026

This file is the field-validation pack for SCRIPE Sports Academy OS. Its purpose is not to prove our idea is correct; its purpose is to discover reality: is the pain real, who will pay, what belongs in the MVP, what must be deferred, and what should not be built.

# 0. Who is this pack for?

| Type | Usage |
| --- | --- |
| External interview questions | Asked to real market participants: owners, head coaches, daily coaches, administrators, and physical/medical staff. The goal is to discover truth, not validate our bias. |
| Internal analysis questions | Completed by the SCRIPE team after each interview: scoring, MVP impact, build/defer/no-build decisions, and product changes. |
| Deferred questions | Parent, player, and public booking questions are preserved for later phases. They are not MVP validation targets. |

Summary: SCRIPE uses the internal sections for analysis and decision-making. The interview questions are used with real market participants: academy owners, technical directors, daily coaches, operations staff, and physical/medical staff. Parents and players are deferred for later phases and are not part of the current MVP validation.

# 1. Locked decisions

| ID | Decision | Meaning |
| --- | --- | --- |
| LV-001 | First wedge | Football Academy Management + Coach Intelligence for small and mid-sized football academies first, while designing for large academies, branches, franchises, and future sports. |
| LV-002 | MVP users | Academy-side users only: owner/director, head coach, coaches, operations/finance, and optional physical/medical staff. No Parent Portal or Player Portal in the MVP. |
| LV-003 | Coach app | Flutter Coach App from day one. It must be offline-first, fast on the pitch, and designed around real training pressure. |
| LV-004 | Core differentiation | Position Trial, Player Development, Fixed Position Development, Physical/Gym Evaluation, and evidence-based coach workflows must be part of Release 1. |
| LV-005 | Payments | Build the payment architecture, but allow manual activation and manual payment tracking if automated gateways are delayed by company/legal/payment-provider readiness. |
| LV-006 | Booking | Field/Facility Booking is a later phase, not the MVP. The architecture must prepare it as a horizontal Scheduling/Booking capability. |
| LV-007 | Sports Core | Build a generic Sports Core from the start, but implement, market, and sell football-first. |
| LV-008 | References | The development engine is research-informed using public references such as FIFA Training Centre, coaching methodology, sports-science literature, and academy interviews. Do not claim FIFA certification unless it is formally obtained. |
| LV-009 | Platform strategy | All apps belong to SCRIPE as one multi-tenant platform. Do not build a separate app per academy by default. |
| LV-010 | Horizontal foundation | The sports vertical must sit on SCRIPE horizontal modules. It must not reinvent CRM, Finance, HRMS, Analytics, Documents, Communication, WorkManagement, or Workflow inside the football module. |

# 2. Who should we interview?

| Person | Why we ask them |
| --- | --- |
| Academy Owner / Director | Buyer, budget owner, commercial pain, player count, branches, subscriptions, reporting needs, willingness to pay, and pilot readiness. |
| Head Coach / Technical Director | Training governance, player evaluation, position decisions, coach quality control, data reliability, internal reporting, and academy methodology. |
| Daily Coach | Real pitch workflow, mobile usage, data-entry speed, offline needs, attendance, notes, player evaluation, and adoption risk. |
| Operations / Finance / Admin | Registrations, subscriptions, payment tracking, WhatsApp, Excel, attendance operations, player records, and daily admin workload. |
| Fitness / Physical Trainer | Physical tests, gym sessions, speed, endurance, strength, readiness, workload, and link between physical progress and football development. |
| Physio / Medical Staff - if available | Injuries, medical restrictions, sensitive fields, return-to-play workflow, visibility, and approval rules. |
| Parent / Guardian - deferred | Not in the MVP. Interview only later for parent-safe reports, perceived trust, and future portal value. |

# 3. Interview operating rules

- Ideal interview length: 30-45 minutes. On-site observation: 60-90 minutes.
- Do not pitch the solution in the first 10 minutes. Start with their current reality.
- Do not ask: "Would you like an app?" Ask: "When did this problem last happen? What did you do?"
- Ask for real artifacts: Excel sheets, WhatsApp workflows, evaluation forms, reports, schedules, attendance sheets, receipts, and player records.
- Capture exact phrases from the customer. Their words will become future sales copy, showcase copy, and onboarding language.
- Separate buyer opinion from user opinion. The academy owner pays. The coach uses the app. Both matter.
- Do not let future features distort MVP validation. Booking, parent portals, player portals, AI, video, and marketplace features are later phases.
- End every interview with: "What should we absolutely not build first?"

# 4. Academy Owner / Director questions

- Tell me about the academy: number of players, branches, age groups, squads, coaches, and current operating process.
- What are the top 3 operational problems that repeat every week: attendance, subscriptions, schedules, reports, parent complaints, coach coordination, or something else?
- How do you know a player is actually improving? Who sees the evidence: management, head coach, daily coach, or parents?
- When a parent asks, "What exactly improved in my child?", how do you answer today?
- Do different coaches evaluate players differently? Does this create conflict in position decisions or player development?
- Do players move between positions? Who decides, how often, and what evidence is used?
- If you have branches, how do you compare branch performance, coach quality, player progress, or attendance quality across branches?
- What tools do you use today: Excel, WhatsApp, notebooks, Google Sheets, paper forms, another system? What breaks or gets forgotten?
- If a coach app could produce evidence and management reports, who would use it? Who would resist it?
- What minimum value would make you pay monthly: management only, player evaluation, reports, attendance, payment tracking, or position intelligence?
- Would you pay more if the system reduced parent complaints or helped prove training quality?
- Would you prefer a free pilot, paid pilot, or discounted pilot? How many players, coaches, and branches should be included?
- What would make you stop using the system after one month?

# 5. Head Coach / Technical Director questions

- How do you currently design player development programs? Do you have a seasonal plan?
- How do you define a player's main position? When do you decide to test the player in another position?
- How many sessions are needed before judging a player in a position?
- What metrics matter per position: winger, striker, center back, full back, defensive midfielder, goalkeeper?
- Do you care more about qualitative notes, numeric scores, or both?
- How do you review coach evaluations today? Is there approval, moderation, or technical review?
- Does the academy use a standard rubric, or does every coach work differently?
- What is the difference between evaluating a training drill, a small-sided game, and an 11v11 scrimmage?
- How do you handle a player whose performance changes by position, teammate, opposition level, or tactical role?
- What reports do you need for management? Who should see what?
- If the system provides a recommendation, would you trust it? What evidence must it show?
- What is the most dangerous mistake software could make in player evaluation?
- Which evaluation fields should be academy-standard and which should be coach-configurable?

# 6. Daily Coach questions

- During a normal training day, when can you realistically use a phone: before training, during training, after training, or only during breaks?
- What is the maximum acceptable time to evaluate one player during a session: 10 seconds, 30 seconds, 1 minute, or more?
- Do you prefer quick mode, detailed mode, or both? When would each be used?
- If the internet is weak on the pitch, what must still work offline?
- Would a pitch view help? Would you drag players to positions, select from a list, scan QR codes, or use squad groups?
- Which fields are impossible to fill during training? Which are easy?
- How would you prefer to create notes: voice, predefined tags, typing, rating buttons, or quick observations?
- Would QR/player scan help confirm identity, or is a squad list enough?
- What would make you reject the app: speed, too many fields, login friction, sync problems, management pressure, or unclear value?
- What is the first screen that should open when you start a training session?
- If you must evaluate 20 players in 60 minutes, what would the ideal UX look like?
- Would you accept head coach review/approval of your evaluations? What would make that fair?
- What should the app never ask you to do during a live session?

# 7. Operations / Finance / Admin questions

- How is a player registered today: player data, guardian data, subscription, photos, documents, medical notes, and squad assignment?
- How do you track attendance and absence? Is attendance linked to subscriptions, reports, or parent communication?
- How do you track payments today: cash, bank transfer, wallet, cards, notes, Excel, or manual receipts?
- What payment mistake happens most often: player paid but not recorded, expired subscription, discount error, duplicate record, or missing receipt?
- Do you need invoices and receipts in the MVP, or is payment status enough at first?
- Do you have packages, age-group programs, seasonal terms, monthly subscriptions, or per-session pricing?
- Is WhatsApp the main communication channel? With whom: parents, coaches, management, or branches?
- Which data must be protected and not visible to every staff member?
- Do you need Excel export? Who uses it and why?
- What is the most important daily operations dashboard?

# 8. Fitness / Physical / Medical questions

- What physical tests do you use today: speed, agility, endurance, strength, mobility, power, balance, or body composition?
- How often do you repeat tests: weekly, monthly, start/end of season, or only during trials?
- Should physical evaluation be separate from technical football evaluation?
- How do you connect physical progress to a player's football position or development plan?
- Do you run gym sessions? Do they need attendance and evaluation separate from football training?
- Which measurements are sensitive and should not be visible to all coaches?
- Do you need an injury/readiness flag that restricts specific activity?
- How do you handle return-to-training or return-to-play: stages, restrictions, approvals, and coach visibility?

# 9. Parent / Guardian questions - deferred, not MVP

- What kind of report would make you trust that your child is improving?
- Do you prefer numbers, simple explanation, visuals, or recommendations?
- Do you want to know the best position, or would early labeling concern you?
- What level of detail is appropriate and not too sensitive?
- Would you pay more for an academy that provides evidence-based development reports?

# 10. On-site observation checklist

- Number of players in one live session.
- Whether coaches use paper, mobile, memory, or assistants.
- Internet availability on the pitch.
- Whether operations staff are present on the ground.
- Whether players have IDs, QR codes, printed lists, or no identification.
- How players are grouped by age, level, squad, or program.
- Whether gym or physical testing exists.
- How parent communication happens today.
- How much time pressure the coach experiences.
- Whether the head coach can realistically monitor all coaches.
- What data is created but never becomes a report.

# 11. Post-interview scoring sheet

| Criterion | How to score | Range |
| --- | --- | --- |
| Pain severity | 0 = no real pain. 5 = weekly pain affecting operations, reputation, or revenue. | 0-5 |
| Current workaround weakness | How weak are Excel, WhatsApp, paper, memory, or existing tools? | 0-5 |
| Coach adoption risk | 0 = easy adoption. 5 = high resistance. This score is inverse-risk. | 0-5 inverse |
| Willingness to pay | Does the buyer see clear financial value? | 0-5 |
| Urgency | Do they need a solution soon, or is it only curiosity? | 0-5 |
| Position intelligence fit | Is position trial / development evidence a real buying driver? | 0-5 |
| Operational complexity | Players, branches, coaches, programs, and squads create enough complexity for SCRIPE to matter. | 0-5 |
| Pilot readiness | Can they provide real data, users, and sessions for a pilot? | 0-5 |
| Reference potential | Could they become a case study or refer other academies? | 0-5 |
| Strategic fit | Does this academy look like our first ICP or a one-off edge case? | 0-5 |

# 12. Decision rules after interviews

| Decision | Rule |
| --- | --- |
| Build now | Three or more interviews confirm the same pain, with score >= 4 in pain severity, position intelligence fit, and willingness/pilot readiness. |
| Defer | The need is useful but not a purchase driver now, or belongs to later phases such as parent portal, player app, booking, AI, or marketplace. |
| Do not build | No clear pain, existing workaround is enough, or the feature would create heavy data-entry burden for coaches. |
| Research more | Answers conflict, segment is unclear, competitors are stronger, or we lack enough field evidence. |

# 13. Pilot qualification checklist

| Criterion | Description |
| --- | --- |
| Suitable size | 100-1000 players, 3-20 coaches, one or more branches. |
| Management cooperation | Owner/director can join kickoff, provide real data, and evaluate outcomes. |
| Technical cooperation | Head coach is willing to review rubrics and adjust position criteria. |
| Coach participation | 2-5 coaches are willing to use the Flutter app in real sessions. |
| Initial data | Player list, squads, age groups, coaches, programs, schedules, and sessions are available. |
| Manual payment acceptance | If automated gateways are not ready, academy accepts manual activation/payment tracking. |
| Exclusions | Do not start with an academy that requires parent portal, public booking, or a custom app per academy as a condition for MVP. |

# 14. Outreach messages

| Recipient | Message |
| --- | --- |
| Academy owner message | We are building a SaaS platform for football academies that combines academy management with a coach app for player evaluation, position trials, and development evidence. We are not selling yet; we are interviewing experienced academy operators to understand the real workflow before building. Could we schedule a 30-minute call or visit? |
| Head coach message | We are designing a coach intelligence app for the pitch: attendance, quick evaluation, position trials, player development tracking, and internal management reports. We need to understand the real coaching workflow before we build it. Could we speak for 30-45 minutes? |
| Daily coach message | We want to understand a real training day: when you can use a phone, what makes evaluation easy, and what would make an app annoying or slow. This is not a sales meeting. It is to avoid building something heavy for coaches. |

# 15. Interview summary template

- Academy / person / role / date.
- Academy size: players, coaches, branches, programs.
- Top recurring pain.
- Current tools and workarounds.
- Is position intelligence important? Why?
- Most dangerous objection or adoption risk.
- What would they pay for?
- What should not enter the MVP?
- Final score.
- Decision: Build / Defer / Do not build / Research more.

# 16. Mini pilot offer

A first pilot should be limited: one branch, 2-5 coaches, 50-150 players, 4 weeks, using the Flutter Coach App for attendance, position-trial evaluations, and basic physical evaluation. Management should receive dashboards and internal reports. No parent portal, no player portal, no public booking, and no marketplace in the first pilot.

# 17. Kill criteria

- 8-10 ICP interviews show that position intelligence is not a real buying pain.
- Coaches reject data entry even in quick mode.
- Most academies only want payments/attendance at commodity pricing.
- The segment requires parent portal from day one, contradicting the MVP focus.
- The market demands custom implementation per academy and rejects multi-tenant SaaS.
- The pilot cannot produce reliable real usage data.

# 18. What to do after interviews

- Consolidate all interviews into one evidence matrix.
- Update the MVP Execution Blueprint based on what the market proves.
- Change entity model, permissions, reports, and screens only when evidence supports it.
- Build the showcase after validation, not before.
- Select 1-3 pilot academies using the pilot qualification checklist.
- Create a pilot success scorecard before writing production code.
