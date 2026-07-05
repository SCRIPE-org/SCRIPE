# SCRIPE Sports Academy OS — Ultimate Vision Bible

**Version:** 1.0  
**Date:** 2026-07-02  
**Status:** Strategic discovery and product-vision source of truth  
**Scope:** Multi-year vision for SCRIPE's football-first sports academy super-vertical.  
**Companion document:** `SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md`

> This document is the strategic reference for SCRIPE Sports Academy OS. It is intentionally large and explicit. It does not claim to be final market proof. It separates locked product decisions from assumptions and validation items. The goal is to prevent forgetting, hallucination, scope drift, and accidental rebuilding of SCRIPE horizontal modules inside the sports vertical.


# 0. Authority, Use, and Anti-Hallucination Protocol

| Rule | Meaning |
| --- | --- |
| Highest sports-vertical source | This document governs the long-term sports academy vision unless superseded by a later version. |
| Highest SCRIPE platform source | `SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md` governs platform/horizontal modules. |
| Legacy Pitchmark file status | The old Pitchmark spec is a valuable idea/archive source, but all single-client delivery assumptions are superseded. |
| Claims policy | Market claims, competitor claims, and football reference claims must carry source links or be marked as assumptions. |
| FIFA language policy | Allowed: “informed by public FIFA Training Centre references.” Forbidden: “FIFA-certified” unless officially obtained. |
| Scope policy | MVP does not include parent portal, player portal, public booking, marketplace, AI automation, wearables, or hotel/equipment ecosystem. |
| Architecture policy | Sports vertical consumes SCRIPE horizontal modules. It does not rebuild CRM/Finance/Analytics/Documents/etc. internally. |

# 1. Executive Vision

SCRIPE Sports Academy OS is a SaaS-native operating system for sports academies. The first wedge is football academies. The first commercial product combines academy management with coach intelligence: academy setup, branches, coaches, players, squads, sessions, attendance, Flutter coach app, player evaluations, position trials, fixed-position development, and internal reports for academy management.

The larger vision is a multi-year sports operating ecosystem: academy operations, coach workflows, player development evidence, facility booking, finance, parents/player portals, medical/fitness/nutrition, equipment inventory, tournament logistics, hotels, AI, video, and multi-sport packs. The product must be scoped narrowly in MVP but architected broadly from day one.


# 2. Locked Decisions Register

| ID | Area | Locked Decision |
| --- | --- | --- |
| D-001 | Product wedge | Football Academy Management + Coach Intelligence, not management-only and not intelligence-only. |
| D-002 | ICP | Start with small and medium football academies, while the architecture must support large academies, clubs, franchise networks, multi-branch operations, and future sports. |
| D-003 | Audience in MVP | MVP is academy-side only: owner, director, head coach, coaches, optional fitness/medical staff. No parent portal and no player portal in the MVP. |
| D-004 | Parent/guardian data | Parents/guardians exist as customer/contact data linked to player profiles, but they do not log in during MVP. |
| D-005 | Coach app technology | Coach mobile app is Flutter from day one. |
| D-006 | Evaluation scope | Quick evaluation + detailed rubric + position trial + fixed-position development + physical/gym + mental/behavioral + wellness/readiness foundations all exist in Release 1. |
| D-007 | Position Trial | Position Trial Engine is in the first release because it is the core differentiator. |
| D-008 | Payment approach | Build Finance/payment abstraction and manual activation/manual payment tracking first; automatic payment gateway integration follows when business/legal/payment-provider setup is ready. |
| D-009 | Field booking | Public field booking is Phase 2, not MVP, but Scheduling/Booking must be designed as a horizontal foundation. |
| D-010 | Sports strategy | Build a general Sports Core from the beginning, with football-first UI, football-first data packs, and football-first GTM. |
| D-011 | Reports | MVP reports are for academy management/coaches only. Parent-safe reports are architected but hidden until the parent phase. |
| D-012 | Research | Market research and football-development reference research must guide final product scope; desk research does not replace field validation. |
| D-013 | FIFA language | Use public FIFA Training Centre and football development references as research input; do not claim FIFA certification, partnership, or approval unless obtained. |
| D-014 | SCRIPE fit | This vertical must sit on SCRIPE horizontal modules and must not rebuild CRM, Finance, Documents, Analytics, Workflow, Communication, HRMS, Organization, or Inventory inside the vertical. |
| D-015 | App strategy | One SCRIPE-owned multi-tenant Coach App, not one app build per academy. Tenant branding/configuration is runtime. |
| D-016 | Data safety | Youth data, medical/wellness data, internal coach notes, and reports require role-based visibility, audit, consent readiness, export controls, and retention policy readiness. |
| D-017 | AI strategy | AI is future-assistive, not MVP-authoritative. AI never replaces coach judgment and must be explainable, permission-aware, and auditable. |
| D-018 | Competitive posture | Do not position as “nobody does sports management.” 360Player, TeamSnap, SportsEngine and others exist. Position as MENA-first, football-academy-first, coach-evidence-first, offline Flutter workflow, position intelligence. |
| D-019 | Release philosophy | Release 1 may be bounded in audience but must be architecturally enterprise-grade from day one. |
| D-020 | Validation | Before heavy build, validate with academy owners, head coaches, active coaches, and operations admins using structured interviews and pilot scripts. |

# 3. One-Sentence Product Definitions

| Audience | Definition |
| --- | --- |
| Founder/internal | A football-first academy operating system that turns coach observation into structured, long-term player development evidence. |
| Academy owner | A system to run the academy, manage coaches and players, see progress clearly, and prove that player development is being tracked professionally. |
| Head coach | A platform that helps standardize evaluation, position trials, development plans, and coaching quality across every squad and branch. |
| Coach | A fast offline Flutter app for attendance, pitch setup, quick evaluation, detailed evaluation, position trials, and player notes during real training. |
| Investor/future | A MENA-first sports academy cloud with a football wedge and a roadmap into bookings, payments, player/parent portals, performance, medical, equipment, travel, AI, and multi-sport verticalization. |

# 4. Why This Exists

Most small and medium academies operate through WhatsApp, notebooks, scattered spreadsheets, coach memory, and informal parent communication. The deepest pain is not only administration; it is the lack of reliable development evidence. A player may be judged from one bad day, placed in the wrong position, or lost because coaches cannot show progression clearly. Owners cannot see whether training quality is consistent across coaches and branches. Parents may ask for proof that their child is improving, but the academy may not have internal evidence ready.

The product opportunity is to professionalize academy operations while making player development evidence central. Operations gets the buyer in. Coach intelligence creates differentiation.


# 5. Source Pack

| Source | Type | Usage |
| --- | --- | --- |
| SCRIPE Ultimate Blueprint | Local project resource | SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md |
| Legacy Pitchmark master spec | Local uploaded discovery source | football_academy_player_performance_intelligence_master_spec.md |
| Pitchmark showcase HTML | Local uploaded visual/product source | index.html |
| Pitchmark proposal generator | Local uploaded proposal/design source | generate_proposal_fixed.py |
| 360Player official website | Club management, registrations, communication, scheduling, sports development, player development | https://www.360player.com/ |
| 360Player AS coverage | Investment/users/elite academy adoption reference | https://as.com/futbol/360player-la-app-de-referencia-de-barca-academy-y-rafa-nadal-academy-acelera-su-expansion-n/ |
| TeamSnap official website | Youth sports club/league management, registration, payments, schedules, communication | https://www.teamsnap.com/ |
| SportsEngine HQ official website | Registration, payments, scheduling, team app, financials, safety, organizations served | https://www.sportsengine.com/hq/ |
| FIFA Training Centre — Talent Development | Public football development references, talent coach programme, position-specific training | https://www.fifatrainingcentre.com/en/practice/talent_development.php |
| FIFA Training Centre — Grassroots and Youth | Age-specific youth coaching guidance and grassroots principles | https://www.fifatrainingcentre.com/en/practice/grassroots.php |
| Playtomic market article | Sports booking marketplace scale reference | https://cadenaser.com/nacional/2025/12/15/la-explosion-de-playtomic-la-plataforma-que-monopoliza-el-negocio-del-padel-en-espana-cadena-ser/ |
| Wyscout reference | Football scouting/video/data platform category reference | https://en.wikipedia.org/wiki/Wyscout |
| Catapult reference | Wearables/video/athlete-management category reference | https://en.wikipedia.org/wiki/Catapult_Sports |
| Playermaker reference | Football wearable tracking and FIFA Quality Programme reference | https://en.wikipedia.org/wiki/Playermaker |
| Mahd Sports Academy reference | MENA sports academy scale and multi-sport direction reference | https://en.wikipedia.org/wiki/Mahd_Sports_Academy |
| Right to Dream reference | Academy group and Egypt expansion signal reference | https://en.wikipedia.org/wiki/Right_to_Dream_Academy |

# 6. Market Research Snapshot

The global market is not empty. Multiple strong sports management platforms already exist. 360Player is the most strategically relevant adjacent competitor because it combines club management, payments/registrations, scheduling, communication, websites, training planning, video, statistics, and player development across multiple sports. TeamSnap and SportsEngine HQ are strong youth-sports operations platforms. Hudl/Wyscout are stronger in video/scouting/pro analysis. Catapult/Playermaker are wearable/performance-data platforms. Playtomic/Playfinder are booking marketplaces.

The early SCRIPE wedge should therefore avoid generic “sports management” positioning and instead focus on football academy development evidence: coach mobile workflow, offline pitch evaluation, position trial engine, fixed position development, academy governance, and MENA/Arabic/RTL readiness.

| Competitor / Category | Segment | Notable capabilities | Implication for SCRIPE |
| --- | --- | --- | --- |
| 360Player | Global club management + sports development | Club management, payments, registrations, communication, scheduling, websites, training planning, video, statistics, player development, multi-sport | Strongest known adjacent competitor. Competes on breadth. SCRIPE must win on MENA/Arabic/football-academy wedge, coach offline UX, position-trial evidence, SCRIPE enterprise foundation. |
| TeamSnap | Youth sports teams/clubs/leagues | Registration, payments, rosters, schedules, communication, coaching resources, parent app, streaming | Broad youth sports operations; less positioned as football academy position-intelligence engine. |
| SportsEngine HQ | Youth sports organization platform | Registration, payments, auto scheduling, team app, financials, eligibility, memberships, safety/background checks | Strong US organization ops. SCRIPE should not fight generic ops first; wedge on football academy development evidence and MENA localization. |
| LeagueApps | Youth sports registration/league management | Registration, payments, schedules, programs, communication | Operations-heavy category; competitor in future if SCRIPE expands to leagues/tournaments. |
| Spond / Heja | Team communication and scheduling | Team chat, calendar, attendance, payments depending region | Communication-first. Not deep academy intelligence. |
| Hudl / Wyscout | Football video/scouting/data | Video analysis, scouting, match analysis, player database | Higher-performance/professional layer. Future integration/adjacency, not first competitor for small academies. |
| Catapult / Playermaker | Wearables/performance tech | GPS/wearable metrics, physical load, movement data | Hardware/data-first. Future integration, not replacement for academy operations. |
| Playtomic / Playfinder | Sports facility booking marketplace | Court/pitch booking, payments, club/player marketplace | Future Booking phase. Different wedge than academy intelligence. |
| Local Excel/WhatsApp/manual processes | Actual strongest early competitor in Egypt/MENA SMB academies | Attendance in notebooks, fees on WhatsApp, coach memory, manual reports | Likely primary MVP enemy: not SaaS competitor, but behavior change and trust. |

# 7. Competition Feature Matrix

| Platform | Academy management | Coach mobile app | Offline-first eval | Position trial | Player development plans | Payments | Parent/player app | Booking marketplace | Video/wearables | Arabic/RTL/MENA-first | Multi-tenant SaaS | Football-first scoring engine |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SCRIPE target | Yes | Yes | Yes | Core | Core | Manual→Auto | Later | Later | Later integrations | Core | Core | Core |
| 360Player | Yes | Likely app | Unknown | Not primary positioning | Yes | Yes | Yes | No/limited | Video | No clear MENA-first | Yes | General sports |
| TeamSnap | Yes | Yes | Unknown | No | Coaching resources | Yes | Yes | No/limited | Streaming | No clear MENA-first | Yes | No |
| SportsEngine HQ | Yes | Team app | Unknown | No | No primary | Yes | Yes | Facilities ecosystem | Integrated services | No clear MENA-first | Yes | No |
| Hudl/Wyscout | No | No primary | No | No academy ops | Performance/scouting | No | No | No | Core | No | B2B pro | Data/video |
| Catapult/Playermaker | No | App/device | Device sync | No | Performance data | No | Player/team data | No | Core | No | Hardware ecosystem | Physical metrics |
| Playtomic/Playfinder | Facility side | No | No | No | No | Booking payments | Player booking | Core | No | Regional varies | Marketplace | No |

# 8. Research Reference Policy

The football-development engine must be research-informed, not certification-claimed. It can incorporate public references from FIFA Training Centre, football development frameworks, sports science papers, and coach interviews. Every metric pack must identify its source category: official public reference, academic literature, expert-interview-derived, academy-configured, or SCRIPE-derived historical data. The engine must remain coach-configurable because no single universal metric can objectively determine player quality across all ages, contexts, tactical models, and roles.


# 9. Business Model and Revenue Logic

| Model | When | Details |
| --- | --- | --- |
| B2B SaaS | MVP | Academies subscribe. Academy owner/director is buyer. Coaches and admins are users. |
| B2B2C | Post-MVP | Academy uses SCRIPE to serve players/parents through reports, portal, payments, communication. |
| B2C marketplace | Booking phase | Public users discover academies/fields/classes and book/pay through SCRIPE. |
| B2B2B | Franchise/network phase | Main academy or sports group controls sub-academies/franchises/partners. |
| Marketplace commission | Ecosystem phase | Equipment, kits, medical/nutrition/field/hotel partners can become commission channels. |

# 10. ICP and Segmentation

| Segment | Why attractive | Risk | Recommended approach |
| --- | --- | --- | --- |
| Small football academies 50–150 players | Fast decisions; painful manual ops | Low budget, low process discipline | Use simple packages and heavy onboarding templates |
| Medium academies 100–1000 players | Best first ICP: enough pain + budget + need for governance | May resist coach data entry | Primary target |
| Large academies / multi-branch | High value, strong need for governance | Longer sales and custom demands | Pilot after MVP hardens |
| Professional club academies | Credibility and high value | Complex integration, political/coaching constraints | Not first unless warm access |
| Independent coaches | Easy adoption | Wrong buyer if no academy operations | Later low-cost coach product if needed |
| Sports centers/fields | Booking/finance opportunity | Different product wedge | Phase 2+ |

# 11. Personas and Their Jobs-to-be-Done

| Persona | Role | Jobs/Pains | MVP Surface |
| --- | --- | --- | --- |
| Academy Owner | Buyer / executive sponsor | Visibility, retention, payments, branch control, proof of development, coach accountability | Web admin portal, dashboards, reports, manual payment activation, branch/player overview |
| Academy Director | Operational owner | Programs, squads, coaches, player progress, policy compliance | Web admin portal, player/squad management, evaluation dashboards |
| Head Coach | Technical quality owner | Consistency of coaching, position decisions, development plans, coach review | Web portal + maybe coach app, position trial review, overrides, reports |
| Coach | Primary data creator | Fast attendance/evaluation on pitch, offline, low-friction, player notes | Flutter coach app |
| Fitness/Physical Trainer | Specialist contributor | Physical/gym assessment, fatigue/readiness, injury risk signals | Flutter/web specialist workflows |
| Physiotherapist/Medical Staff | Restricted specialist | Injury constraints, return-to-play notes, restricted health observations | Restricted medical screens / later phase; foundations from MVP |
| Academy Admin | Backoffice operator | Player records, schedules, manual payments, documents | Web admin portal |
| Parent/Guardian | Future customer-facing user | Progress transparency, attendance, payments, reports | Data only in MVP; portal later |
| Player | Future self-service user | Progress, development goals, feedback | Profile only in MVP; portal/app later |
| Public Booker | Future marketplace user | Find academy/field, book slot, pay | Phase 2+ public web/app |

# 12. Product Architecture: Horizontal vs Vertical

The sports vertical must not become a monster module. It should sit above SCRIPE's horizontal foundation. Anything reusable across industries remains horizontal. Anything specific to sports/football lives in Sports Core or Football Pack.

| Horizontal Module | Owns for Sports Product | Does NOT Own |
| --- | --- | --- |
| Organization | Academy branches, org units, locations, departments, teams | Football-specific squads, positions, player metrics |
| HRMS Core | Staff members, employment profiles, staff status, staff documents, staff assignments | Coach football license/capability profile except via linked Sports Coach Profile |
| CRM | Parent/customer records later, lead pipeline, account/contact relationships | Player development metrics |
| Finance | Invoices, receipts, payment records, manual activation, gateway abstractions | Football scoring or session evaluation |
| Catalog | Packages, academy programs, service offerings, price books | Squad placement logic |
| Communication | Emails, notifications, WhatsApp/SMS providers, templates, delivery logs | Football domain decisions |
| Documents | Player files, medical docs, consent docs, versioning, access rules | Raw biometric/performance scoring logic |
| Analytics | Dashboard builder, reports, metrics engine, exports, saved views | Meaning of football-specific metrics without Sports definitions |
| WorkManagement | Tasks, assignments, comments, notes, mentions, follow-ups | Football position trial state machine |
| Workflow | Approvals, overrides, policy steps, SoD, escalation | Actual position recommendation algorithm |
| Scheduling/Booking | Availability, resources, slots, sessions, bookings, recurring schedules | Football assessment forms |
| Inventory | Equipment, stock, warehouses, transfers, sports goods later | Player performance |

# 13. Target Architecture

```mermaid
flowchart TB
  Core[SCRIPE Core: Identity, Entitlements, Compliance]
  H[Horizontal Business Foundation]
  H --> Org[Organization]
  H --> HR[HRMS]
  H --> CRM[CRM]
  H --> Fin[Finance]
  H --> Cat[Catalog]
  H --> Comms[Communication]
  H --> Docs[Documents]
  H --> Analytics[Analytics Builder]
  H --> Work[WorkManagement]
  H --> WF[Workflow]
  H --> Schedule[Scheduling/Booking]
  H --> Inv[Inventory]
  Core --> H
  H --> SportsCore[Sports Core]
  SportsCore --> Football[Football Academy Pack]
  Football --> CoachApp[Flutter Coach App]
  Football --> AdminPortal[Academy Web Admin]
  Football --> Reports[Internal Reports]
  Football -. Future .-> ParentPortal[Parent/Player Portal]
  Football -. Future .-> Booking[Public Field Booking]
  Football -. Future .-> AI[AI/Video/Wearables]
```


# 14. Sports Core Domain Model

| Entity | Meaning | Owner | Key Fields / Notes |
| --- | --- | --- | --- |
| Sport | General sports registry; first value Football | Sports Core | Name, code, status, metric packs |
| Season | Academic/sport season context | Sports Core | TenantId, sportId, start/end, active flag |
| Program | Training product/program such as U12 elite, weekend fundamentals | Sports Core + Catalog | Age range, sport, branch, linked catalog offering |
| AgeGroup | U7/U9/U11/U13/U15/U17 etc. | Sports Core | Age bounds, labels, competition rules |
| Squad | Training/team group in a branch/season/program | Sports Core | AgeGroup, coach assignments, capacity |
| Player | Athlete profile; not necessarily login user | Sports Core | Name, DOB, dominant foot, height/weight optional, guardian links |
| GuardianRelationship | Parent/guardian contact relation; no login in MVP | Sports Core + CRM | Relationship type, emergency contact, billing flag |
| CoachSportProfile | Football/sports profile linked to StaffMember | Sports Core | Licenses, preferred age groups, roles, specialist flags |
| TrainingSession | A planned or completed training/match/scrimmage/gym session | Sports Core + Scheduling | Type, squad, date, location, status |
| SessionAttendance | Attendance per player per session | Sports Core | Present/late/absent/injured/excused |
| PlayerSegment | Time/position segment when player changes position during session | Football Pack | Position, start/end, context, side/zone |
| Evaluation | Submitted evaluation instance | Sports Core | Mode, form version, evaluator, status |
| EvaluationMetricValue | Metric value inside an evaluation | Sports Core | MetricId, value, confidence, notes |
| MetricDefinition | Reusable metric definition | Sports Core | Code, category, type, scale, normalization |
| FootballPosition | Football positions and families | Football Pack | GK, CB, FB/WB, DM, CM, AM, Winger, ST etc. |
| FootballRoleStyle | Role variants like inverted winger, ball-playing CB | Football Pack | Position, role semantics, metric weighting |
| Formation | Formation templates | Football Pack | 4-3-3, 4-2-3-1, 3-5-2 etc. |
| PitchZone | Field zones for touch/heat/evaluation context | Football Pack | Coordinates, third/channel/half-space |
| PositionTrial | Multi-session trial for a player in a target position | Football Pack | Target position, min sessions, status, evidence summary |
| PositionFitScore | Computed/reviewed fit score snapshot | Football Pack | Score, confidence, reasons, version |
| FixedPositionBaseline | Approved fixed position baseline | Football Pack | Position, baseline metrics, date, approving role |
| DevelopmentPlan | Player improvement plan | Sports Core | Goals, tasks, review date, visibility |
| DevelopmentTask | Actionable task in plan | Sports Core + WorkManagement | Skill, frequency, owner, due date |
| ReportTemplate | Management/coach reports | Analytics + Sports | Audience, fields, visibility rules |
| OfflineSyncEnvelope | Mobile sync unit | Mobile API | DeviceId, tenantId, sequence, idempotency key |

# 15. Football Position and Role System

The football pack must model positions as a hierarchy: position family, position, role style, tactical context, and age-group suitability. A position is not just a label; it has a metric weighting profile, required observation contexts, and recommended evaluation forms.

| Family | Codes | Role styles | Metric emphasis |
| --- | --- | --- | --- |
| Goalkeeper | GK | Shot-stopper, sweeper keeper, distributor | Handling, positioning, communication, distribution, 1v1, crosses |
| Center Back | CB | Stopper, cover CB, ball-playing CB | Aerials, defensive line, duels, progressive passing, composure |
| Fullback/Wingback | FB/WB | Defensive FB, attacking FB, wingback, inverted FB | Wide defending, recovery, overlap, crossing, inside support |
| Defensive Midfielder | DM | Anchor, destroyer, regista, single pivot | Screening, scanning, press resistance, circulation, transition control |
| Central Midfielder | CM | Box-to-box, controller, shuttler | Tempo, passing range, support angle, defensive balance |
| Attacking Midfielder | AM | 10, half-space creator, shadow striker | Creativity, final pass, between-lines movement, chance creation |
| Winger | LW/RW | Inside forward, touchline winger, inverted winger | 1v1, acceleration, runs behind, crossing/cutback, end product |
| Striker | ST/CF | Poacher, target, pressing forward, false 9 | Finishing, movement, hold-up, pressing, box occupation |

# 16. Evaluation Modes — Long-Term Vision

| Mode | Purpose | Phase | Notes |
| --- | --- | --- | --- |
| Quick Evaluation | On-pitch fast input in seconds | MVP | Coach selects player, position/context, quick ratings, note tags. |
| Detailed Rubric | Structured metric form | MVP | Position/mode-specific rubrics with versioned templates. |
| Position Trial | Multi-session evidence for target position | MVP | Minimum sessions, consistency, trend, confidence, head coach review. |
| Scrimmage / Match Mode | Game-like evidence with segments/events | MVP foundation | 11v11/small-sided contexts, substitutions, position changes. |
| General Training | Normal drills and practice observations | MVP | Technical/tactical/behavioral fields by session objective. |
| Physical / Gym | Physical readiness and test metrics | MVP foundation | Acceleration, agility, stamina, strength; specialist visibility. |
| Mental / Behavioral | Discipline, coachability, concentration | MVP with careful visibility | Internal-only fields, no parent exposure in MVP. |
| Wellness / Readiness | Fatigue/readiness/injury context | MVP foundation restricted | Sensitive; should be role-restricted and not used as medical diagnosis. |
| Fixed Position Development | After position is fixed | MVP | Baseline, development focus, progress tracking, review cadence. |
| Video Tagging | Manual then AI-assisted clips | Future | Evidence clips linked to evaluations. |
| Wearable Integration | Objective physical data | Future | Catapult/Playermaker-like data integration; not first-party hardware initially. |

# 17. Scoring Philosophy

Scoring must support decision-making, not replace coaches. Scores must be versioned, explainable, confidence-aware, and context-aware. The system must expose reasons: which metrics contributed, how many sessions were observed, what contexts were missing, and what coach overrides were applied. The system must never imply that one number determines a child’s future.

```text
PositionFitScore = WeightedMetricScore × EvidenceCompleteness × RecencyFactor × ConsistencyFactor ± ContextAdjustments

Where:
- WeightedMetricScore comes from versioned metric weights for target position and role style.
- EvidenceCompleteness depends on required minimum sessions, contexts, and evaluator coverage.
- RecencyFactor prevents very old evidence from dominating.
- ConsistencyFactor rewards repeated performance, not one-day spikes.
- ContextAdjustments capture bad-day notes, injury/wellness restrictions, age group, and session type.
```


# 18. Multi-Year Release Roadmap

| Release | Timing | Scope | Guardrail |
| --- | --- | --- | --- |
| R0 — Discovery & Validation | 0–8 weeks | Research, interviews, validation pilots, domain blueprint, MVP scope lock | No code-heavy build until enough market confidence. |
| R1 — Football Academy Management + Coach Intelligence MVP | First commercial release | Academy setup, branches, coaches, players, squads, sessions, attendance, Flutter coach app, position trial, fixed position development, dashboards, manual payments | No parent/player portal; no public booking. |
| R2 — Academy Business Operations | After R1 proof | CRM for leads/parents, fee plans, invoices/receipts, documents, WhatsApp notifications, parent-safe report architecture | Parent portal may start read-only after internal reports are proven. |
| R3 — Facilities & Field Booking | After academy retention | Facilities, fields, resources, availability, bookings, cancellation policy, online payments when ready | Can become B2C discovery/booking layer. |
| R4 — Performance, Medical & Nutrition Foundations | Year 2+ | Physical testing, wellness, injury restrictions, return-to-play, nutrition notes, specialist roles | Privacy/security becomes stricter. |
| R5 — Equipment, Catalog, Inventory & Vendors | Year 2+ | Equipment ordering, stock, kits, suppliers/factories, uniforms, stores | Uses Catalog/Inventory/Finance, not Sports module only. |
| R6 — Tournaments, Travel & Hotels | Year 3+ | Tournament ops, team travel, hotel booking, logistics, documents, approvals | Ecosystem expansion. |
| R7 — AI & Video Intelligence | Year 3+ | AI summaries, anomaly detection, video tagging, computer vision, player benchmarking | AI assistive, not unreviewed decision-maker. |
| R8 — Multi-Sport Platform | Year 3–5+ | Basketball/handball/tennis/swimming packs, sport-specific KPI packs, sport templates | Sports Core validates its long-term architecture. |

# 19. MVP Boundary — What Is In and Out

| Area | In MVP | Out of MVP but designed for |
| --- | --- | --- |
| Users | Owner, Director, Head Coach, Coach, Admin, optional Fitness/Medical role | Parents, players, public bookers |
| Apps | Web admin + Flutter coach app | Parent/player app, booking app |
| Academy ops | Tenants, branches, squads, players, coaches, sessions | Franchise/subtenant advanced ops |
| Evaluation | Quick, detailed, position trial, fixed position, physical, mental, wellness foundations | AI/video/wearables |
| Reports | Internal academy/coach/management reports | Parent-facing reports |
| Finance | Manual activation/payment tracking | Automatic online payment/gateways |
| Booking | Architecture only if needed | Public field booking phase |
| Commerce | None | Equipment, kits, inventory, vendors |

# 20. UX North Star

The product wins if the coach app feels magical on the pitch and the owner dashboard feels like control. The coach must never feel like a data-entry clerk. The owner must never feel like they bought a pretty dashboard with no operational truth. Data capture must be fast, offline, forgiving, and audit-safe.

| Principle | Meaning |
| --- | --- |
| Tap-first | Common actions require taps, not typing. |
| Offline-first | Training ground internet cannot be assumed. |
| Pitch-first | Football evaluation should feel like football, not a spreadsheet. |
| Coach trust | The engine recommends; coaches decide and justify. |
| Management visibility | Owners see trends, not raw chaos. |
| Privacy by design | Sensitive notes are role-restricted and never leak to future parent reports by default. |
| Arabic/RTL-ready | Egypt/MENA requires Arabic/RTL even if MVP starts bilingual. |

# 21. Admin Web Screen Inventory

| Screen | Primary user | Purpose |
| --- | --- | --- |
| Academy Command Center | Owner/Director | KPIs, players, coaches, sessions, unpaid/manual payments, position-trial pipeline, risk alerts |
| Branch Management | Owner/Admin | Branches, locations, squads per branch, staff assignments |
| Staff & Coach Management | Owner/Director | Create staff, link to coach profile, assign squads, roles/permissions |
| Player Registry | Admin/Coach | Create players, link guardians as data, sport profile, documents, status |
| Squad Builder | Director/Head Coach | Age groups, squads, capacities, coach assignment, player movement |
| Session Planner | Head Coach/Coach | Create sessions, assign squad, type, objectives, expected evaluation mode |
| Position Trial Board | Head Coach | Trial statuses, evidence count, confidence, recommendations, overrides |
| Player Profile | Coach/Head Coach | Overview, attendance, evaluations, trials, fixed position, development plan |
| Evaluation Template Studio | Head Coach/Admin | Versioned forms, metric weights, mode-specific forms, status lifecycle |
| Reports Center | Director/Head Coach | Player, team, position trial, management reports, exports with permissions |
| Finance Manual Activation | Owner/Admin | Packages, manual payments, receipts, activation/deactivation logs |
| Settings & Governance | Owner | Scoring policy, min sessions, visibility rules, report rules, data retention prep |

# 22. Flutter Coach App Screen Inventory

| Screen | Primary user | Purpose |
| --- | --- | --- |
| Login + Tenant Context | Coach | Secure login, selected academy/branch/squad context |
| Today Screen | Coach | Assigned sessions, sync status, offline indicator, quick start |
| Squad Roster | Coach | Players, attendance states, status chips, search |
| Attendance Capture | Coach | Present/late/absent/injured/excused, bulk actions |
| Pitch Builder | Coach | Formation, drag/drop players, positions, segments |
| Quick Evaluation | Coach | Few taps per player, fast notes, confidence |
| Detailed Evaluation | Coach | Metric rubric by position/mode, context-aware fields |
| Position Trial Mode | Coach | Target position, current evidence, required sessions, notes |
| Scrimmage / Match Mode | Coach | Events, substitutions, segment tracking, position context |
| Physical/Gym Mode | Fitness Coach | Physical metrics, test battery, status, notes |
| Mental/Behavioral Mode | Coach/Head Coach | Effort, discipline, coachability, composure, restricted visibility |
| Fixed Position Development | Coach/Head Coach | Baseline, progress, tasks, next focus |
| Offline Queue | Coach | Pending sync, conflicts, retry, idempotency state |
| Player Mini Profile | Coach | Quick snapshot, last notes, current trial, development focus |

# 23. Analytics and Dashboard Strategy

| Dashboard | Metrics | Audience |
| --- | --- | --- |
| Academy health | Active players, squads, coaches, sessions completed, attendance rates, manual payments status | Owner |
| Coach activity | Sessions run, evaluations submitted, late sync, incomplete sessions, squad coverage | Director/Head Coach |
| Player progress | Trend by metric family, fixed position progress, trial readiness, attendance consistency | Coach/Head Coach |
| Position trial pipeline | Players in trial, sessions completed, confidence levels, decisions pending, overrides | Head Coach |
| Physical readiness | Physical test trends, injury/restriction flags, wellness signals | Fitness/Medical restricted |
| Operations | Branches, squads capacity, session completion, missing data, offline sync issues | Admin/Owner |

# 24. Privacy, Youth Safety, and Governance

| Data Category | Examples | Protection |
| --- | --- | --- |
| Identity | Player name, DOB, guardian contacts | Tenant scope, role permissions, audit, export control |
| Performance | Metrics, scores, reports | Role-based visibility, versioned scoring, explainability |
| Behavioral | Discipline, coachability, mental notes | Internal-only by default, no parent exposure unless explicitly configured later |
| Medical/wellness | Injury, restrictions, readiness, soreness, nutrition notes | Restricted roles, consent-ready, no diagnosis claims, stronger audit |
| Coach notes | Subjective notes and private comments | Visibility flags, no automatic parent report exposure |
| Children’s data | Any underage player data | Guardian data handling, retention policy, deletion/export readiness |

# 25. GTM and Validation Strategy

| Step | Action | Output |
| --- | --- | --- |
| Desk research | Competitor matrix and local market scan | Updated opportunity map |
| Founder interviews | 10–20 academy owners/directors in Egypt first | Budget, pains, buying process, objection map |
| Coach interviews | 10–20 coaches/head coaches | Workflow truth, app friction, metric language |
| Shadow sessions | Observe real training sessions | UX constraints and offline realities |
| Prototype test | Clickable Flutter/Web prototype | Data-entry timing, confusion points |
| Pilot | 2–3 academies with limited squads | Retention, data quality, willingness to pay |
| Paid beta | Manual onboarding paid by academy | Early revenue and product-market evidence |

# 26. Pricing Hypotheses

Pricing must be validated locally. Initial hypotheses should be simple enough for small/medium academies and expandable for multi-branch academies. Avoid enterprise-style pricing complexity before demand is validated.

| Package | Target | Potential limits | Notes |
| --- | --- | --- | --- |
| Starter Academy | Small academy | Players, coaches, branches, sessions/month | Manual setup, basic dashboards |
| Growth Academy | Medium academy | More players/coaches, advanced reports, position trial engine | Likely main ICP |
| Pro Academy | Multi-branch | Branches, staff roles, advanced analytics, custom forms | Needs stronger onboarding |
| Enterprise Club | Large club/franchise | Custom limits, integrations, support, white-label options | Later sales motion |

# 27. Risk Register

| Risk | Severity | Why it matters | Mitigation |
| --- | --- | --- | --- |
| Coach adoption risk | High | If coaches refuse data entry, product fails. | Tap-first UX, offline, coach interviews, training, incentives |
| Scope explosion | High | Booking, parents, AI, equipment can distract from wedge. | MVP hard boundary |
| Competitor breadth | Medium | 360Player and others already broad. | Differentiate on MENA/football evidence/offline position intelligence |
| Local willingness to pay | High | Academies may have low software budgets. | Validate pricing before full build |
| Data privacy | High | Youth and medical notes are sensitive. | Security/consent/audit by design |
| Scoring credibility | High | Bad recommendations damage trust. | Explainable, configurable, coach-approved scoring |
| Payment provider readiness | Medium | Company/payment setup may delay gateways. | Manual activation first |
| Technical mobile sync | Medium | Offline sync conflicts can corrupt data. | Idempotency, local DB, conflict UI |

# 28. Research Questions Still Open

| Question | Why it matters | How to answer |
| --- | --- | --- |
| What do Egyptian academies currently pay for software, if anything? | Pricing and GTM | Interviews and competitor calls |
| Who actually buys: owner, director, head coach, admin? | Sales flow | Buyer interviews |
| Can coaches realistically evaluate during training? | Core UX risk | Shadow sessions and timed prototypes |
| What metrics do local coaches trust? | Scoring language | Coach interviews + reference mapping |
| How many players/coaches/squads does the target ICP have? | Quota/package design | Survey/interviews |
| Do academies want parent reports later? | Phase 2 value | Owner/parent interviews after MVP |
| How much internet instability exists on pitch? | Offline architecture | Pilot in real venues |
| What payment methods are common for academy fees? | Finance roadmap | Academy admin interviews |

# 29. Strategic Non-Negotiables

- Do not build one app per academy.
- Do not ship parent/player portals in MVP.
- Do not call the engine FIFA-certified.
- Do not use AI as an autonomous decision maker.
- Do not make coaches type long forms during live training.
- Do not hardcode football into the entire architecture; keep Sports Core general.
- Do not rebuild SCRIPE horizontal modules inside Sports.
- Do not delay MVP for online payments if manual activation can validate demand.
- Do not over-optimize for enterprise clubs before small/medium academies are validated.
- Do not treat legacy Pitchmark delivery model as authoritative.


# 30. Mermaid Diagram Pack

```mermaid
flowchart LR
  Academy[Academy Tenant] --> Branches[Branches]
  Branches --> Squads[Squads / Age Groups]
  Squads --> Players[Players]
  Squads --> Coaches[Coaches]
  Coaches --> Sessions[Training Sessions]
  Sessions --> Attendance[Attendance]
  Sessions --> Evaluations[Evaluations]
  Evaluations --> Trials[Position Trials]
  Trials --> Decision{Head Coach Review}
  Decision --> Fix[Fixed Position]
  Decision --> Extend[Extend Trial]
  Decision --> Alt[Alternative Position]
  Fix --> Plan[Development Plan]
  Plan --> Reports[Internal Reports]
  Reports --> Dashboards[Owner / Director Dashboards]
```

```mermaid
sequenceDiagram
  participant Coach as Flutter Coach App
  participant Local as Local Offline DB
  participant API as SCRIPE Sports API
  participant Queue as Sync Queue
  participant Web as Admin Portal
  Coach->>Local: Start session offline
  Coach->>Local: Mark attendance
  Coach->>Local: Submit quick/detailed evaluations
  Coach->>Queue: Enqueue idempotent sync envelope
  Queue->>API: Push when connected
  API->>API: Validate tenant, permissions, form version
  API->>API: Store evaluations and update trial evidence
  API-->>Queue: Ack with server versions
  Web->>API: Head coach reviews trial board
```

```mermaid
flowchart TB
  Player[Player Profile] --> Trial[Position Trial]
  Trial --> Evidence[Multi-session Evidence]
  Evidence --> Metrics[Metric Values]
  Metrics --> Weights[Position / Role Weights]
  Weights --> Score[Fit Score Snapshot]
  Evidence --> Confidence[Confidence / Completeness]
  Score --> Review[Head Coach Review]
  Confidence --> Review
  Review --> Decision[Fix / Extend / Alternative / Reject]
  Decision --> Audit[Audit + Reason]
```


# 31. Appendix A — Legacy Pitchmark Spec Status

The legacy `football_academy_player_performance_intelligence_master_spec.md` is valuable because it already contains a strong player-performance intelligence concept: position-specific evaluation, position trial, repeated observation, fixed position development, multiple evaluation modes, offline sync, QR identity, reports, and edge cases. However, its old delivery model assumed a single-client owned application with SaaS readiness later. That assumption is superseded. SCRIPE Sports Academy OS is SaaS-native from day one.

### Legacy heading map

- `# Football Academy Player Performance Intelligence Platform`
- `## Master Product, Business, Functional, Technical & Future Roadmap Specification`
- `# 0. Executive Summary`
- `# 1. Product Vision`
- `## 1.1 Vision Statement`
- `## 1.2 Core Product Promise`
- `## 1.3 Product Differentiator`
- `# 2. Strategic Product Principles`
- `## 2.1 No One-Day Judgment`
- `## 2.2 Position-Specific Evaluation`
- `## 2.3 Multi-Dimensional Development`
- `## 2.4 Coach Control + Data Support`
- `## 2.5 Configurable Academy Philosophy`
- `## 2.6 Mobile-First Operations`
- `## 2.7 Future-Ready Architecture`
- `# 3. Research-Informed Evaluation Foundation`
- `## 3.1 Holistic Player Development`
- `## 3.2 Position-Specific Demands`
- `## 3.3 Repeated Observation`
- `## 3.4 Small-Sided Games and Scrimmage Evaluation`
- `# 4. Product Scope`
- `## 4.1 Current Scope`
- `## 4.2 Out of Current MVP Scope, but Future-Ready`
- `# 5. Delivery Model`
- `## 5.1 Current Delivery Model`
- `## 5.2 Future Expansion Model`
- `## 5.3 SaaS-Ready Without Being SaaS-First`
- `# 6. High-Level System Modules`
- `# 7. User Roles and Permissions`
- `## 7.1 Main Roles`
- `## 7.2 Permission Philosophy`
- `## 7.3 Permission Matrix`
- `# 8. Main Player Lifecycle`
- `## 8.1 Player Registration`
- `## 8.2 Player Statuses`
- `# 9. Football Position Model`
- `## 9.1 Position Hierarchy`
- `## 9.2 Role Styles`
- `## 9.3 Position Trial Status`
- `# 10. Evaluation Modes`
- `## 10.1 Mode Overview`
- `## 10.2 Position Trial Mode`
- `## 10.3 Scrimmage / Match Mode`
- `## 10.4 General Training Mode`
- `## 10.5 Physical / Gym Mode`
- `## 10.6 Mental / Behavioral Mode`
- `## 10.7 Wellness / Readiness Mode`
- `## 10.8 Fixed Position Development Mode`
- `# 11. Interactive Pitch Experience`
- `## 11.1 Core Pitch Features`
- `## 11.2 Pitch Interaction Flow`
- `## 11.3 Pitch States`
- `# 12. Evaluation Form Design`
- `## 12.1 Form Levels`
- `## 12.2 Dynamic Form Engine`
- `## 12.3 Field Types`
- `## 12.4 Form Example: Right Winger`
- `## 12.5 Form Example: Center Back`
- `## 12.6 Form Example: Goalkeeper`
- `## 12.7 Form Example: General Passing Drill`
- `# 13. Position KPI Matrix`
- `## 13.1 Goalkeeper`
- `## 13.2 Center Back`
- `## 13.3 Fullback / Wingback`
- `## 13.4 Defensive Midfielder`
- `## 13.5 Central Midfielder`
- `## 13.6 Attacking Midfielder`
- `## 13.7 Winger`
- `## 13.8 Striker`
- `# 14. Scoring System`
- `## 14.1 Score Types`
- `## 14.2 Position Fit Formula`
- `## 14.3 Trial Readiness Formula`
- `## 14.4 Consistency Score`
- `## 14.5 Improvement Trend`
- `## 14.6 Negative Events`
- `## 14.7 Coach Override`
- `# 15. Position Trial Engine`
- `## 15.1 Trial Engine Goals`
- `## 15.2 Trial Engine Flow`
- `## 15.3 Trial Review Output`
- `# 16. Fixed Position Development`
- `## 16.1 Fixing a Player in a Position`
- `## 16.2 Fixed Position Baseline`
- `## 16.3 Development Plan`
- `## 16.4 Progress Monitoring`
- `# 17. Training Session Design`
- `## 17.1 Session Types`
- `## 17.2 Session Lifecycle`
- `## 17.3 Session Fields`
- `## 17.4 Session Closing`
- `# 18. Substitution and Multi-Position Tracking`
- `## 18.1 Why This Matters`
- `## 18.2 Player Segment Model`
- `## 18.3 Substitution Flow`
- `## 18.4 Evaluation Rule`
- `# 19. Reports`
- `## 19.1 Report Center`
- `## 19.2 Player Report`
- `## 19.3 Position Trial Report`
- `## 19.4 Team Report`
- `## 19.5 Parent-Friendly Report`
- `## 19.6 Management Report`
- `## 19.7 Report Export Formats`
- `# 20. QR Code Features`
- `## 20.1 QR Use Cases`
- `## 20.2 QR Security`
- `## 20.3 QR Flow`
- `# 21. Notification System`
- `## 21.1 Notification Types`
- `## 21.2 Notification Channels`
- `# 22. Offline Mode and Sync`
- `## 22.1 Why Offline Matters`
- `## 22.2 Offline Strategy`
- `## 22.3 Sync Queue`
- `## 22.4 Sync Flow`
- `## 22.5 Conflict Scenarios`
- `## 22.6 Idempotency`
- `# 23. System Architecture`
- `## 23.1 Recommended Architecture`
- `## 23.2 Why Custom Backend`
- `## 23.3 Backend Layers`
- `## 23.4 Backend Project Structure`
- `## 23.5 Flutter Architecture`
- `## 23.6 Flutter State Management`
- `# 24. Data Model Overview`
- `## 24.1 Entity Relationship Diagram`
- `## 24.2 Core Tables`
- `### Academy`
- `### User`
- `### Role`
- `### Permission`
- `### RolePermission`
- `### Player`
- `### Position`
- `### PositionRole`
- `### PositionProfile`
- `### Session`
- `### SessionPlayer`
- `### PlayerSegment`
- `### PositionTrial`
- `### Evaluation`
- `### EvaluationMetricValue`
- `### FormTemplate`
- `### FormMetric`
- `### FixedPosition`
- `### DevelopmentPlan`
- `### DevelopmentTask`
- `### Attendance`
- `### WellnessRecord`
- `### AuditLog`
- `# 25. API Design`
- `## 25.1 API Style`
- `## 25.2 API Endpoint Groups`
- `## 25.3 Example Endpoints`
- `### Auth`
- `### Players`
- `### Sessions`
- `### Position Trials`
- `### Evaluations`
- `### Sync`
- `# 26. Security`
- `## 26.1 Security Principles`
- `## 26.2 Sensitive Data`
- `## 26.3 Mobile Security`
- `## 26.4 Backend Security`
- `# 27. Audit Trail`
- `## 27.1 Actions to Audit`
- `## 27.2 Audit Entry Example`
- `# 28. AI Future Module`
- `## 28.1 AI Assistant Use Cases`
- `## 28.2 AI Recommendation Types`
- `## 28.3 AI Architecture Future`
- `## 28.4 AI Safety Rules`
- `# 29. Video Analysis Future Module`
- `## 29.1 Phase 1: Manual Video Tagging`
- `## 29.2 Phase 2: Clip Builder`
- `## 29.3 Phase 3: AI-Assisted Video`
- `## 29.4 Video Data Model`
- `# 30. Dashboard Screens`
- `## 30.1 Admin Home`
- `## 30.2 Coach Home`
- `## 30.3 Player Profile`
- `## 30.4 Pitch Builder`
- `## 30.5 Evaluation Form`
- `## 30.6 Reports`
- `# 31. UX Principles`
- `## 31.1 Fast Coach Input`
- `## 31.2 Visual Clarity`
- `## 31.3 Mobile-First Admin`
- `# 32. Suggested MVP`
- `## 32.1 MVP Goal`
- `## 32.2 MVP Modules`
- `### Must-Have`
- `### Should-Have`
- `### Could-Have`
- `### Not MVP`
- `# 33. MVP User Stories`
- `## 33.1 Admin`
- `## 33.2 Coach`
- `## 33.3 Staff`
- `## 33.4 Analyst`
- `# 34. Acceptance Criteria Examples`
- `## 34.1 Position Trial Evaluation`
- `## 34.2 Minimum Sessions Rule`
- `## 34.3 Fix Position`
- `# 35. Roadmap`
- `## 35.1 Phase 1 — MVP Core`
- `## 35.2 Phase 2 — Full Training Intelligence`
- `## 35.3 Phase 3 — Advanced Analytics`
- `## 35.4 Phase 4 — AI Assistant`
- `## 35.5 Phase 5 — Video Module`
- `## 35.6 Phase 6 — Web and SaaS Controller`
- `# 36. Deployment Architecture`
- `## 36.1 Recommended Deployment`
- `## 36.2 Environments`
- `## 36.3 CI/CD`
- `# 37. Non-Functional Requirements`
- `## 37.1 Performance`
- `## 37.2 Scalability`
- `## 37.3 Reliability`
- `## 37.4 Maintainability`
- `## 37.5 Security`
- `# 38. Testing Strategy`
- `## 38.1 Backend Tests`
- `## 38.2 Flutter Tests`
- `## 38.3 Business Test Cases`
- `# 39. Important Edge Cases`
- `## 39.1 Player Plays Multiple Positions Same Day`
- `## 39.2 Player Has Bad Day`
- `## 39.3 Coach Bias`
- `## 39.4 Player Injured`
- `## 39.5 Evaluation Incomplete`
- `## 39.6 Dynamic Form Changes`
- `## 39.7 Scoring Weight Changes`
- `## 39.8 Offline Duplicate Submission`
- `# 40. Competitive Positioning`
- `# 41. Implementation Priorities`
- `## 41.1 Build First`
- `## 41.2 Build Second`
- `## 41.3 Build Later`
- `# 42. Suggested Technology Stack`
- `## 42.1 Mobile`
- `## 42.2 Backend`
- `## 42.3 Database`
- `## 42.4 Storage`
- `## 42.5 Notifications`
- `## 42.6 Monitoring`
- `# 43. Why Not Firebase/Supabase as Primary Backend`
- `## 43.1 Firebase`


# 32. Appendix B — Legacy Source Archive (Non-Authoritative Where Superseded)

The following archived text preserves the original idea source for continuity. It is not automatically authoritative. Any old single-client or non-SaaS assumption is superseded by this Vision Bible and by the SCRIPE Ultimate Blueprint.


```markdown
# Football Academy Player Performance Intelligence Platform
## Master Product, Business, Functional, Technical & Future Roadmap Specification

**Document Version:** 1.0  
**Document Language:** English  
**Prepared For:** Football Academy Mobile Application Project  
**Primary Platform:** Flutter Mobile App  
**Backend Recommendation:** ASP.NET Core Web API + Relational Database  
**Current Delivery Model:** Single-client owned application, expandable later to external SaaS-controller integration  
**Future Compatibility:** Web admin, AI analytics, video tagging, multi-branch, licensing, and SaaS-controller orchestration  

---

# 0. Executive Summary

This document defines a complete product and technical vision for a mobile-first football academy application built with Flutter. The system is designed to help coaches and academy staff evaluate, test, develop, and monitor football players across multiple playing positions, training modes, physical programs, mental/behavioral dimensions, and long-term development phases.

The core idea is not simply to rate a player as “good” or “bad.” Instead, the platform evaluates each player according to:

1. The position being tested.
2. The role inside that position.
3. The session type.
4. The player’s repeated performance across time.
5. Physical readiness.
6. Technical and tactical ability.
7. Mental, psychological, behavioral, and social indicators.
8. Development trend after position fixation.
9. Coach notes, contextual factors, and historical evidence.

The application starts as a fully mobile-controlled system. There is no mandatory web admin dashboard in the current phase. The admin, coaches, staff, player data entry users, and other operational roles all use the Flutter application according to their permissions.

The system should be architected as if it may later become part of a larger SaaS ecosystem, but the current client owns the application instance. In the future, an external SaaS controller or licensing system may manage app activation, feature flags, branch limits, AI availability, reporting modules, or multi-academy expansion.

---

# 1. Product Vision

## 1.1 Vision Statement

To build a mobile-first football academy intelligence platform that helps coaches make fair, evidence-based decisions about player positioning, training focus, performance development, and squad planning.

## 1.2 Core Product Promise

The system helps the academy answer questions such as:

- What is the most suitable position for each player?
- Is the player naturally better as a winger, fullback, central midfielder, striker, or another role?
- Has the player been tested enough before making a decision?
- Is the player’s poor performance caused by one bad day or a consistent weakness?
- What does the player need to improve after being fixed in a position?
- Which players are improving, declining, or unstable?
- What is the best 11 based on actual evaluation history?
- Which player should be tried in an alternative position?
- Which skills should the coach train next?
- Which player is physically ready, mentally strong, or tactically intelligent?
- How can the academy create professional reports for internal review, parents, players, and management?

## 1.3 Product Differentiator

Most football management tools focus on club administration, scheduling, communication, payment, training planning, or general player statistics.

This product’s main differentiation is:

> **Position Intelligence:** a structured engine that evaluates players across multiple positions and roles over repeated sessions, then recommends the best fit, alternative positions, development priorities, and progress direction.

---

# 2. Strategic Product Principles

## 2.1 No One-Day Judgment

A player must not be judged from a single training session or match. The system must support repeated trials, configurable minimum trial counts, and consistency tracking.

## 2.2 Position-Specific Evaluation

A striker should not be evaluated using the same metrics as a goalkeeper, center-back, fullback, defensive midfielder, or winger. Every position has different performance requirements.

## 2.3 Multi-Dimensional Development

The system must support evaluation across:

- Technical skills
- Tactical behavior
- Physical capacity
- Psychological/mental readiness
- Social/behavioral attitude
- Consistency
- Coachability
- Attendance
- Injury/wellness context
- Training load context

## 2.4 Coach Control + Data Support

The system should not replace the coach. It should support the coach with structured evidence, recommendations, warnings, trends, and reports.

## 2.5 Configurable Academy Philosophy

Different academies have different playing styles. One academy may prioritize possession football, while another prioritizes pressing, pace, direct transitions, or defensive discipline. Therefore, metric weights and position profiles should be configurable.

## 2.6 Mobile-First Operations

The first phase is entirely controlled from the Flutter mobile application:

- Admin actions
- Coach actions
- Player creation
- Staff management
- Evaluations
- Training sessions
- Reports
- QR scanning
- Attendance
- Position assignment

## 2.7 Future-Ready Architecture

The system must be built in a way that can later support:

- Web admin portal
- AI assistant
- Video analysis
- Parent/player portal
- Multi-branch academy management
- External SaaS controller
- Licensing system
- Feature flags
- Advanced analytics
- Data export/import
- Integrations with sensors or wearable systems

---

# 3. Research-Informed Evaluation Foundation

The system should be inspired by established player development thinking and football performance analysis concepts.

## 3.1 Holistic Player Development

The player should be evaluated as a complete human and athlete, not only as a set of match statistics.

Recommended evaluation dimensions:

| Dimension | Meaning |
|---|---|
| Technical | Ball control, passing, shooting, dribbling, crossing, receiving, first touch |
| Tactical | Positioning, decision-making, awareness, pressing, covering, movement, transitions |
| Physical | Speed, endurance, agility, strength, balance, power, flexibility, recovery |
| Psychological | Confidence, focus, resilience, composure, decision under pressure |
| Social / Behavioral | Discipline, communication, teamwork, attitude, coachability |
| Medical / Wellness | Injury status, fatigue, sleep, soreness, recovery, training readiness |

## 3.2 Position-Specific Demands

Different positions require different technical, tactical, and physical demands. Therefore, the app must not use one generic scoring form for all players.

Example:

- Goalkeepers need shot-stopping, handling, distribution, communication, cross control.
- Center-backs need positioning, aerial duels, tackles, interceptions, build-up passing, leadership.
- Fullbacks need recovery runs, crossing, overlapping, 1v1 defense, stamina.
- Defensive midfielders need scanning, pressing resistance, ball recovery, passing angles.
- Attacking midfielders need creativity, final passes, decision-making, between-lines movement.
- Wingers need 1v1 ability, acceleration, crossing, inside runs, final-third decisions.
- Strikers need finishing, movement, pressing, positioning, composure, hold-up play.

## 3.3 Repeated Observation

Football performance is variable. Players may underperform because of fatigue, injury, emotional state, unfamiliar position, weak teammates, strong opposition, or temporary loss of confidence.

The app should use:

- Minimum session count
- Minimum minutes threshold
- Average score
- Consistency score
- Trend direction
- Coach confidence level
- Context notes

## 3.4 Small-Sided Games and Scrimmage Evaluation

Scrimmages, small-sided games, and match-like sessions are important because they expose the player to real football constraints:

- Pressure
- Spatial awareness
- Decision-making
- Defensive transitions
- Offensive transitions
- Communication
- Physical duels
- Tactical discipline
- Game intelligence

Therefore, the app must support a special Match/Scrimmage mode, not only individual training forms.

---

# 4. Product Scope

## 4.1 Current Scope

The current scope is a client-owned mobile application built with Flutter. All operations are performed inside the mobile app based on permissions.

Current phase includes:

- Mobile admin panel inside Flutter
- User and role management
- Coach and staff management
- Player management
- Teams/squads
- Interactive pitch
- Position trials
- Position-specific evaluation forms
- General training forms
- Gym/physical forms
- Scrimmage/match mode
- Substitution tracking
- Player development after position fixation
- Reports
- QR code
- Offline-ready design
- Backend API
- Relational database
- Audit trail
- Future AI/video/web/SaaS readiness

## 4.2 Out of Current MVP Scope, but Future-Ready

- Full AI assistant
- Automated video computer vision
- GPS/wearable integrations
- Dedicated web admin dashboard
- Parent/player self-service portal
- SaaS billing
- Multi-client SaaS tenant management
- Fully automated scouting recommendation engine
- Advanced benchmark comparison with professional academies

These should be designed as future modules, but not forced into the first MVP.

---

# 5. Delivery Model

## 5.1 Current Delivery Model

This is not initially sold as a SaaS product.

The client receives a complete owned application instance. The client owns:

- Mobile app instance
- Backend instance
- Database
- Academy data
- Users
- Players
- Reports
- Configuration
- Operational workflows

## 5.2 Future Expansion Model

The system can later be connected to an external SaaS-controller platform.

That future controller may manage:

- License activation
- Feature flags
- AI availability
- Maximum number of players
- Maximum branches
- Subscription status
- App versioning
- Remote configuration
- Module activation
- Support access
- Analytics aggregation
- Billing for other future clients

## 5.3 SaaS-Ready Without Being SaaS-First

The current database should include future-compatible fields such as:

- `AcademyId`
- `OrganizationId`
- `AppInstanceId`
- `LicenseKey`
- `FeatureFlags`
- `ExternalControllerId`
- `SubscriptionPlanId` nullable
- `IsExternallyManaged`
- `LicenseStatus`
- `MaxPlayersAllowed` nullable
- `MaxBranchesAllowed` nullable

These fields do not mean the current product is SaaS. They simply prevent future redesign.

---

# 6. High-Level System Modules

```mermaid
mindmap
  root((Football Academy Intelligence Platform))
    Mobile Administration
      Users
      Roles
      Permissions
      Coaches
      Staff
      Academy Settings
    Player Management
      Profiles
      QR Code
      Medical Notes
      Guardian Info
      Foot Preference
      Physical Attributes
    Squad Builder
      Interactive Pitch
      Drag and Drop
      Formations
      Trial Players
      Fixed Players
      Substitutes
    Position Trial Engine
      Position Selection
      Role Selection
      Minimum Sessions
      Score Calculation
      Suitability Ranking
      Recommendations
    Evaluation Modes
      Position Evaluation
      Scrimmage Evaluation
      General Training
      Gym Physical
      Mental Behavioral
      Wellness
    Fixed Position Development
      Baseline
      Strengths
      Weaknesses
      Development Plan
      Trend Analysis
    Reports
      Player Report
      Position Report
      Team Report
      Parent Report
      Academy Report
    Future Intelligence
      AI Assistant
      Video Tagging
      Computer Vision
      SaaS Controller
      Web Admin
```

---

# 7. User Roles and Permissions

## 7.1 Main Roles

| Role | Description |
|---|---|
| Super Admin / Owner | Highest local application authority for the academy instance |
| Academy Admin | Manages users, coaches, players, settings, reports |
| Head Coach | Full football control over teams, sessions, evaluations, reports |
| Coach | Creates sessions, evaluates players, manages assigned squads |
| Assistant Coach | Supports data entry and evaluation depending on permission |
| Player Data Entry Staff | Creates/updates player profiles and attendance |
| Medical / Fitness Staff | Adds physical, wellness, gym, injury, recovery data |
| Analyst | Reviews reports and analytics but may not edit core records |
| Viewer / Management | Read-only dashboards and reports |
| Parent / Player Future Role | Future limited portal for reports and progress view |

## 7.2 Permission Philosophy

Permissions should be capability-based, not only role-based.

Example capabilities:

- `users.create`
- `users.update`
- `roles.manage`
- `players.create`
- `players.update`
- `players.delete`
- `players.view_sensitive`
- `sessions.create`
- `sessions.close`
- `sessions.reopen`
- `evaluations.create`
- `evaluations.update_own`
- `evaluations.update_any`
- `reports.export`
- `reports.view_management`
- `position.fix_player`
- `position.unfix_player`
- `settings.manage_scoring`
- `audit.view`
- `medical.view`
- `medical.update`

## 7.3 Permission Matrix

| Feature | Admin | Head Coach | Coach | Assistant | Data Entry | Fitness/Medical | Analyst | Viewer |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Create user | Yes | No | No | No | No | No | No | No |
| Create player | Yes | Optional | Optional | Optional | Yes | No | No | No |
| Edit player profile | Yes | Yes | Optional | Optional | Yes | Limited | No | No |
| Create session | Yes | Yes | Yes | Optional | No | Optional | No | No |
| Evaluate player | Optional | Yes | Yes | Yes | No | Fitness only | No | No |
| Fix player position | Yes | Yes | Optional | No | No | No | No | No |
| Export report | Yes | Yes | Optional | No | No | Optional | Yes | View only |
| Manage scoring weights | Yes | Optional | No | No | No | No | No | No |
| View audit trail | Yes | Optional | No | No | No | No | No | No |
| Delete sensitive data | Yes | No | No | No | No | No | No | No |

---

# 8. Main Player Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Registered
    Registered --> ProfileCompleted
    ProfileCompleted --> GeneralTraining
    ProfileCompleted --> PositionTrial
    GeneralTraining --> PositionTrial
    PositionTrial --> MultiPositionTesting
    MultiPositionTesting --> TrialReview
    TrialReview --> ContinueTrial
    TrialReview --> AlternativePositionTrial
    TrialReview --> FixedPosition
    ContinueTrial --> PositionTrial
    AlternativePositionTrial --> PositionTrial
    FixedPosition --> DevelopmentPlan
    DevelopmentPlan --> ProgressMonitoring
    ProgressMonitoring --> PositionConfirmed
    ProgressMonitoring --> Reassessment
    Reassessment --> PositionTrial
    PositionConfirmed --> LongTermDevelopment
```

## 8.1 Player Registration

Player profile should include:

- Full name
- Nickname
- Date of birth
- Age group
- Height
- Weight
- Dominant foot
- Secondary foot strength
- Preferred position if known
- Previous playing experience
- Guardian/parent contact
- Medical notes
- Injury history
- Photo
- QR code
- Academy join date
- Player status
- Assigned squad/team
- Notes

## 8.2 Player Statuses

| Status | Meaning |
|---|---|
| New | Registered but not evaluated yet |
| Under General Assessment | Participating in general training only |
| Under Position Trial | Being tested in one or more positions |
| Multi-Position Trial | Being tested in multiple positions actively |
| Position Fixed | Coach assigned a primary position |
| Position Reassessment | Fixed position is being reviewed |
| Injured / Limited | Player cannot fully participate |
| Suspended / Inactive | Temporarily inactive |
| Graduated / Archived | Historical profile only |

---

# 9. Football Position Model

## 9.1 Position Hierarchy

```mermaid
graph TD
    A[Football Positions] --> B[Goalkeeper]
    A --> C[Defenders]
    A --> D[Midfielders]
    A --> E[Forwards]

    B --> GK[GK]

    C --> CB[Center Back]
    C --> LCB[Left Center Back]
    C --> RCB[Right Center Back]
    C --> LB[Left Back]
    C --> RB[Right Back]
    C --> LWB[Left Wing Back]
    C --> RWB[Right Wing Back]

    D --> CDM[Defensive Midfielder]
    D --> CM[Central Midfielder]
    D --> B2B[Box-to-Box Midfielder]
    D --> CAM[Attacking Midfielder]
    D --> LM[Left Midfielder]
    D --> RM[Right Midfielder]

    E --> LW[Left Winger]
    E --> RW[Right Winger]
    E --> ST[Striker]
    E --> CF[Center Forward]
    E --> SS[Second Striker]
    E --> F9[False 9]
```

## 9.2 Role Styles

A position is not enough. The system should support position roles.

| Position | Possible Role Styles |
|---|---|
| GK | Shot Stopper, Sweeper Keeper, Distributor GK |
| CB | Stopper, Cover CB, Ball-Playing CB, Aggressive CB |
| FB | Defensive Fullback, Overlapping Fullback, Inverted Fullback |
| WB | High Wingback, Balanced Wingback, Crossing Wingback |
| CDM | Ball-Winner, Anchor, Deep-Lying Playmaker |
| CM | Box-to-Box, Controller, Carrier, Support Midfielder |
| CAM | Creator, Advanced Playmaker, Shadow Striker |
| Winger | Traditional Winger, Inside Forward, Wide Playmaker |
| ST | Poacher, Target Man, Pressing Forward, Complete Forward |
| CF / False 9 | Link Forward, False 9, Deep Forward |

## 9.3 Position Trial Status

Each player may have multiple position trials.

| Trial Status | Meaning |
|---|---|
| Not Started | No evaluation yet |
| Active Trial | Currently being tested |
| Needs More Sessions | Minimum session requirement not reached |
| Review Ready | Enough data collected |
| Recommended | System suggests this position |
| Not Recommended | Score or trend is weak |
| Fixed | Coach selected this position |
| Rejected | Coach decided not to continue |
| Reopened | Trial reopened after previous rejection/fixation |

---

# 10. Evaluation Modes

## 10.1 Mode Overview

```mermaid
flowchart LR
    A[Evaluation Session] --> B[Position Trial Mode]
    A --> C[Scrimmage / Match Mode]
    A --> D[General Training Mode]
    A --> E[Physical / Gym Mode]
    A --> F[Mental / Behavioral Mode]
    A --> G[Wellness / Readiness Mode]
    A --> H[Fixed Position Development Mode]
```

## 10.2 Position Trial Mode

Used when the coach wants to test a player in a position.

Key actions:

1. Create session.
2. Select pitch/formation.
3. Drag player into a position.
4. Mark player as Trial.
5. Select exact position and role style.
6. Open position-specific evaluation form.
7. Enter metrics.
8. Save evaluation.
9. System updates trial history.
10. System recalculates fit score if enough data exists.

## 10.3 Scrimmage / Match Mode

Used for 5v5, 7v7, 9v9, 11v11, friendly match, internal match, or academy match.

Features:

- Team A and Team B
- Formation per team
- Substitutes
- Player minutes
- Player events
- Player position during time period
- Trial or fixed status
- Substitution tracking
- Team-level evaluation
- Phase evaluation:
  - In possession
  - Out of possession
  - Transition to attack
  - Transition to defense
  - Set pieces
- Duels and contact evaluation
- Pressure behavior
- Discipline and communication

## 10.4 General Training Mode

Used for non-position-specific drills.

Examples:

- Passing drill
- First touch drill
- Ball control
- Rondo
- Dribbling circuit
- Finishing exercise
- Possession drill
- Pressing drill
- Transition drill
- Tactical walk-through
- Set-piece drill

## 10.5 Physical / Gym Mode

Used for general physical development.

Examples:

- Sprint test
- Endurance test
- Agility drill
- Jump/power
- Strength training
- Balance
- Flexibility
- Recovery
- Mobility
- Gym attendance
- Load monitoring

## 10.6 Mental / Behavioral Mode

Used to track player discipline, maturity, communication, confidence, coachability, focus, teamwork, and resilience.

## 10.7 Wellness / Readiness Mode

Used before or after training.

Possible fields:

- Sleep quality
- Fatigue level
- Muscle soreness
- Mood
- Stress
- Pain
- Injury concern
- Readiness to train
- Notes

## 10.8 Fixed Position Development Mode

Used after the player has been fixed in a position.

Key functions:

- Create baseline
- Track improvement
- Compare against position requirements
- Identify strengths
- Identify weaknesses
- Generate development plans
- Review progress over time
- Recommend training focus

---

# 11. Interactive Pitch Experience

## 11.1 Core Pitch Features

The coach sees a football pitch and can:

- Select match/session type.
- Select formation.
- Drag players into positions.
- Tap a player to evaluate.
- Tap a position to assign a player.
- Switch between Team A and Team B.
- Add substitutes.
- Mark a player as Trial or Fixed.
- Change player position during the same session.
- Record substitution minute.
- Open position-specific evaluation forms.
- View player mini-card.
- View current session score completion.

## 11.2 Pitch Interaction Flow

```mermaid
sequenceDiagram
    participant Coach
    participant FlutterApp
    participant LocalDB
    participant API
    participant Backend
    participant DB

    Coach->>FlutterApp: Open session pitch
    FlutterApp->>API: Fetch session + squad + formation
    API->>Backend: Validate permissions
    Backend->>DB: Load session data
    DB-->>Backend: Session data
    Backend-->>API: Response
    API-->>FlutterApp: Pitch state
    FlutterApp->>Coach: Display interactive pitch

    Coach->>FlutterApp: Drag player to RW
    FlutterApp->>LocalDB: Save local draft action
    Coach->>FlutterApp: Tap player and evaluate
    FlutterApp->>LocalDB: Save evaluation draft
    FlutterApp->>API: Sync evaluation when online
    API->>Backend: Validate + calculate
    Backend->>DB: Save evaluation + audit log
    Backend-->>API: Updated score
    API-->>FlutterApp: Score + recommendation
```

## 11.3 Pitch States

| State | Meaning |
|---|---|
| Empty Pitch | No players assigned |
| Draft Lineup | Players placed but session not started |
| Active Session | Evaluation ongoing |
| Partially Evaluated | Some players evaluated |
| Completed | All required forms completed |
| Closed | Session locked |
| Reopened | Session unlocked by authorized user |
| Synced | All changes uploaded |
| Pending Sync | Offline changes exist |

---

# 12. Evaluation Form Design

## 12.1 Form Levels

The app should support three levels of evaluation detail:

| Level | Use Case | Fields |
|---|---|---|
| Quick Evaluation | Fast coach input after session | 1–5 ratings, notes, tags |
| Standard Evaluation | Normal training/match | Main KPIs, counters, ratings, notes |
| Detailed Evaluation | High-value assessment | Event counts, weighted metrics, tactical details, physical context |

## 12.2 Dynamic Form Engine

Forms should not be hardcoded only in Flutter. They should be driven by backend configuration.

A form template includes:

- Form name
- Mode
- Position
- Role style
- Age group
- Metrics
- Field types
- Required fields
- Default weights
- Scoring rule
- Visibility conditions
- Validation rules

## 12.3 Field Types

| Field Type | Example |
|---|---|
| Numeric count | Shots, tackles, interceptions |
| Percentage | Pass accuracy, cross accuracy |
| Rating 1–5 | Decision-making, communication |
| Rating 1–10 | Overall tactical discipline |
| Boolean | Injured, completed drill |
| Multi-select | Mistake type, strength tags |
| Text note | Coach observations |
| Timer | Sprint time, endurance time |
| Duration | Minutes played |
| Event counter | Successful/failed attempts |
| Slider | Fatigue, confidence |
| Photo/video attachment | Future evidence |
| QR scan | Attendance/player selection |

## 12.4 Form Example: Right Winger

| Metric | Type | Weight | Notes |
|---|---|---:|---|
| 1v1 Attempts | Count | 5 | Number of take-on attempts |
| Successful Dribbles | Count/Rate | 10 | More valuable when under pressure |
| Cross Accuracy | % | 10 | Successful crosses into dangerous areas |
| Key Passes | Count | 8 | Passes creating goal-scoring chances |
| Runs Behind Defense | Rating | 8 | Tactical off-ball movement |
| Final Third Decision | Rating | 12 | Shot/pass/dribble choice |
| Pressing Contribution | Rating | 8 | First defensive reaction |
| Defensive Recovery | Rating | 7 | Tracking back and covering |
| Weak Foot Usage | Rating | 5 | Optional |
| Communication | Rating | 4 | Team behavior |
| Overall Coach Note | Text | 0 | Non-scored |

## 12.5 Form Example: Center Back

| Metric | Type | Weight |
|---|---|---:|
| Defensive Positioning | Rating | 12 |
| Aerial Duels Won | Count/Rate | 10 |
| Tackles Success | Count/Rate | 8 |
| Interceptions | Count | 8 |
| Clearances Quality | Rating | 5 |
| Build-up Passing | Rating/% | 8 |
| Pressure Resistance | Rating | 7 |
| Covering Space | Rating | 10 |
| Communication | Rating | 8 |
| Mistakes Leading to Chance | Count | Negative |
| Discipline | Rating | 4 |

## 12.6 Form Example: Goalkeeper

| Metric | Type | Weight |
|---|---|---:|
| Shot Stopping | Rating/Count | 12 |
| Saves | Count | 8 |
| 1v1 Saves | Count/Rating | 8 |
| Handling/Catching | Rating | 10 |
| Cross Claiming | Rating | 8 |
| Diving Technique | Rating | 6 |
| Distribution Accuracy | % | 8 |
| Long Distribution | Rating | 5 |
| Sweeper Actions | Count/Rating | 5 |
| Communication | Rating | 10 |
| Positioning | Rating | 10 |
| Mistakes Leading to Goal | Count | Negative |

## 12.7 Form Example: General Passing Drill

| Metric | Type | Weight |
|---|---|---:|
| Pass Accuracy | % | 20 |
| First Touch | Rating | 15 |
| Body Orientation | Rating | 10 |
| Passing Speed | Rating | 10 |
| Decision Speed | Rating | 15 |
| Weak Foot Passing | Rating | 10 |
| Performance Under Pressure | Rating | 15 |
| Coach Notes | Text | 0 |

---

# 13. Position KPI Matrix

## 13.1 Goalkeeper

| Category | KPIs |
|---|---|
| Technical | Saves, handling, diving, distribution, catching |
| Tactical | Positioning, angle control, sweeper decisions, communication |
| Physical | Reaction, power, agility, jumping |
| Mental | Courage, composure, concentration |
| Negative | Handling errors, wrong positioning, late decisions |

## 13.2 Center Back

| Category | KPIs |
|---|---|
| Technical | Tackling, heading, passing, clearances |
| Tactical | Positioning, covering, line control, marking |
| Physical | Strength, speed, aerial power |
| Mental | Leadership, aggression control, focus |
| Negative | Mistakes leading to shots, poor marking, bad clearances |

## 13.3 Fullback / Wingback

| Category | KPIs |
|---|---|
| Technical | Crossing, tackling, passing, dribbling |
| Tactical | Overlap timing, defensive recovery, covering inside channel |
| Physical | Stamina, acceleration, repeated sprint ability |
| Mental | Discipline, decision balance between attack/defense |
| Negative | Being caught high, weak 1v1 defense, poor recovery |

## 13.4 Defensive Midfielder

| Category | KPIs |
|---|---|
| Technical | Short passing, long passing, ball control, interception touch |
| Tactical | Screening defense, scanning, passing lanes, pressing triggers |
| Physical | Agility, duel strength, stamina |
| Mental | Calmness, awareness, leadership |
| Negative | Losing ball centrally, poor scanning, bad positioning |

## 13.5 Central Midfielder

| Category | KPIs |
|---|---|
| Technical | Passing range, first touch, ball carrying |
| Tactical | Support angles, tempo control, transition reading |
| Physical | Engine, mobility, balance |
| Mental | Decision speed, confidence, consistency |
| Negative | Slow decisions, poor support, low work rate |

## 13.6 Attacking Midfielder

| Category | KPIs |
|---|---|
| Technical | Key passes, through balls, dribbling, shooting |
| Tactical | Between-lines movement, chance creation, final-third decisions |
| Physical | Agility, acceleration, balance |
| Mental | Creativity, composure, risk selection |
| Negative | Forced passes, poor defensive contribution, low awareness |

## 13.7 Winger

| Category | KPIs |
|---|---|
| Technical | 1v1 dribbling, crossing, shooting, first touch |
| Tactical | Width, inside runs, timing, pressing |
| Physical | Speed, acceleration, stamina |
| Mental | Confidence, bravery, decision-making |
| Negative | Losing ball repeatedly, poor crossing, no defensive recovery |

## 13.8 Striker

| Category | KPIs |
|---|---|
| Technical | Finishing, first touch, heading, hold-up play |
| Tactical | Movement, pressing, positioning, attacking space |
| Physical | Strength, acceleration, power |
| Mental | Composure, confidence, killer instinct |
| Negative | Missed big chances, poor movement, low pressing |

---

# 14. Scoring System

## 14.1 Score Types

The system should calculate multiple score layers:

| Score | Meaning |
|---|---|
| Session Score | Player score in one session |
| Position Session Score | Score in one position during one session |
| Position Trial Score | Aggregated score across trial sessions |
| Position Fit Score | Suitability for a position |
| General Skill Score | General football skills independent of position |
| Physical Score | Physical readiness and development |
| Mental/Behavioral Score | Psychological and behavioral profile |
| Consistency Score | Stability across sessions |
| Improvement Trend | Direction of development |
| Coach Confidence Level | How reliable the conclusion is |
| Overall Development Score | Combined long-term development indicator |

## 14.2 Position Fit Formula

Example configurable formula:

```text
Position Fit Score =
(Position-Specific KPI Score × 45%)
+ (General Football Skill Score × 15%)
+ (Physical Suitability Score × 15%)
+ (Tactical/Mental Score × 10%)
+ (Consistency Score × 10%)
+ (Coach Adjustment × 5%)
```

The weights should be configurable per academy and per position group.

## 14.3 Trial Readiness Formula

```text
Trial Readiness =
(number_of_completed_sessions >= minimum_required_sessions)
AND
(total_minutes >= minimum_required_minutes)
AND
(required_core_metrics_completed = true)
```

## 14.4 Consistency Score

Possible approach:

```text
Consistency Score = 100 - normalized_standard_deviation(session_scores)
```

Interpretation:

| Consistency | Meaning |
|---|---|
| 85–100 | Very stable |
| 70–84 | Acceptable |
| 55–69 | Variable |
| Below 55 | Unstable |

## 14.5 Improvement Trend

The system should compare recent sessions with older sessions.

```text
Trend Delta = Average(last N sessions) - Average(previous N sessions)
```

| Delta | Trend |
|---:|---|
| +8 or more | Strong improvement |
| +3 to +7 | Improving |
| -2 to +2 | Stable |
| -3 to -7 | Declining |
| -8 or less | Strong decline |

## 14.6 Negative Events

Some events should reduce score:

- Mistake leading to goal
- Mistake leading to big chance
- Red card
- Repeated loss of possession in dangerous area
- Poor discipline
- Missed mandatory training
- Ignoring coach instructions
- Tactical irresponsibility

Negative events should be configurable and should not over-punish youth players unfairly.

## 14.7 Coach Override

The coach may add a manual adjustment but must provide a reason.

Example:

- Player played while recovering from injury.
- Player played out of age group.
- Player was tested under difficult conditions.
- Player was assigned an unfamiliar tactical role.
- Player had poor support from teammates.

Coach override should be logged in audit trail.

---

# 15. Position Trial Engine

## 15.1 Trial Engine Goals

The engine should:

- Track every position the player was tested in.
- Calculate position-specific scores.
- Avoid one-day judgment.
- Compare positions fairly.
- Recommend best and alternative positions.
- Show confidence level.
- Explain why the recommendation was made.

## 15.2 Trial Engine Flow

```mermaid
flowchart TD
    A[Coach places player on pitch] --> B[Select Trial Position]
    B --> C[Open Position-Specific Form]
    C --> D[Save Evaluation]
    D --> E[Append to Trial History]
    E --> F{Minimum Sessions Reached?}
    F -- No --> G[Mark as Needs More Sessions]
    F -- Yes --> H[Calculate Aggregated Position Score]
    H --> I[Calculate Consistency]
    I --> J[Calculate Fit Score]
    J --> K[Compare Against Other Positions]
    K --> L[Generate Recommendation]
    L --> M[Coach Review]
    M --> N{Coach Decision}
    N -- Continue Trial --> B
    N -- Try Another Position --> O[Create Alternative Trial]
    N -- Fix Position --> P[Create Fixed Position Baseline]
    N -- Reject --> Q[Close Trial as Rejected]
```

## 15.3 Trial Review Output

For each player-position trial:

- Position
- Role style
- Number of sessions
- Total minutes
- Best session
- Worst session
- Average score
- Consistency score
- Improvement trend
- Strengths
- Weaknesses
- Coach notes summary
- Recommendation:
  - Continue trial
  - Fix position
  - Try alternative
  - Not suitable now
  - Needs physical development first
  - Needs technical development first

---

# 16. Fixed Position Development

## 16.1 Fixing a Player in a Position

When a coach decides that a player should be fixed in a position, the app should:

1. Require confirmation.
2. Show trial summary.
3. Show alternative positions.
4. Ask coach for reason.
5. Create fixed position baseline.
6. Lock trial result as historical evidence.
7. Start development plan.
8. Add audit log.

## 16.2 Fixed Position Baseline

Baseline includes:

- Position
- Role style
- Starting score
- Strengths
- Weaknesses
- Priority development areas
- Date fixed
- Coach who fixed
- Trial evidence
- Baseline notes

## 16.3 Development Plan

Each plan can include:

- Skill target
- Metric target
- Training focus
- Deadline
- Sessions required
- Responsible coach
- Notes
- Review date

Example:

| Development Area | Target | Timeframe |
|---|---|---|
| Crossing accuracy | Improve from 42% to 55% | 4 weeks |
| Defensive recovery | Improve rating from 2.8 to 3.8 | 4 weeks |
| Final-third decision | Reduce forced dribbles | 6 sessions |

## 16.4 Progress Monitoring

The app should show:

- Current score vs baseline
- Trend chart
- Skill-by-skill chart
- Weakness improvement
- Strength maintenance
- Sessions completed
- Coach notes
- Alerts

---

# 17. Training Session Design

## 17.1 Session Types

| Type | Description |
|---|---|
| Position Trial | Testing players in positions |
| Scrimmage | Match-like evaluation |
| Friendly Match | External/internal match |
| General Technical | Passing, shooting, dribbling, first touch |
| Tactical | Team shape, pressing, transitions |
| Physical | Speed, endurance, agility, strength |
| Gym | Strength and conditioning |
| Recovery | Mobility, flexibility, rehab |
| Mental/Team | Discipline, communication, leadership |
| Assessment Day | Full evaluation day |

## 17.2 Session Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Scheduled
    Scheduled --> Active
    Active --> Paused
    Paused --> Active
    Active --> Completed
    Completed --> Closed
    Closed --> Reopened
    Reopened --> Active
    Closed --> Archived
```

## 17.3 Session Fields

- Session title
- Date/time
- Location
- Age group
- Squad/team
- Session type
- Coach
- Assistant coaches
- Players invited
- Players attended
- Weather/context notes
- Training objective
- Evaluation required or optional
- Session status
- Completion percentage
- Attachments
- Notes

## 17.4 Session Closing

A session can be closed when:

- Attendance is complete.
- Required evaluations are complete or explicitly skipped.
- Coach final notes are added.
- Any pending sync is resolved or marked pending.
- Session summary is generated.

Closed sessions should be read-only unless reopened by an authorized user.

---

# 18. Substitution and Multi-Position Tracking

## 18.1 Why This Matters

A player may start as RW, then move to CAM, then play as ST. The system must support evaluation by time segment, not only by session.

## 18.2 Player Segment Model

Each session player involvement may include multiple segments:

| Segment | Start Minute | End Minute | Position | Trial/Fixed |
|---|---:|---:|---|---|
| 1 | 0 | 25 | RW | Trial |
| 2 | 26 | 45 | CAM | Trial |
| 3 | 46 | 60 | ST | Trial |

## 18.3 Substitution Flow

```mermaid
flowchart TD
    A[Coach taps Substitute] --> B[Select player out]
    B --> C[Select player in]
    C --> D[Enter minute/time]
    D --> E[Select incoming position]
    E --> F[Mark Trial or Fixed]
    F --> G[Create Player Segment]
    G --> H[Open Evaluation Form]
    H --> I[Save and Update Session]
```

## 18.4 Evaluation Rule

A player’s evaluation should be linked to:

- Session
- Team
- Time segment
- Position
- Role
- Mode
- Coach
- Metrics
- Minutes played

This prevents unfairly mixing multiple positions into one score.

---

# 19. Reports

## 19.1 Report Center

The app should have a Reports Center with filters:

- Player
- Team
- Age group
- Coach
- Position
- Date range
- Mode
- Trial status
- Fixed position
- Improvement trend
- Attendance
- Physical status
- Export type

## 19.2 Player Report

Includes:

- Player profile
- QR code
- Current status
- Primary position
- Alternative positions
- Position fit scores
- Strengths
- Weaknesses
- Technical score
- Tactical score
- Physical score
- Mental/behavioral score
- Attendance
- Wellness indicators
- Development plan
- Progress charts
- Coach notes
- Recommended next action

## 19.3 Position Trial Report

Includes:

- Player name
- Positions tested
- Number of sessions per position
- Total minutes per position
- Average score per position
- Consistency per position
- Trend per position
- Recommendation ranking
- Evidence notes
- Coach decision history

## 19.4 Team Report

Includes:

- Best current 11
- Formation recommendation
- Players under trial
- Fixed players
- Weakest positions
- Strongest positions
- Development priorities
- Attendance impact
- Physical readiness
- Substitution patterns
- Coach summary

## 19.5 Parent-Friendly Report

This report should avoid overly technical detail.

Includes:

- Simple progress summary
- Strengths
- Areas to improve
- Attendance
- Behavior/discipline
- Coach comment
- Next training focus

## 19.6 Management Report

Includes:

- Total players
- Active players
- Players under trial
- Players fixed
- Average development trend
- Attendance rate
- Coach activity
- Evaluation completion rate
- Age group distribution
- Academy performance summary

## 19.7 Report Export Formats

- PDF
- Excel
- CSV
- Share link future
- Print-ready view
- Parent mobile view future

---

# 20. QR Code Features

## 20.1 QR Use Cases

Each player should have a unique QR code.

Use cases:

- Quick player profile opening
- Attendance check-in
- Session check-in
- Evaluation shortcut
- Parent/player report access future
- Medical warning access for authorized staff
- Event participation tracking
- Player card printing

## 20.2 QR Security

QR code should not expose sensitive data directly.

Recommended QR payload:

```text
academy://player/{publicPlayerCode}
```

The app scans the code, sends it to backend, and backend returns allowed data based on user permissions.

## 20.3 QR Flow

```mermaid
sequenceDiagram
    participant Staff
    participant App
    participant API
    participant DB

    Staff->>App: Scan player QR
    App->>API: Resolve publicPlayerCode
    API->>DB: Find player and check permissions
    DB-->>API: Player data
    API-->>App: Allowed profile fields
    App-->>Staff: Display player quick actions
```

---

# 21. Notification System

## 21.1 Notification Types

- Session reminder
- Evaluation incomplete
- Trial ready for review
- Player improvement detected
- Player decline detected
- Injury/wellness alert
- Attendance absence
- Report generated
- Admin action
- Password/security notification
- Sync failed
- New plan assigned
- Future parent notifications

## 21.2 Notification Channels

Current:

- In-app notifications
- Push notifications via FCM

Future:

- Email
- WhatsApp/SMS integration
- Parent portal notifications
- Web dashboard notifications

---

# 22. Offline Mode and Sync

## 22.1 Why Offline Matters

Training grounds may have poor internet. Coaches must be able to:

- Open assigned sessions.
- View players.
- Record attendance.
- Evaluate players.
- Save notes.
- Continue working during weak/no internet.
- Sync later.

## 22.2 Offline Strategy

Recommended local storage:

- SQLite/Drift for structured local data
- Secure storage for tokens
- Local file cache for photos
- Sync queue for pending operations

## 22.3 Sync Queue

Every offline action becomes a queued command:

- `CreateEvaluationCommand`
- `UpdateEvaluationCommand`
- `MarkAttendanceCommand`
- `CreateSessionNoteCommand`
- `SubstitutePlayerCommand`
- `CloseSessionCommand`

## 22.4 Sync Flow

```mermaid
flowchart TD
    A[User action offline] --> B[Save command locally]
    B --> C[Mark as Pending Sync]
    C --> D{Internet Available?}
    D -- No --> C
    D -- Yes --> E[Send command batch to API]
    E --> F[Backend validates permission and version]
    F --> G{Conflict?}
    G -- No --> H[Commit to DB]
    G -- Yes --> I[Conflict Resolution]
    H --> J[Return sync success]
    I --> K[Return conflict details]
    J --> L[Mark local command synced]
    K --> M[Show user conflict screen]
```

## 22.5 Conflict Scenarios

| Scenario | Handling |
|---|---|
| Two coaches edit same evaluation | Last write not enough; show conflict |
| Session closed before offline sync | Admin/coach must resolve |
| Player deleted/archived before sync | Reject and show reason |
| User permission changed before sync | Backend rejects unauthorized command |
| Same attendance duplicated | Idempotency key prevents duplicate |
| Score config changed | Recalculate based on version used |

## 22.6 Idempotency

Every sync command should include:

- CommandId
- ClientId
- DeviceId
- UserId
- Timestamp
- EntityId
- Version
- Payload hash

This prevents duplicate operations.

---

# 23. System Architecture

## 23.1 Recommended Architecture

```mermaid
graph TD
    A[Flutter Mobile App] --> B[ASP.NET Core Web API]
    B --> C[(PostgreSQL or SQL Server)]
    B --> D[Object Storage]
    B --> E[Background Jobs]
    B --> F[Reporting Engine]
    B --> G[Notification Service]
    G --> H[Firebase Cloud Messaging]
    B --> I[Future AI Service]
    B --> J[Future Video Service]
    B --> K[Future SaaS Controller]
```

## 23.2 Why Custom Backend

A custom backend is recommended because this system contains complex business logic:

- Position evaluation rules
- Role-based permissions
- Scoring engine
- Trial engine
- Audit trail
- Dynamic forms
- Reports
- Offline sync validation
- Conflict resolution
- Future AI
- Future SaaS control
- Sensitive player data protection

## 23.3 Backend Layers

```mermaid
graph TD
    API[API Layer] --> APP[Application Layer]
    APP --> DOMAIN[Domain Layer]
    APP --> INFRA[Infrastructure Layer]
    INFRA --> DB[Persistence Layer]
    INFRA --> STORAGE[Storage Layer]
    INFRA --> NOTIF[Notification Layer]
    INFRA --> REPORT[Reporting Layer]
    INFRA --> AI[Future AI Layer]
```

## 23.4 Backend Project Structure

```text
src/
  Academy.Api/
    Controllers/
    Middlewares/
    Filters/
    Swagger/
    Program.cs

  Academy.Application/
    Features/
      Players/
      Sessions/
      Evaluations/
      PositionTrials/
      Reports/
      Users/
      Roles/
      Sync/
    DTOs/
    Validators/
    Interfaces/
    Services/

  Academy.Domain/
    Entities/
    ValueObjects/
    Enums/
    Events/
    Rules/
    Scoring/

  Academy.Infrastructure/
    Persistence/
    Repositories/
    Identity/
    Storage/
    Notifications/
    Reporting/
    BackgroundJobs/
    ExternalIntegrations/

  Academy.Shared/
    Constants/
    Errors/
    Result/
    Pagination/
    Localization/

tests/
  Academy.UnitTests/
  Academy.IntegrationTests/
  Academy.ApiTests/
```

## 23.5 Flutter Architecture

Recommended Flutter structure:

```text
lib/
  core/
    api/
    auth/
    errors/
    navigation/
    permissions/
    storage/
    sync/
    theme/
    utils/
    widgets/

  features/
    auth/
    dashboard/
    players/
    users/
    roles/
    sessions/
    pitch/
    evaluations/
    position_trials/
    fixed_development/
    training/
    physical/
    reports/
    notifications/
    settings/
    offline_sync/

  shared/
    models/
    components/
    forms/
    charts/
    qr/
```

## 23.6 Flutter State Management

Recommended:

- Cubit/BLoC for business flows
- Repository pattern
- DTO mapping
- Local cache layer
- Feature-based foldering
- Clear separation between UI, state, data, and domain logic

---

# 24. Data Model Overview

## 24.1 Entity Relationship Diagram

```mermaid
erDiagram
    ACADEMY ||--o{ USER : has
    ACADEMY ||--o{ PLAYER : owns
    ACADEMY ||--o{ TEAM : has
    ACADEMY ||--o{ SESSION : schedules
    ACADEMY ||--o{ POSITION_PROFILE : configures
    USER ||--o{ SESSION : creates
    USER ||--o{ EVALUATION : performs
    PLAYER ||--o{ PLAYER_TEAM : assigned
    TEAM ||--o{ PLAYER_TEAM : contains
    SESSION ||--o{ SESSION_PLAYER : includes
    SESSION_PLAYER ||--o{ PLAYER_SEGMENT : has
    PLAYER ||--o{ POSITION_TRIAL : tested
    POSITION_TRIAL ||--o{ EVALUATION : contains
    SESSION ||--o{ EVALUATION : has
    EVALUATION ||--o{ EVALUATION_METRIC_VALUE : stores
    FORM_TEMPLATE ||--o{ FORM_METRIC : defines
    FORM_METRIC ||--o{ EVALUATION_METRIC_VALUE : records
    PLAYER ||--o{ FIXED_POSITION : assigned
    FIXED_POSITION ||--o{ DEVELOPMENT_PLAN : has
    DEVELOPMENT_PLAN ||--o{ DEVELOPMENT_TASK : includes
    PLAYER ||--o{ ATTENDANCE : records
    SESSION ||--o{ ATTENDANCE : has
    PLAYER ||--o{ WELLNESS_RECORD : has
    PLAYER ||--o{ PHYSICAL_TEST : has
    USER ||--o{ AUDIT_LOG : causes
```

## 24.2 Core Tables

### Academy

- Id
- Name
- LogoUrl
- Country
- City
- TimeZone
- DefaultLanguage
- IsActive
- AppInstanceId
- LicenseKey nullable
- ExternalControllerId nullable
- CreatedAt
- UpdatedAt

### User

- Id
- AcademyId
- FullName
- Email
- Phone
- PasswordHash
- RoleId
- IsActive
- LastLoginAt
- CreatedAt
- UpdatedAt

### Role

- Id
- AcademyId
- Name
- Description
- IsSystemRole
- CreatedAt

### Permission

- Id
- Code
- Name
- Description

### RolePermission

- RoleId
- PermissionId

### Player

- Id
- AcademyId
- PublicCode
- FullName
- Nickname
- DateOfBirth
- AgeGroupId
- HeightCm
- WeightKg
- DominantFoot
- SecondaryFootLevel
- PreferredPositionId nullable
- CurrentFixedPositionId nullable
- Status
- PhotoUrl
- GuardianName
- GuardianPhone
- MedicalNotes encrypted/limited
- JoinedAt
- CreatedByUserId
- CreatedAt
- UpdatedAt

### Position

- Id
- Code
- Name
- Line
- Side
- IsActive

### PositionRole

- Id
- PositionId
- Name
- Description

### PositionProfile

- Id
- AcademyId
- PositionId
- RoleId nullable
- AgeGroupId nullable
- WeightConfigJson
- RequiredMetricsJson
- MinimumTrialSessions
- MinimumTrialMinutes
- IsActive

### Session

- Id
- AcademyId
- Title
- Type
- Date
- StartTime
- EndTime
- Location
- TeamId nullable
- Status
- CreatedByUserId
- ClosedByUserId nullable
- ClosedAt nullable
- ReopenedByUserId nullable
- ReopenedAt nullable
- Notes
- CreatedAt
- UpdatedAt

### SessionPlayer

- Id
- SessionId
- PlayerId
- TeamSide
- IsStarter
- IsSubstitute
- AttendanceStatus
- Notes

### PlayerSegment

- Id
- SessionPlayerId
- StartMinute
- EndMinute
- PositionId
- PositionRoleId nullable
- IsTrial
- IsFixedPosition
- FormationSlot
- Notes

### PositionTrial

- Id
- AcademyId
- PlayerId
- PositionId
- PositionRoleId nullable
- Status
- StartedAt
- ClosedAt nullable
- MinimumSessions
- MinimumMinutes
- TotalSessions
- TotalMinutes
- AverageScore
- ConsistencyScore
- FitScore
- Trend
- Recommendation
- CoachDecision
- Notes

### Evaluation

- Id
- AcademyId
- SessionId
- PlayerId
- PlayerSegmentId nullable
- PositionTrialId nullable
- Mode
- FormTemplateId
- EvaluatorUserId
- Score
- RawScore
- WeightedScore
- CoachAdjustment
- CoachAdjustmentReason
- Status
- CreatedAt
- UpdatedAt

### EvaluationMetricValue

- Id
- EvaluationId
- MetricId
- ValueNumber nullable
- ValueText nullable
- ValueBoolean nullable
- ValueJson nullable
- ScoreContribution
- Notes

### FormTemplate

- Id
- AcademyId nullable
- Name
- Mode
- PositionId nullable
- PositionRoleId nullable
- AgeGroupId nullable
- Version
- IsActive

### FormMetric

- Id
- FormTemplateId
- MetricCode
- Name
- Description
- FieldType
- Weight
- MinValue
- MaxValue
- IsRequired
- IsNegative
- DisplayOrder
- ValidationJson

### FixedPosition

- Id
- PlayerId
- PositionId
- PositionRoleId nullable
- FixedByUserId
- FixedAt
- BaselineScore
- EvidenceSummary
- Reason
- IsCurrent

### DevelopmentPlan

- Id
- PlayerId
- FixedPositionId
- Title
- StartDate
- EndDate nullable
- Status
- CreatedByUserId
- Notes

### DevelopmentTask

- Id
- DevelopmentPlanId
- Area
- TargetMetric
- CurrentValue
- TargetValue
- DueDate
- Status
- Notes

### Attendance

- Id
- SessionId
- PlayerId
- Status
- CheckInTime
- CheckOutTime
- CheckedByUserId
- Method
- Notes

### WellnessRecord

- Id
- PlayerId
- SessionId nullable
- SleepQuality
- Fatigue
- MuscleSoreness
- Mood
- Stress
- Pain
- ReadinessScore
- Notes
- CreatedByUserId
- CreatedAt

### AuditLog

- Id
- AcademyId
- UserId
- EntityType
- EntityId
- Action
- OldValueJson
- NewValueJson
- IpAddress
- DeviceId
- CreatedAt

---

# 25. API Design

## 25.1 API Style

Recommended:

- REST API for primary CRUD and workflows
- JWT authentication
- Refresh tokens
- Role/permission authorization
- Pagination
- Filtering
- Sorting
- Standard error responses
- Idempotency keys for sync commands
- Versioned endpoints

## 25.2 API Endpoint Groups

```text
/api/v1/auth
/api/v1/users
/api/v1/roles
/api/v1/permissions
/api/v1/players
/api/v1/teams
/api/v1/sessions
/api/v1/pitch
/api/v1/evaluations
/api/v1/position-trials
/api/v1/fixed-positions
/api/v1/development-plans
/api/v1/training
/api/v1/physical
/api/v1/wellness
/api/v1/reports
/api/v1/qr
/api/v1/sync
/api/v1/notifications
/api/v1/settings
/api/v1/audit
```

## 25.3 Example Endpoints

### Auth

```http
POST /api/v1/auth/login
POST /api/v1/auth/refresh
POST /api/v1/auth/logout
POST /api/v1/auth/change-password
```

### Players

```http
GET /api/v1/players
GET /api/v1/players/{id}
POST /api/v1/players
PUT /api/v1/players/{id}
DELETE /api/v1/players/{id}
GET /api/v1/players/{id}/timeline
GET /api/v1/players/{id}/position-summary
GET /api/v1/players/{id}/reports
```

### Sessions

```http
POST /api/v1/sessions
GET /api/v1/sessions
GET /api/v1/sessions/{id}
PUT /api/v1/sessions/{id}
POST /api/v1/sessions/{id}/start
POST /api/v1/sessions/{id}/close
POST /api/v1/sessions/{id}/reopen
POST /api/v1/sessions/{id}/attendance
POST /api/v1/sessions/{id}/players
POST /api/v1/sessions/{id}/substitutions
```

### Position Trials

```http
POST /api/v1/position-trials
GET /api/v1/position-trials/player/{playerId}
GET /api/v1/position-trials/{id}
POST /api/v1/position-trials/{id}/review
POST /api/v1/position-trials/{id}/fix-position
POST /api/v1/position-trials/{id}/reject
POST /api/v1/position-trials/{id}/continue
```

### Evaluations

```http
POST /api/v1/evaluations
PUT /api/v1/evaluations/{id}
GET /api/v1/evaluations/{id}
GET /api/v1/evaluations/player/{playerId}
GET /api/v1/evaluations/session/{sessionId}
```

### Sync

```http
POST /api/v1/sync/pull
POST /api/v1/sync/push
POST /api/v1/sync/resolve-conflict
GET /api/v1/sync/status
```

---

# 26. Security

## 26.1 Security Principles

- Never trust the mobile app alone.
- All sensitive operations must be validated by the backend.
- Use permissions for every critical action.
- Log sensitive changes in audit trail.
- Encrypt sensitive data where needed.
- Do not expose database credentials to the mobile app.
- Do not store passwords locally.
- Secure tokens properly.
- Use HTTPS only.
- Apply rate limiting.
- Validate all inputs.

## 26.2 Sensitive Data

Sensitive fields include:

- Player medical notes
- Injury history
- Guardian contact information
- User credentials
- Reports
- Private coach notes
- Wellness data
- Authentication tokens

## 26.3 Mobile Security

- Store access token in secure storage.
- Use refresh token rotation.
- Consider biometric app lock for admins.
- Prevent screenshots on sensitive screens if required.
- Obfuscate release builds.
- Avoid logging sensitive data.
- Use certificate pinning if needed.

## 26.4 Backend Security

- JWT validation
- Permission middleware
- Input validation
- Audit logs
- Rate limits
- Secure file upload validation
- Antivirus scanning for uploaded files future
- Background job isolation
- Database backups
- Soft delete for important entities
- Admin action confirmation

---

# 27. Audit Trail

## 27.1 Actions to Audit

- Login failure/success
- User creation/update/deactivation
- Role changes
- Permission changes
- Player creation/update/delete/archive
- Medical note changes
- Session close/reopen
- Evaluation create/update/delete
- Coach adjustment
- Position fixation
- Position unfix/reassessment
- Report export
- Data import/export
- Sync conflict resolution
- Settings/scoring changes

## 27.2 Audit Entry Example

```json
{
  "entityType": "PlayerPosition",
  "entityId": "player-fixed-position-id",
  "action": "FixPosition",
  "oldValue": {
    "status": "UnderTrial",
    "position": null
  },
  "newValue": {
    "status": "Fixed",
    "position": "Right Winger"
  },
  "reason": "Best fit after 5 sessions with 82% score and 86% consistency"
}
```

---

# 28. AI Future Module

## 28.1 AI Assistant Use Cases

The AI assistant can help coaches ask:

- Who are the top 3 players to try as CDM?
- Which player improved most this month?
- Why is player X not suitable as RW?
- What training plan should I use for player Y?
- Which players are declining physically?
- Which players should be moved to another position trial?
- Generate a parent-friendly report for this player.
- Summarize this training session.
- Suggest next week’s training focus.

## 28.2 AI Recommendation Types

| Recommendation | Example |
|---|---|
| Position suggestion | Try player as CAM based on passing and decision speed |
| Development plan | Improve crossing, defensive recovery, weak foot |
| Risk warning | Player fatigue increased for 3 consecutive sessions |
| Trial warning | Not enough sessions to fix position yet |
| Squad suggestion | Best current 11 for 4-3-3 formation |
| Training suggestion | Run transition drills for midfield group |

## 28.3 AI Architecture Future

```mermaid
graph TD
    A[Flutter App] --> B[ASP.NET Core API]
    B --> C[Player Data]
    B --> D[Evaluation Data]
    B --> E[Reports Data]
    B --> F[AI Orchestrator]
    F --> G[Prompt Builder]
    G --> H[LLM Provider]
    F --> I[Rules Engine]
    F --> J[Safety and Permission Filter]
    J --> K[AI Response]
    K --> A
```

## 28.4 AI Safety Rules

- AI must not override coach decisions.
- AI must explain recommendations.
- AI must show evidence.
- AI must not expose private medical data to unauthorized users.
- AI must not generate final medical diagnosis.
- AI suggestions must be logged if used in official reports.
- AI must distinguish between data-backed recommendation and low-confidence suggestion.

---

# 29. Video Analysis Future Module

## 29.1 Phase 1: Manual Video Tagging

Coach uploads video and manually tags events:

- Shot
- Goal
- Assist
- Key pass
- Dribble
- Tackle
- Interception
- Mistake
- Pressing action
- Wrong decision
- Good movement
- Defensive recovery
- 1v1 duel

## 29.2 Phase 2: Clip Builder

The system creates:

- Player highlight clips
- Mistake clips
- Position-specific clips
- Training review clips
- Parent-friendly clips

## 29.3 Phase 3: AI-Assisted Video

Future possible features:

- Player tracking
- Ball tracking
- Heatmap
- Event detection
- Automatic tagging
- Tactical shape analysis
- Off-ball movement detection

## 29.4 Video Data Model

- Video
- SessionId
- UploadedBy
- FileUrl
- Duration
- Tags
- LinkedPlayerId
- LinkedEvaluationId
- ClipStart
- ClipEnd
- Notes

---

# 30. Dashboard Screens

## 30.1 Admin Home

- Total players
- Active sessions
- Coaches
- Pending evaluations
- Trial reviews ready
- Players needing attention
- Recent reports
- Quick actions

## 30.2 Coach Home

- Today’s sessions
- Assigned teams
- Pending evaluations
- Trial players
- Fixed players needing review
- Physical/wellness alerts
- Quick pitch builder

## 30.3 Player Profile

Tabs:

- Overview
- Position Trials
- Fixed Position
- Evaluations
- Training History
- Physical
- Wellness
- Reports
- Notes
- QR

## 30.4 Pitch Builder

- Select session
- Select formation
- Drag/drop players
- Team A/B
- Substitutes
- Tap player
- Evaluation status indicators
- Trial/fixed badges

## 30.5 Evaluation Form

- Player header
- Position header
- Mode
- Metrics
- Notes
- Save draft
- Submit
- Offline status

## 30.6 Reports

- Filter
- Preview
- Export
- Share future
- Compare

---

# 31. UX Principles

## 31.1 Fast Coach Input

Coaches should not spend more time typing than coaching.

Use:

- Quick ratings
- Large buttons
- Smart defaults
- Pre-filled session data
- Tap counters
- Drag/drop
- Voice notes future
- Offline drafts

## 31.2 Visual Clarity

Use:

- Position badges
- Trial/fixed labels
- Score colors
- Trend arrows
- Completion indicators
- Player cards
- Charts
- Heatmaps future

## 31.3 Mobile-First Admin

Even admin operations must be easy on mobile:

- Search
- Filters
- Bottom sheets
- Step-by-step forms
- Confirmation dialogs
- Bulk actions where possible

---

# 32. Suggested MVP

## 32.1 MVP Goal

Deliver the core value: create players, place them on a pitch, evaluate them by position, track repeated trials, and generate basic reports.

## 32.2 MVP Modules

### Must-Have

1. Authentication
2. Roles and permissions
3. Player management
4. Coach/staff management
5. Team/squad management
6. Interactive pitch
7. Position trial mode
8. Position-specific evaluation forms
9. Session management
10. Attendance
11. QR code for players
12. Position trial history
13. Fit score calculation
14. Fixed position assignment
15. Basic development tracking
16. Reports
17. Audit log
18. Offline draft support
19. Backend API
20. Database

### Should-Have

1. General training mode
2. Physical/gym mode
3. Wellness/readiness
4. Substitution tracking
5. Export PDF
6. Export Excel
7. Push notifications
8. Dynamic form configuration

### Could-Have

1. AI basic report summary
2. Video manual tagging
3. Parent report view
4. Advanced charts
5. Web dashboard

### Not MVP

1. Computer vision
2. Full SaaS billing
3. Full parent portal
4. Wearable integration
5. GPS integration
6. Multi-client tenant billing

---

# 33. MVP User Stories

## 33.1 Admin

- As an admin, I can create coaches so they can evaluate players.
- As an admin, I can create players and assign them to teams.
- As an admin, I can manage permissions.
- As an admin, I can view reports.
- As an admin, I can export player reports.
- As an admin, I can review audit logs.

## 33.2 Coach

- As a coach, I can create a training session.
- As a coach, I can place players on the pitch.
- As a coach, I can mark a player as trial in a selected position.
- As a coach, I can evaluate a player using a form specific to that position.
- As a coach, I can evaluate substitutes.
- As a coach, I can view trial history.
- As a coach, I can fix a player in a position.
- As a coach, I can track development after fixation.

## 33.3 Staff

- As staff, I can scan player QR code.
- As staff, I can mark attendance.
- As staff, I can add player profile information if permitted.
- As medical/fitness staff, I can add physical or wellness records.

## 33.4 Analyst

- As an analyst, I can review team/player reports.
- As an analyst, I can compare position trials.
- As an analyst, I can export data if permitted.

---

# 34. Acceptance Criteria Examples

## 34.1 Position Trial Evaluation

```gherkin
Feature: Position Trial Evaluation

Scenario: Coach evaluates a player as right winger
  Given the coach has permission to evaluate players
  And a session is active
  And the player is placed as Right Winger
  When the coach opens the player evaluation form
  Then the app displays the Right Winger form
  And the coach can enter position-specific metrics
  And the system saves the evaluation
  And the position trial history is updated
```

## 34.2 Minimum Sessions Rule

```gherkin
Feature: Trial Readiness

Scenario: Player has not completed minimum trial sessions
  Given the academy minimum trial sessions for RW is 3
  And the player has only 1 completed RW evaluation
  When the coach opens the trial review
  Then the system shows "Needs more sessions"
  And the system does not recommend final fixation with high confidence
```

## 34.3 Fix Position

```gherkin
Feature: Fixed Position

Scenario: Coach fixes player as Right Winger
  Given the player has completed required trial sessions
  And the coach has permission to fix positions
  When the coach selects "Fix Position"
  Then the app shows a confirmation modal
  And the coach must enter a reason
  And the system creates a fixed position baseline
  And the action is added to audit trail
```

---

# 35. Roadmap

## 35.1 Phase 1 — MVP Core

- Auth
- User roles
- Player profiles
- Teams
- Sessions
- Pitch builder
- Position trial
- Evaluation forms
- Trial score
- Fixed position
- Basic reports
- QR
- Audit
- Backend
- Database

## 35.2 Phase 2 — Full Training Intelligence

- General training mode
- Physical/gym mode
- Wellness
- Advanced reports
- Development plans
- Push notifications
- Advanced filtering
- Offline sync improvements

## 35.3 Phase 3 — Advanced Analytics

- Position comparison
- Best 11 recommendation
- Formation recommendation
- Team weakness analysis
- Player similarity
- Trend alerts
- Coach performance analytics

## 35.4 Phase 4 — AI Assistant

- AI report summaries
- AI development plans
- AI position recommendations
- AI coach query interface
- AI safety and evidence layer

## 35.5 Phase 5 — Video Module

- Manual tagging
- Clip builder
- Video-linked evaluations
- Player highlights
- Future AI video support

## 35.6 Phase 6 — Web and SaaS Controller

- Web admin dashboard
- External licensing controller
- Feature flags
- Multi-branch
- Multi-academy readiness
- Billing possible future

---

# 36. Deployment Architecture

## 36.1 Recommended Deployment

```mermaid
graph TD
    A[Flutter Android/iOS App] --> B[HTTPS API Gateway]
    B --> C[ASP.NET Core API]
    C --> D[(PostgreSQL/SQL Server)]
    C --> E[Object Storage]
    C --> F[Redis Cache Future]
    C --> G[Background Jobs]
    C --> H[Report Generator]
    C --> I[FCM]
    C --> J[Monitoring/Logging]
```

## 36.2 Environments

- Development
- Staging
- Production

## 36.3 CI/CD

Recommended:

- GitHub Actions or Azure DevOps
- Automated tests
- Build backend
- Run migrations
- Build Flutter APK/IPA
- Deploy staging
- Manual approval for production
- Version tagging

---

# 37. Non-Functional Requirements

## 37.1 Performance

- Player profile opens under 2 seconds on normal connection.
- Evaluation form saves locally instantly.
- Sync should run in background.
- Reports may be generated asynchronously.
- Pitch screen should remain smooth with 22+ players and substitutes.

## 37.2 Scalability

Current single-client system should support:

- Thousands of players
- Multiple teams
- Multiple coaches
- Multiple sessions per day
- Years of evaluation history

Future architecture should support multi-academy if needed.

## 37.3 Reliability

- Offline draft support
- Retry failed sync
- Audit important actions
- Database backups
- Error tracking
- Crash reporting

## 37.4 Maintainability

- Clean architecture
- Feature-based modules
- Testable services
- Configurable forms
- Versioned APIs
- Clear documentation

## 37.5 Security

- HTTPS
- JWT
- Refresh token rotation
- Permission validation
- Secure storage
- Audit trail
- Data encryption for sensitive fields
- OWASP-aware implementation

---

# 38. Testing Strategy

## 38.1 Backend Tests

- Unit tests for scoring engine
- Unit tests for trial readiness
- Unit tests for permissions
- Integration tests for APIs
- Database migration tests
- Sync conflict tests
- Report generation tests

## 38.2 Flutter Tests

- Widget tests
- Cubit/BLoC tests
- Offline sync tests
- Form validation tests
- Pitch interaction tests
- QR scanning tests
- Permission UI tests

## 38.3 Business Test Cases

- Player tested in multiple positions.
- Same player plays two positions in same session.
- Player is substituted in and evaluated.
- Offline coach submits evaluation after session closed.
- Admin changes scoring weight.
- Player is fixed in position.
- Player is reassessed later.
- Report exports correctly.
- Unauthorized user cannot view medical notes.

---

# 39. Important Edge Cases

## 39.1 Player Plays Multiple Positions Same Day

Solution:

- Create separate player segments.
- Create separate evaluations per segment.
- Do not merge scores blindly.

## 39.2 Player Has Bad Day

Solution:

- Use repeated trials.
- Use consistency and trend.
- Allow context note.

## 39.3 Coach Bias

Solution:

- Require evidence.
- Compare multiple sessions.
- Allow multiple evaluators.
- Track coach adjustment separately.
- Show raw score vs adjusted score.

## 39.4 Player Injured

Solution:

- Mark limited participation.
- Exclude session from fit score if needed.
- Keep medical/wellness context.

## 39.5 Evaluation Incomplete

Solution:

- Save as draft.
- Show completion percentage.
- Do not include incomplete score unless configured.

## 39.6 Dynamic Form Changes

Solution:

- Version form templates.
- Old evaluations keep original form version.
- New evaluations use latest active version.

## 39.7 Scoring Weight Changes

Solution:

- Store scoring version.
- Optionally recalculate historical data.
- Keep audit trail.

## 39.8 Offline Duplicate Submission

Solution:

- Use idempotency keys.
- Backend ignores repeated command.

---

# 40. Competitive Positioning

Existing tools may offer club management, training planning, communication, payments, scheduling, statistics, or video analytics. This system should position itself around:

- Multi-position player trials
- Position-specific forms
- Repeated evidence-based evaluation
- Player fit score
- Fixed position development
- Coach decision support
- Academy-owned mobile-first workflow
- Future AI and video expansion

The product should not try to copy all club management tools first. It should dominate the position intelligence and player development workflow.

---

# 41. Implementation Priorities

## 41.1 Build First

1. Backend foundation
2. Auth and permissions
3. Player profile
4. Position catalog
5. Session model
6. Interactive pitch
7. Evaluation forms
8. Position trial engine
9. Basic reports
10. QR

## 41.2 Build Second

1. General training
2. Physical/gym
3. Wellness
4. Development plans
5. Advanced reports
6. Offline sync
7. Notifications

## 41.3 Build Later

1. AI
2. Video
3. Web
4. SaaS controller
5. Parent portal
6. Wearables

---

# 42. Suggested Technology Stack

## 42.1 Mobile

- Flutter
- Dart
- Cubit/BLoC
- Dio or similar HTTP client
- Drift/SQLite for offline storage
- Secure Storage
- QR scanner package
- Charts package
- PDF preview/export support
- Firebase Messaging for push notifications

## 42.2 Backend

- ASP.NET Core Web API
- Clean Architecture
- Entity Framework Core
- PostgreSQL preferred or SQL Server if required
- JWT Authentication
- Permission-based authorization
- Background jobs
- Reporting service
- Object storage integration

## 42.3 Database

Preferred:

- PostgreSQL

Alternative:

- SQL Server

## 42.4 Storage

- Azure Blob Storage
- S3-compatible storage
- Supabase Storage optional
- Local file system only for development

## 42.5 Notifications

- Firebase Cloud Messaging

## 42.6 Monitoring

- Application logs
- Error tracking
- Audit logs
- API metrics
- Crash analytics for mobile

---

# 43. Why Not Firebase/Supabase as Primary Backend

## 43.1 Firebase

Useful for:

- Push notifications
- Realtime simple data
- Simple MVPs
- Offline collections

Not ideal as the full primary backend because:

- Complex relational data
- Complex reports
- Scoring engine
- Trial engine
- Audit trail
- Permission logic
- Future AI and SaaS integration
- Advanced sync conflict management

## 43.2 Supabase

Useful for:

- PostgreSQL-based backend
- Auth
- Storage
- Realtime
- Rapid development

But for this application, a trusted backend is still needed because:

- Admin operations must not expose privileged keys in Flutter.
- Business rules are complex.
- Permission logic should be centralized.
- Scoring and reporting require service-layer logic.
- Future AI and integrations need backend orchestration.

## 43.3 Recommended Decision

Use:

```text
Flutter Mobile App
→ ASP.NET Core Web API
→ PostgreSQL or SQL Server
→ Object Storage
→ Firebase Cloud Messaging
→ Future AI/Video/Web/SaaS modules
```

---

# 44. Mermaid System Summary

```mermaid
flowchart TB
    subgraph Mobile[Flutter Mobile Application]
        A1[Admin Module]
        A2[Coach Module]
        A3[Pitch Builder]
        A4[Evaluation Forms]
        A5[Reports]
        A6[Offline Sync Queue]
        A7[QR Scanner]
    end

    subgraph API[ASP.NET Core Backend]
        B1[Auth Service]
        B2[Permission Service]
        B3[Player Service]
        B4[Session Service]
        B5[Evaluation Service]
        B6[Scoring Engine]
        B7[Trial Engine]
        B8[Report Service]
        B9[Sync Service]
        B10[Audit Service]
    end

    subgraph Data[Data Layer]
        C1[(Relational Database)]
        C2[Object Storage]
        C3[Cache Future]
    end

    subgraph Future[Future Modules]
        D1[AI Assistant]
        D2[Video Analysis]
        D3[Web Admin]
        D4[SaaS Controller]
        D5[Parent Portal]
    end

    Mobile --> API
    API --> Data
    API --> Future
```

---

# 45. Reference Sources Used for Research Direction

The product thinking in this specification was informed by publicly available football development and technical architecture references, including:

1. FIFA Talent Development: https://inside.fifa.com/talent-development  
2. FIFA Talent Development Publications: https://publications.fifa.com/en/talent-development/  
3. FIFA Talent Identification Guide: https://www.fifatrainingcentre.com/media/native/resources/talent-identification-guide.pdf  
4. The FA Four Corner Model: https://learn.englandfootball.com/articles/resources/2022/the-fa-4-corner-model  
5. The FA Boot Room Four Corner Model: https://www.thefa.com/bootroom/resources/coaching/the-fas-4-corner-model  
6. Scoping review on playing-position demands in soccer: https://link.springer.com/article/10.1007/s40279-024-02088-z  
7. Systematic review about ball possession performance indicators: https://pmc.ncbi.nlm.nih.gov/articles/PMC8929629/  
8. Flutter App Architecture Documentation: https://docs.flutter.dev/app-architecture  
9. ASP.NET Core JWT Bearer Authentication Documentation: https://learn.microsoft.com/en-us/aspnet/core/security/authentication/configure-jwt-bearer-authentication  
10. PostgreSQL Official Website: https://www.postgresql.org/  
11. Firebase Cloud Messaging for Flutter: https://firebase.google.com/docs/cloud-messaging/flutter/get-started  
12. OWASP Foundation Security Resources: https://owasp.org/  
13. 360Player official website: https://www.360player.com/  
14. Coachbetter official website: https://www.coachbetter.com/  

---

# 46. Final Product Definition

This application should be treated as a serious football academy intelligence platform, not a simple player rating app.

The strongest version of the product is built around:

1. **Player discovery through multiple position trials.**
2. **Position-specific evaluation instead of generic scoring.**
3. **Repeated-session evidence before judgment.**
4. **Interactive pitch-based coaching workflow.**
5. **Fixed-position development tracking.**
6. **Physical, mental, behavioral, and technical evaluation.**
7. **Professional reports for coaches, management, parents, and players.**
8. **Mobile-first administration and operation.**
9. **A strong ASP.NET Core backend that protects business logic.**
10. **Future readiness for AI, video, web, and SaaS-controller integration.**

The product’s main competitive advantage is that it helps the academy answer one of the most important football development questions:

> **Where should this player play, why, and how do we prove it fairly over time?**

---

# 47. V1.1 Completeness Audit and Expansion Notes

This section was added after a strict completeness audit. The original document already covers the core product, business, technical, and future roadmap vision. However, a production-grade master specification should also include detailed implementation appendices that reduce ambiguity for designers, Flutter developers, backend developers, QA testers, product owners, and future AI/video engineers.

## 47.1 What This V1.1 Expansion Adds

The expansion adds deeper coverage for:

- Granular permissions and role actions.
- Full mobile screen inventory.
- Navigation structure.
- Detailed screen-level behavior.
- Advanced KPI library.
- Metric definitions and scoring rules.
- Dynamic form governance.
- Detailed API request and response examples.
- Database constraints, indexes, and versioning rules.
- Offline conflict resolution.
- Report templates.
- Notification templates.
- QR security and operational states.
- AI module readiness.
- Video tagging structure.
- Analytics dashboard definitions.
- Localization and RTL support.
- Privacy, medical, and youth-player safety considerations.
- QA scenarios and acceptance tests.
- Risk register.
- Future SaaS-controller integration contract.

## 47.2 Core Assumption

The current client owns the application instance. The first release is not sold as SaaS. The architecture must still remain SaaS-ready so that a separate external controller platform may later manage app activation, feature flags, licensing, limits, branches, modules, or AI availability.

---

# 48. Granular Role and Permission Model

## 48.1 Permission Philosophy

Permissions must be action-based, not only role-name-based. A user should not get access simply because they are called “coach” or “admin.” The backend must check whether the user has the exact permission required for the action.

Example:

- A coach may be able to evaluate players but not delete players.
- A staff user may create player profiles but not fix positions.
- An analyst may view reports but not edit raw evaluations.
- An owner/admin may manage users, permissions, configuration, and reports.

## 48.2 Recommended Roles

| Role | Purpose |
|---|---|
| Owner / Super Admin | Full control over the owned academy app instance |
| Academy Admin | Daily administration, user creation, player creation, configuration |
| Head Coach | Full technical control over sessions, trials, fixation, and reports |
| Coach | Runs sessions, evaluates players, views assigned players and reports |
| Assistant Coach | Supports evaluation and notes with limited approval powers |
| Fitness Coach | Manages physical, gym, load, and readiness records |
| Goalkeeper Coach | Evaluates goalkeeper-specific sessions and players |
| Analyst | Reviews data, dashboards, player trends, and exports reports |
| Medical Staff | Manages injury, wellness, recovery, readiness, and restrictions |
| Data Entry Staff | Creates players and enters approved data only |
| Parent / Guardian Future | Views parent-safe reports only |
| Player Future | Views personal development summary only |

## 48.3 Granular Permission Matrix

| Permission Code | Description | Owner | Admin | Head Coach | Coach | Assistant | Fitness | Medical | Analyst | Data Entry |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| users.create | Create users | Yes | Yes | No | No | No | No | No | No | No |
| users.update | Update users | Yes | Yes | No | No | No | No | No | No | No |
| users.disable | Disable users | Yes | Yes | No | No | No | No | No | No | No |
| roles.manage | Manage roles and permissions | Yes | Optional | No | No | No | No | No | No | No |
| players.create | Create player profile | Yes | Yes | Yes | Optional | No | No | No | No | Yes |
| players.update | Update player profile | Yes | Yes | Yes | Optional | No | No | Medical-only fields | No | Limited |
| players.archive | Archive player profile | Yes | Yes | Yes | No | No | No | No | No | No |
| sessions.create | Create training/session | Yes | Yes | Yes | Yes | Optional | Optional | No | No | No |
| sessions.close | Close session | Yes | Yes | Yes | Yes | No | Optional | No | No | No |
| sessions.reopen | Reopen closed session | Yes | Yes | Yes | No | No | No | No | No | No |
| evaluations.create | Create evaluation | Yes | Yes | Yes | Yes | Yes | Yes | Medical scope | No | Optional |
| evaluations.update_own | Update own evaluation before close | Yes | Yes | Yes | Yes | Yes | Yes | Yes | No | Optional |
| evaluations.override | Override/approve evaluation | Yes | Yes | Yes | No | No | No | No | No | No |
| position_trials.start | Start player position trial | Yes | Yes | Yes | Yes | No | No | No | No | No |
| position_trials.review | Review trial result | Yes | Yes | Yes | Yes | Optional | No | No | Yes | No |
| position_trials.fix | Fix player in position | Yes | Yes | Yes | No | No | No | No | No | No |
| reports.view_all | View all reports | Yes | Yes | Yes | Optional | No | No | Medical-limited | Yes | No |
| reports.export | Export reports | Yes | Yes | Yes | Optional | No | No | No | Yes | No |
| qr.scan | Scan QR | Yes | Yes | Yes | Yes | Yes | Yes | Yes | Optional | Yes |
| settings.manage | Manage academy settings | Yes | Yes | No | No | No | No | No | No | No |
| forms.manage | Manage form templates and metric weights | Yes | Yes | Yes | No | No | No | No | Optional | No |
| audit.view | View audit trail | Yes | Yes | Optional | No | No | No | No | No | No |

## 48.4 Permission Enforcement Rules

- All permissions must be enforced in the backend.
- Flutter can hide buttons, but hidden UI is not security.
- Every sensitive API must validate the current user permission.
- Any role customization must be audited.
- Any position fixation must be audited.
- Any evaluation override must be audited.
- Any session reopening must be audited.

---

# 49. Mobile Screen Inventory

The first phase has no required web admin dashboard. The Flutter app itself must include admin, coach, staff, and operational screens according to user permissions.

## 49.1 Authentication Screens

| Screen | Purpose |
|---|---|
| Splash Screen | Loads config, checks auth token, checks app activation status |
| Login Screen | Email/phone/usercode + password login |
| Forgot Password | Password reset flow if enabled |
| Change Password | Required after temporary password or admin reset |
| Locked Account Screen | Shows locked/disabled app or disabled user message |

## 49.2 Admin Screens

| Screen | Purpose |
|---|---|
| Admin Home | Academy overview and quick actions |
| Users Management | Create/update/disable users |
| Roles & Permissions | Assign permissions and role presets |
| Coaches Management | Manage coaches and staff profiles |
| Player Management | Create/edit/archive players |
| Teams / Age Groups | Manage teams, groups, categories, branches |
| Position Configuration | Configure positions, roles, and weights |
| Form Templates | Manage dynamic evaluation forms |
| QR Management | Generate and print/share player QR codes |
| Settings | Academy details, logos, session rules, scoring rules |
| Audit Trail | Review sensitive actions |

## 49.3 Coach Screens

| Screen | Purpose |
|---|---|
| Coach Home | Today sessions, pending evaluations, quick pitch builder |
| Create Session | Create training, scrimmage, gym, or trial session |
| Pitch Builder | Drag and drop players into positions |
| Player Selection | Select squad, trial players, fixed players, substitutes |
| Evaluation Form | Fill position-specific or training-specific form |
| Session Summary | Review all evaluations before closing |
| Trial Review | Review repeated trials for a player and position |
| Fix Position | Confirm player position fixation |
| Development Plan | Create and track player development tasks |
| Coach Notes | Add structured or free-text notes |

## 49.4 Analyst Screens

| Screen | Purpose |
|---|---|
| Analytics Home | Trends, weak points, strongest players, risk areas |
| Player Comparison | Compare players by position, age group, or metrics |
| Position Fit Ranking | Rank best players by each position |
| Trend Analysis | Improvement/decline over time |
| Export Center | PDF/Excel exports if permitted |

## 49.5 Medical / Fitness Screens

| Screen | Purpose |
|---|---|
| Wellness Check | Sleep, soreness, fatigue, mood, pain |
| Injury Record | Injury notes, status, restrictions |
| Fitness Tests | Sprint, agility, endurance, power, balance |
| Gym Session | Strength, mobility, load, recovery |
| Readiness Dashboard | Player readiness before training or match |

## 49.6 Future Screens

| Screen | Future Purpose |
|---|---|
| Parent Portal | Parent-safe player reports |
| Player Portal | Player development summary |
| Video Library | Upload and review session videos |
| Clip Builder | Create clips from tagged events |
| AI Coach Assistant | Ask questions and get recommendations |
| SaaS Controller Status | View license/activation status if connected later |

## 49.7 Mobile Navigation Map

```mermaid
flowchart TD
    Splash --> AuthCheck{Authenticated?}
    AuthCheck -- No --> Login
    AuthCheck -- Yes --> RoleRouter{User Role / Permissions}

    RoleRouter --> AdminHome
    RoleRouter --> CoachHome
    RoleRouter --> FitnessHome
    RoleRouter --> MedicalHome
    RoleRouter --> AnalystHome

    AdminHome --> UserManagement
    AdminHome --> PlayerManagement
    AdminHome --> TeamsManagement
    AdminHome --> FormTemplates
    AdminHome --> Settings
    AdminHome --> AuditTrail

    CoachHome --> CreateSession
    CoachHome --> PitchBuilder
    CoachHome --> PlayerProfile
    CoachHome --> Reports

    CreateSession --> SessionType{Session Type}
    SessionType --> PositionTrial
    SessionType --> ScrimmageMatch
    SessionType --> GeneralTraining
    SessionType --> PhysicalGym
    SessionType --> Wellness

    PitchBuilder --> EvaluationForm
    EvaluationForm --> SessionSummary
    SessionSummary --> CloseSession

    PlayerProfile --> TrialHistory
    PlayerProfile --> FixedPositionDevelopment
    PlayerProfile --> Reports
```

---

# 50. Detailed Screen Behavior

## 50.1 Pitch Builder Behavior

The pitch builder is one of the most important screens in the application.

Required behavior:

- Coach selects session type.
- Coach selects formation or free-layout mode.
- Coach drags players onto pitch positions.
- Coach can mark each placed player as:
  - Fixed in current position.
  - Trial in current position.
  - Temporary replacement.
  - Substitute.
- Coach can tap any player to open the correct evaluation form.
- If the player changes position during the session, the system creates a new player segment.
- If the player is substituted, the system stores start minute, end minute, replacement, and position.
- The pitch view must show evaluation status:
  - Not started.
  - Draft.
  - Completed.
  - Needs review.
  - Synced.
  - Pending sync.

## 50.2 Pitch Player Visual States

| State | Meaning |
|---|---|
| Grey | Player placed but not evaluated |
| Blue | Evaluation draft saved |
| Green | Evaluation completed |
| Orange | Evaluation incomplete or needs review |
| Red | Player injured or restricted |
| Purple | Trial player |
| Gold | Fixed-position player |
| Cloud icon | Pending offline sync |
| Lock icon | Session closed |

The actual colors can be changed during UI design. The state meaning must remain stable.

## 50.3 Player Profile Behavior

Player profile must include:

- Identity information.
- Photo.
- QR code.
- Date of birth.
- Age group.
- Preferred foot.
- Height and weight.
- Current fixed position if any.
- Best suggested position.
- Trial history.
- Attendance rate.
- Wellness trend.
- Injuries or restrictions.
- Technical/tactical summaries.
- Physical summaries.
- Mental/behavioral summaries.
- Development plan.
- Reports.
- Audit-visible major actions.

## 50.4 Session Closing Behavior

Before closing a session, the system must show:

- Number of players expected.
- Number evaluated.
- Number missing evaluations.
- Incomplete forms.
- Injured players.
- Substitutions not finalized.
- Offline sync warnings.
- Coach confirmation.

A closed session should become read-only unless reopened by a user with permission.

---

# 51. Advanced KPI Library by Position

This section expands the basic KPI matrix into a deeper implementation-ready metric library. The final metric list can be customized by the academy.

## 51.1 Universal Player Metrics

| Metric | Category | Applies To |
|---|---|---|
| First touch quality | Technical | All outfield players |
| Passing accuracy | Technical | All outfield players |
| Weak foot usage | Technical | All outfield players |
| Ball retention | Technical | All outfield players |
| Decision speed | Tactical/Mental | All players |
| Scanning before receiving | Tactical | All outfield players |
| Communication | Social/Tactical | All players |
| Coachability | Behavioral | All players |
| Discipline | Behavioral | All players |
| Work rate | Physical/Mental | All players |
| Reaction after losing ball | Tactical/Mental | All outfield players |
| Awareness under pressure | Tactical/Mental | All players |

## 51.2 Goalkeeper Metrics

| Metric | Category | Notes |
|---|---|---|
| Shot stopping | Technical | Saves from open play |
| Diving technique | Technical/Physical | Direction, timing, body shape |
| Handling | Technical | Catching and holding shots |
| Parrying direction | Technical | Safe deflection away from danger |
| 1v1 saving | Technical/Tactical | Timing, spread, angle control |
| Cross claiming | Technical/Tactical | High balls, corners, wide crosses |
| Punching quality | Technical | When catching is not suitable |
| Sweeper actions | Tactical | Coming out behind defense |
| Distribution short | Technical | Short passing build-up |
| Distribution long | Technical | Long passes, throws, kicks |
| Communication | Tactical/Social | Organizing defense |
| Set-piece organization | Tactical | Defensive alignment |
| Composure | Psychological | Calm under pressure |

## 51.3 Center Back Metrics

| Metric | Category | Notes |
|---|---|---|
| Defensive positioning | Tactical | Body position and line control |
| Tackling success | Technical | Ground duels |
| Interceptions | Tactical | Reading passing lanes |
| Aerial duels | Physical/Technical | Defensive and offensive headers |
| Clearances | Technical | Quality and direction |
| Covering teammate | Tactical | Covering fullback/other CB |
| Defensive communication | Social/Tactical | Organizing line |
| Build-up passing | Technical/Tactical | Safe progression from back |
| Long pass accuracy | Technical | Diagonal passes/switch play |
| Press resistance | Technical/Mental | Calm when pressed |
| Recovery pace | Physical | Defending space behind |
| Error severity | Risk | Mistakes leading to chances |

## 51.4 Fullback / Wingback Metrics

| Metric | Category | Notes |
|---|---|---|
| 1v1 defending | Technical/Tactical | Against winger |
| Recovery runs | Physical/Tactical | Returning after attack |
| Overlapping runs | Tactical/Physical | Outside support |
| Underlapping runs | Tactical | Inside support |
| Crossing accuracy | Technical | From wide areas |
| Defensive positioning | Tactical | Back line and far-post awareness |
| Pressing timing | Tactical | Wide press triggers |
| Combination play | Technical/Tactical | With winger and midfielder |
| Stamina | Physical | Repeated high-intensity runs |
| Transition reaction | Tactical/Mental | Attack-defense switch |

## 51.5 Defensive Midfielder Metrics

| Metric | Category | Notes |
|---|---|---|
| Defensive screening | Tactical | Protecting center backs |
| Interceptions | Tactical | Reading central spaces |
| Ball recovery | Technical/Tactical | Winning possession |
| Press resistance | Technical/Mental | Receiving under pressure |
| Scanning | Tactical | Before receiving |
| Passing angles | Tactical | Supporting build-up |
| Progressive passing | Technical | Breaking lines |
| Positional discipline | Tactical/Mental | Not leaving dangerous zones |
| Tactical fouling judgment | Tactical | Controlled disruption without risk |
| Communication | Tactical/Social | Organizing midfield line |

## 51.6 Central Midfielder Metrics

| Metric | Category | Notes |
|---|---|---|
| Passing range | Technical | Short, medium, long |
| Ball circulation | Tactical | Tempo control |
| Box-to-box movement | Physical/Tactical | Supporting both phases |
| Scanning | Tactical | Awareness before receiving |
| Decision speed | Mental/Tactical | Choosing correct option |
| Combination play | Technical | One-twos and triangles |
| Defensive contribution | Tactical | Pressing and covering |
| Late box arrival | Tactical | Attacking timing |
| Press resistance | Technical/Mental | Keeping ball under pressure |
| Game control | Tactical/Mental | Managing rhythm |

## 51.7 Attacking Midfielder Metrics

| Metric | Category | Notes |
|---|---|---|
| Creativity | Tactical/Mental | Creating unexpected solutions |
| Key passes | Technical/Tactical | Passes creating shots/chances |
| Through balls | Technical | Between/behind defenders |
| Between-lines movement | Tactical | Finding pockets |
| First touch forward | Technical | Receiving to attack |
| Final-third decision | Tactical/Mental | Shoot/pass/dribble timing |
| Pressing after loss | Tactical/Mental | Counter-press reaction |
| Shooting from distance | Technical | Quality and selection |
| Combination with striker | Tactical | Linking attack |
| Composure | Psychological | Under tight pressure |

## 51.8 Winger Metrics

| Metric | Category | Notes |
|---|---|---|
| 1v1 attacking | Technical | Beating opponent |
| Successful dribbles | Technical | Dribble outcome |
| Acceleration | Physical | Explosive start |
| Runs behind defense | Tactical/Physical | Timing and direction |
| Crossing accuracy | Technical | Quality into box |
| Cut-inside threat | Tactical/Technical | Inside forward behavior |
| Weak foot action | Technical | Passing/shooting/crossing |
| Final-third decision | Tactical/Mental | Not wasting attacks |
| Defensive recovery | Tactical/Physical | Tracking fullback |
| Pressing contribution | Tactical | Wide pressing |

## 51.9 Striker Metrics

| Metric | Category | Notes |
|---|---|---|
| Finishing | Technical | Chance conversion quality |
| Shot accuracy | Technical | On-target quality |
| Movement in box | Tactical | Creating space |
| Runs behind defense | Tactical/Physical | Timing and body angle |
| Hold-up play | Technical/Physical | Receiving with back to goal |
| Aerial threat | Physical/Technical | Headers and duels |
| Pressing first line | Tactical/Physical | Starting the press |
| Composure | Psychological | Calm in chances |
| Link-up play | Technical/Tactical | Connecting with midfield |
| Chance selection | Tactical/Mental | Choosing high-quality shots |

## 51.10 Role-Style Extensions

| Role Style | Additional Metrics |
|---|---|
| Sweeper Keeper | High line control, clearance outside box, long distribution |
| Ball-Playing CB | Progressive passing, diagonal switches, press resistance |
| Stopper CB | Aggressive duels, tackle timing, aerial dominance |
| Inverted Fullback | Central receiving, midfield positioning, inside passing lanes |
| Overlapping Fullback | Crossing volume, repeated runs, wide timing |
| Deep-Lying Playmaker | Long passing, tempo control, scanning, pressure resistance |
| Box-to-Box Midfielder | Endurance, defensive recovery, late attacking runs |
| Advanced Playmaker | Creativity, final pass, between-lines positioning |
| Inside Forward | Cut-inside shooting, diagonal runs, weak-foot decisions |
| Traditional Winger | Wide crossing, touchline dribble, outside support |
| Pressing Forward | Press intensity, pressing triggers, defensive work rate |
| Target Man | Aerial duels, hold-up strength, lay-offs |
| False 9 | Dropping movement, link-up play, creation from central zones |

---

# 52. Metric Definition and Data Dictionary

Every metric should have metadata so the system can score it consistently.

## 52.1 Metric Metadata

| Field | Description |
|---|---|
| metricId | Unique metric identifier |
| code | Stable code used by backend |
| name | Human-readable name |
| category | Technical, Tactical, Physical, Mental, Behavioral, Wellness |
| positionScope | Positions or modes where metric applies |
| valueType | Rating, count, percentage, duration, boolean, note |
| minValue | Minimum allowed value |
| maxValue | Maximum allowed value |
| higherIsBetter | Whether higher score is positive |
| weight | Contribution to score |
| required | Whether evaluator must fill it |
| ageGroupApplicable | Age groups where metric applies |
| description | Explanation for coach |
| examples | Practical examples of good/poor performance |
| version | Metric version |
| active | Whether metric is currently active |

## 52.2 Metric Value Types

| Type | Example |
|---|---|
| Rating 1-5 | Decision-making = 4 |
| Rating 1-10 | Technical quality = 8 |
| Count | Shots = 5 |
| Success/Attempt | Passes 18/22 |
| Percentage | Passing accuracy = 82% |
| Duration | Minutes played = 60 |
| Boolean | Injured = true/false |
| Tag | Excellent, Normal, Concern |
| Free note | Coach observation |

## 52.3 Normalization Rules

To combine different metric types, the backend should normalize metrics to a 0-100 scale.

Examples:

```text
Rating 1-5:
normalized = ((value - 1) / 4) * 100

Success/Attempt:
normalized = (success / attempts) * 100

Higher-is-worse metric:
normalized = 100 - rawNormalized
```

## 52.4 Missing Data Rules

If a metric is missing:

- Required metric: evaluation cannot be completed.
- Optional metric: excluded from weighted score.
- Medical restriction: metric may be marked not applicable.
- Zero attempts: percentage metric should be treated as not applicable, not 0%, unless the metric explicitly requires attempt volume.

---

# 53. Scoring Engine V2 Detailed Rules

## 53.1 Main Score Families

| Score | Purpose |
|---|---|
| Session Score | Player performance in one session/segment |
| Position Fit Score | Suitability for a specific position |
| Trial Confidence Score | Whether enough evidence exists |
| Consistency Score | Stability across repeated sessions |
| Improvement Score | Development trend over time |
| Physical Readiness Score | Current readiness to train/play |
| Risk Score | Injury/fatigue/behavioral/performance risk |
| Coach Override Score | Human coach adjustment with reason |

## 53.2 Weighted Score Formula

```text
Weighted Score = Sum(NormalizedMetricScore × MetricWeight) / Sum(ApplicableMetricWeights)
```

## 53.3 Position Fit Formula

```text
Position Fit Score =
(Position-Specific KPI Score × 0.45)
+ (General Technical Score × 0.20)
+ (Physical Suitability Score × 0.15)
+ (Mental / Tactical Decision Score × 0.10)
+ (Consistency Score × 0.10)
```

The weights are default values only. They must be configurable per academy, position, age group, and playing philosophy.

## 53.4 Trial Confidence Formula

```text
Trial Confidence =
(Session Count Completion × 0.40)
+ (Minutes Completion × 0.30)
+ (Consistency Reliability × 0.20)
+ (Evaluator Coverage × 0.10)
```

## 53.5 Example Trial Confidence Logic

| Condition | Result |
|---|---|
| Less than minimum sessions | Low confidence |
| Enough sessions but low minutes | Medium-low confidence |
| Enough sessions and stable performance | High confidence |
| Conflicting evaluations by coaches | Needs review |
| Strong score but low confidence | Continue trial |

## 53.6 Improvement Trend

Possible trend states:

- Strongly improving.
- Improving.
- Stable.
- Slightly declining.
- Declining.
- Not enough data.

Suggested calculation:

```text
Recent Average = average(last N sessions)
Previous Average = average(previous N sessions)
Trend Difference = Recent Average - Previous Average
```

Example thresholds:

| Difference | Trend |
|---:|---|
| +10 or more | Strongly improving |
| +3 to +9.99 | Improving |
| -2.99 to +2.99 | Stable |
| -3 to -9.99 | Slightly declining |
| -10 or less | Declining |

## 53.7 Coach Override Rules

Coach override should be allowed only with reason.

Required fields:

- Original system score.
- New coach score or recommendation.
- Reason.
- User who overrode.
- Date/time.
- Impacted player/position/session.
- Audit log.

Coach override must not erase the original calculated score.

---

# 54. Dynamic Form Governance

## 54.1 Why Forms Must Be Versioned

Evaluation forms will change over time. If a metric is added or weight is changed, historical evaluations must remain valid.

Therefore:

- Every form template must have a version.
- Every evaluation stores the formTemplateId and version used at the time.
- Old evaluations must not be recalculated silently unless a controlled recalculation job is executed.
- Score recalculation must be logged.

## 54.2 Form Template Lifecycle

```mermaid
stateDiagram-v2
    [*] --> Draft
    Draft --> Active: Publish
    Active --> Deprecated: Replace with new version
    Deprecated --> Archived: No longer used
    Active --> Locked: Used by closed sessions
    Locked --> Deprecated
```

## 54.3 Form Editing Rules

| Form State | Can Edit? | Notes |
|---|---|---|
| Draft | Yes | Safe to edit |
| Active, unused | Limited | Prefer creating new version |
| Active, used | No direct edit | Create new version |
| Deprecated | No | Read-only |
| Archived | No | Historical only |

---

# 55. Detailed Session Scenarios

## 55.1 Scenario: Entire Team in Trial Mode

The coach may run a session where all players are being tested in positions.

Flow:

1. Create scrimmage/session.
2. Add squad.
3. Drag players to pitch positions.
4. Mark all as trial.
5. Evaluate each player using position-specific form.
6. Close session.
7. Trial engine updates each player-position history.

## 55.2 Scenario: Mixed Trial and Fixed Players

A realistic academy scenario may contain:

- 6 players fixed in known positions.
- 5 players being tested.
- Substitutes with mixed status.

Rules:

- Fixed players update development history.
- Trial players update trial history.
- Substitutes update segment-based evaluation.
- Team report includes both groups but clearly marks status.

## 55.3 Scenario: Player Changes Position During Session

Example:

- Player starts as RW from minute 0 to 35.
- Player moves to CAM from minute 36 to 60.

The system creates two segments:

| Segment | Position | Start | End | Evaluation |
|---|---|---:|---:|---|
| 1 | RW | 0 | 35 | RW form |
| 2 | CAM | 36 | 60 | CAM form |

Scores must not be mixed into one raw position score.

## 55.4 Scenario: Bad Day Context

If a player performs poorly, the coach can add context:

- Fatigue.
- Injury.
- Low sleep.
- Emotional issue.
- Played out of comfort zone.
- Strong opponent.
- Weather condition.
- Returned from injury.

The system should not ignore the result but should display context in reports.

## 55.5 Scenario: Incomplete Evaluation

If the coach starts an evaluation but does not finish:

- Save as draft.
- Do not include in official score until completed.
- Show pending indicator.
- Allow completion before session close.
- If session closes with incomplete forms, show warning.

---

# 56. API Contract Examples

## 56.1 Create Player Request

```json
{
  "firstName": "Omar",
  "lastName": "Hassan",
  "dateOfBirth": "2012-05-21",
  "preferredFoot": "right",
  "heightCm": 152,
  "weightKg": 43,
  "ageGroupId": "u14",
  "guardianName": "Hassan Ali",
  "guardianPhone": "+201000000000",
  "notes": "New academy player"
}
```

## 56.2 Create Session Request

```json
{
  "sessionType": "scrimmage_match",
  "title": "U14 Internal 11v11 Scrimmage",
  "date": "2026-05-12",
  "startTime": "18:00",
  "endTime": "20:00",
  "ageGroupId": "u14",
  "fieldLocation": "Main Pitch",
  "notes": "Mixed trial and fixed-position evaluation"
}
```

## 56.3 Add Player Segment Request

```json
{
  "sessionId": "session_123",
  "playerId": "player_456",
  "teamSide": "A",
  "positionCode": "RW",
  "roleStyleCode": "traditional_winger",
  "status": "trial",
  "startMinute": 0,
  "endMinute": 45
}
```

## 56.4 Submit Evaluation Request

```json
{
  "sessionId": "session_123",
  "playerId": "player_456",
  "playerSegmentId": "segment_789",
  "formTemplateId": "rw_form_v1",
  "formTemplateVersion": 1,
  "metrics": [
    {
      "metricCode": "successful_dribbles",
      "valueType": "success_attempt",
      "success": 5,
      "attempts": 8
    },
    {
      "metricCode": "crossing_quality",
      "valueType": "rating_1_5",
      "value": 4
    },
    {
      "metricCode": "final_third_decision",
      "valueType": "rating_1_5",
      "value": 3
    }
  ],
  "coachNotes": "Strong 1v1, needs quicker final decision.",
  "contextTags": ["high_pressure", "trial_position"]
}
```

## 56.5 Position Trial Review Response

```json
{
  "playerId": "player_456",
  "positionCode": "RW",
  "trialSessions": 5,
  "totalMinutes": 285,
  "averageScore": 78.4,
  "consistencyScore": 82.1,
  "trend": "improving",
  "trialConfidence": 86.0,
  "recommendation": "continue_or_fix",
  "strengths": [
    "1v1 attacking",
    "acceleration",
    "wide movement"
  ],
  "weaknesses": [
    "crossing accuracy",
    "final-third decision timing"
  ]
}
```

---

# 57. Database Constraints, Indexes, and Versioning

## 57.1 Important Constraints

- User email/username must be unique per academy.
- Player code must be unique per academy.
- QR token must be unique and revocable.
- A closed session cannot be modified unless reopened.
- A player segment must have valid start/end minutes.
- A fixed position should have only one active record per player unless multi-position fixation is enabled.
- Form templates used by closed evaluations must not be edited directly.
- Evaluation metric values must match the metric type definition.

## 57.2 Recommended Indexes

| Table | Index |
|---|---|
| Players | academyId, status, ageGroupId |
| Players | academyId, playerCode |
| Sessions | academyId, sessionDate, sessionType |
| PlayerSegments | sessionId, playerId |
| Evaluations | playerId, sessionId, positionId |
| Evaluations | playerId, createdAt |
| PositionTrials | playerId, positionId, status |
| Attendance | playerId, sessionId |
| AuditLog | academyId, createdAt, entityType |
| WellnessRecord | playerId, recordDate |

## 57.3 Soft Delete Rules

Prefer archive/disable over hard delete for:

- Players.
- Users.
- Sessions.
- Evaluations.
- Form templates.

Hard delete should only be available to system-level maintenance or data protection workflows.

---

# 58. Offline Conflict Resolution

## 58.1 Conflict Types

| Conflict | Example | Resolution |
|---|---|---|
| Duplicate submission | Same evaluation submitted twice | Idempotency key |
| Closed session conflict | Offline user edits after session was closed | Mark as conflict, require review |
| Metric template changed | User used old form offline | Accept with old version if valid |
| Player archived | Offline evaluation for archived player | Require admin review |
| Two coaches edit same evaluation | Different values | Keep both drafts or require head coach approval |

## 58.2 Sync Payload Requirements

Every offline-created item should include:

- Client-generated UUID.
- Idempotency key.
- Local created timestamp.
- User ID.
- Device ID.
- App version.
- Entity type.
- Entity version.
- Payload hash.

## 58.3 Sync State Machine

```mermaid
stateDiagram-v2
    [*] --> LocalDraft
    LocalDraft --> PendingSync: User submits offline
    PendingSync --> Syncing: Internet available
    Syncing --> Synced: Accepted by server
    Syncing --> Conflict: Server rejects due to conflict
    Conflict --> NeedsReview
    NeedsReview --> Synced: Admin/coach resolves
    NeedsReview --> Rejected: Discarded with reason
```

---

# 59. Report Templates in Detail

## 59.1 Player Technical Report

Must include:

- Player identity.
- Age group.
- Current status.
- Fixed position or trial positions.
- Technical score.
- Tactical score.
- Physical score.
- Mental/behavioral score.
- Best recent sessions.
- Weakest recent sessions.
- Strengths.
- Weaknesses.
- Recommended training focus.
- Coach notes.

## 59.2 Position Trial Report

Must include:

- Player tested positions.
- Number of sessions per position.
- Minutes per position.
- Average score per position.
- Consistency per position.
- Confidence per position.
- Best fit.
- Alternative fit.
- Positions not recommended.
- Reasons behind recommendation.
- Required additional trial sessions if confidence is low.

## 59.3 Fixed Position Development Report

Must include:

- Fixed position date.
- Baseline at fixation.
- Current score.
- Improvement trend.
- Development plan tasks.
- Completed tasks.
- Remaining weaknesses.
- Next 2-4 week focus.

## 59.4 Parent-Friendly Report

Must be simple and non-technical:

- Attendance.
- Commitment.
- General progress.
- Strengths.
- Areas to improve.
- Coach message.
- Next training focus.

It should avoid sensitive internal comparisons unless the academy explicitly enables them.

## 59.5 Management Report

Must include:

- Total players.
- Active players.
- Attendance rate.
- Top improving players.
- Players needing attention.
- Position gaps.
- Age group performance.
- Coach activity.
- Session completion rate.
- Evaluation completion rate.

---

# 60. Notification Templates

## 60.1 Coach Notifications

| Trigger | Message Example |
|---|---|
| Pending evaluation | You have 6 incomplete evaluations from today’s session. |
| Trial ready for review | Omar has completed the minimum RW trial sessions. |
| Player risk | Ahmed reported high fatigue before training. |
| Session reminder | U14 scrimmage starts at 6:00 PM. |
| Sync conflict | One offline evaluation needs review. |

## 60.2 Admin Notifications

| Trigger | Message Example |
|---|---|
| New user created | New coach account has been created. |
| Role changed | Permissions updated for Assistant Coach role. |
| Session reopened | A closed session was reopened by Head Coach. |
| Export generated | Monthly report PDF is ready. |
| License future | App license will expire in 14 days. |

## 60.3 Future Parent Notifications

| Trigger | Message Example |
|---|---|
| Report available | Your child’s monthly development report is available. |
| Attendance | Your child checked in successfully. |
| Injury note | A medical note was added by academy staff. |

---

# 61. QR Code Operational Design

## 61.1 QR Data Rules

The QR code should not store sensitive raw player data. It should store a secure token or encoded reference.

Bad:

```text
playerId=123&name=Omar&phone=...
```

Better:

```text
qrToken=secure_random_token
```

The backend resolves the token based on permissions.

## 61.2 QR Token States

| State | Meaning |
|---|---|
| Active | Can be scanned |
| Revoked | No longer valid |
| Expired | Time-limited token expired |
| Reissued | Old token replaced |
| Suspended | Temporarily disabled |

## 61.3 QR Use Cases

- Player attendance.
- Quick player lookup.
- Quick evaluation start.
- Parent report access future.
- Medical restriction quick view for authorized users.
- Event check-in.
- Camp/tournament registration future.

---

# 62. AI Future Module Detailed Design

## 62.1 AI Should Not Replace the Coach

The AI assistant must provide recommendations, summaries, and pattern detection. Final football decisions remain with authorized coaches.

## 62.2 AI Use Cases

| Use Case | Example Question |
|---|---|
| Position recommendation | Which position best fits Omar based on the last 6 sessions? |
| Training plan | What should we train for Ahmed as a RW? |
| Weakness summary | Why is Youssef struggling as a CDM? |
| Squad suggestion | Suggest the best 11 for U14 based on current data. |
| Risk detection | Which players may be overloaded this week? |
| Parent report drafting | Draft a parent-friendly progress summary. |
| Coach briefing | Summarize today’s session performance. |

## 62.3 AI Data Access Rules

AI must only access data the current user is authorized to view.

Rules:

- A coach can ask only about assigned teams/players unless permission allows more.
- Parent future portal can access only parent-safe summaries.
- Medical data must be restricted.
- AI output must cite internal data points where possible.
- AI must not invent missing data.
- AI must state when data is insufficient.

## 62.4 AI Recommendation Example

```text
Recommendation: Continue testing Omar as RW for 2 more sessions before fixation.

Reasoning:
- RW average score: 78.4
- Consistency: 82.1
- Trend: Improving
- Trial confidence: 86.0
- Main strengths: acceleration, 1v1 attacking, wide movement
- Main weaknesses: crossing quality and final-third decisions

Suggested training focus:
1. Crossing under pressure.
2. Decision-making in final third.
3. Defensive recovery after possession loss.
```

---

# 63. Video Tagging Future Design

## 63.1 Manual First, AI Later

The first video version should not require computer vision. It should allow coaches or analysts to manually tag moments.

## 63.2 Event Tags

| Tag | Meaning |
|---|---|
| shot | Player attempted a shot |
| goal | Player scored |
| assist | Player assisted a goal |
| key_pass | Pass created a chance |
| dribble_success | Successful 1v1 action |
| dribble_failed | Failed 1v1 action |
| tackle | Defensive tackle |
| interception | Cut passing lane |
| clearance | Cleared danger |
| mistake | Error or poor decision |
| pressing_action | Pressing attempt |
| recovery_run | Defensive recovery |
| good_movement | Smart off-ball movement |
| bad_positioning | Poor positional behavior |

## 63.3 Video Clip Metadata

| Field | Meaning |
|---|---|
| videoId | Uploaded session video |
| sessionId | Related session |
| playerId | Related player |
| timestampStart | Clip start |
| timestampEnd | Clip end |
| tagType | Event tag |
| positionCode | Position at event time |
| note | Analyst/coach note |
| visibility | Internal / coach / parent-safe future |

---

# 64. Analytics and Dashboard Definitions

## 64.1 Player Analytics

Charts:

- Overall performance trend.
- Position fit comparison.
- Technical/tactical/physical/mental radar chart.
- Consistency over time.
- Attendance vs performance.
- Wellness vs performance.
- Strength/weakness progression.

## 64.2 Team Analytics

Charts:

- Best 11 suggestion.
- Position depth chart.
- Age group performance distribution.
- Weakest team dimension.
- Most improved players.
- Players requiring attention.
- Evaluation completion rate.
- Training attendance rate.

## 64.3 Coach Analytics

Charts:

- Sessions created.
- Evaluations completed.
- Pending forms.
- Players reviewed.
- Trial decisions made.
- Development plans created.

---

# 65. Localization, RTL, and Language Strategy

## 65.1 Required Language Support

The application should be built with localization in mind from the first release.

Recommended languages:

- English.
- Arabic.

## 65.2 RTL Support

Arabic UI must support:

- Right-to-left layout.
- Arabic typography.
- Arabic labels and report templates.
- Arabic date formatting if required.
- Mirrored navigation where appropriate.

## 65.3 Translation Keys

All labels should be stored as keys, not hardcoded strings.

Examples:

```json
{
  "player.profile.title": "Player Profile",
  "session.create.title": "Create Session",
  "evaluation.position_trial": "Position Trial",
  "report.export_pdf": "Export PDF"
}
```

---

# 66. Privacy, Youth Player Safety, and Medical Data

## 66.1 Sensitive Data Categories

The system may contain sensitive data:

- Minor/player identity.
- Guardian contact information.
- Medical/injury data.
- Performance evaluations.
- Coach comments.
- Photos/videos.

## 66.2 Required Protections

- Role-based access.
- Audit trail.
- Secure authentication.
- Encrypted transport via HTTPS.
- Limited medical data visibility.
- Avoid exposing sensitive data in QR codes.
- Secure media URLs.
- Optional parental consent tracking.
- Export controls.

## 66.3 Coach Notes Warning

Coach notes should be professional and appropriate. If parent/player reports are generated, internal notes should not automatically appear unless marked as parent-safe.

---

# 67. QA Test Scenarios

## 67.1 Position Trial Tests

| Test | Expected Result |
|---|---|
| Player evaluated once in RW | Trial confidence remains low |
| Player completes minimum RW sessions | Trial review becomes available |
| Player has high score but low minutes | Recommendation says more data needed |
| Player changes position mid-session | Separate segments are created |
| Player fixed after approval | Fixed position record becomes active |

## 67.2 Permission Tests

| Test | Expected Result |
|---|---|
| Assistant tries to delete player | Access denied |
| Coach tries to manage roles | Access denied |
| Admin creates coach | Success |
| Medical user edits technical score | Access denied |
| Head coach overrides score | Success with audit reason |

## 67.3 Offline Tests

| Test | Expected Result |
|---|---|
| Evaluation created offline | Saved locally as pending sync |
| Same evaluation submitted twice | Server accepts once by idempotency key |
| Session closed before offline sync | Conflict created |
| Form version changed while offline | Old form version accepted if valid |

## 67.4 Report Tests

| Test | Expected Result |
|---|---|
| Parent report generated | Sensitive internal notes excluded |
| Player has insufficient data | Report shows insufficient evidence |
| Position trial report exported | Includes sessions, scores, confidence, trend |
| Management report exported | Includes team-level analytics |

---

# 68. Risk Register

| Risk | Impact | Mitigation |
|---|---|---|
| Coaches find forms too long | Low adoption | Quick evaluation mode + templates |
| Data entered inconsistently | Bad reports | Metric definitions + required fields + training |
| Internet weak at pitch | Data loss | Offline local DB + sync queue |
| Score feels unfair | User distrust | Explainable scoring + coach override |
| Too much complexity in MVP | Delay | Strict MVP and phased roadmap |
| Sensitive child data exposed | Severe | RBAC, audit, secure QR, secure media |
| AI gives wrong recommendation | Bad decision | AI as assistant only + confidence + human approval |
| Video storage becomes expensive | Cost issue | Optional module, compression, object storage policy |
| Future SaaS integration not planned | Rework | SaaS-ready fields and feature flags now |

---

# 69. Future SaaS-Controller Integration Contract

The current app is client-owned and not sold as SaaS. However, a future external controller system may manage this app instance.

## 69.1 Controlled Items

The external controller may manage:

- App activation.
- License expiry.
- Feature flags.
- AI availability.
- Video module availability.
- Player limit.
- Branch limit.
- Report export limit.
- Remote configuration.
- App version policy.

## 69.2 Local App Behavior if Controller Is Unreachable

The app should support grace periods.

| Condition | Behavior |
|---|---|
| Controller reachable and active | App works normally |
| Controller unreachable temporarily | App works during grace period |
| License expired | Restrict sensitive creation actions |
| Feature disabled remotely | Hide/disable feature |
| Suspended | Show locked screen to admin |

## 69.3 Feature Flag Example

```json
{
  "academyInstanceId": "academy_001",
  "licenseStatus": "active",
  "features": {
    "aiAssistant": false,
    "videoAnalysis": false,
    "parentPortal": false,
    "advancedReports": true,
    "offlineMode": true
  },
  "limits": {
    "maxPlayers": 500,
    "maxBranches": 1,
    "maxCoaches": 20
  }
}
```

---

# 70. Backlog Epics

## 70.1 MVP Epics

| Epic | Description |
|---|---|
| Authentication & Permissions | Login, roles, permission checks |
| Player Management | Create/edit/archive player profiles |
| Staff Management | Create coaches and staff users |
| Position Model | Positions, roles, trial/fixed status |
| Pitch Builder | Drag/drop players into formation |
| Evaluation Forms | Dynamic position and training forms |
| Trial Engine | Repeated trial tracking and scoring |
| Fixed Development | Fix player position and track progress |
| Reports | Player, trial, team, management reports |
| Offline Sync | Local drafts and sync queue |
| QR | Player QR and scan flows |

## 70.2 Future Epics

| Epic | Description |
|---|---|
| AI Coach Assistant | Recommendations and summaries |
| Video Tagging | Manual tags and clips |
| Parent Portal | Parent-friendly reports |
| Player Portal | Player development view |
| Web Admin | Optional web management dashboard |
| SaaS Controller | External activation and feature flags |
| Wearable Integration | Future sensor data integration |

---

# 71. Final V1.1 Product Statement

This product should be treated as a mobile-first football academy intelligence platform, not a simple evaluation app. The main business value is helping the academy make fair, data-supported decisions about player positioning and long-term development.

The MVP must focus on:

- Mobile administration.
- Player and staff management.
- Interactive pitch.
- Position trial evaluation.
- Repeated-session evidence.
- Fixed-position development.
- Training and physical evaluation.
- Reports.
- Offline-safe data entry.
- QR support.
- Strong backend architecture.

Future phases must remain open for:

- AI.
- Video.
- Web.
- Parent/player portals.
- SaaS-controller integration.
- Advanced analytics.

The final implementation must protect the coach from data overload while still giving the academy structured, professional, and explainable intelligence about every player.

```

# 33. Decision-to-Implementation Traceability Matrix

| Trace ID | Decision | Implementation Consequence | Validation Gate |
| --- | --- | --- | --- |
| T-001 | Football Academy Management + Coach Intelligence | MVP includes academy setup, players, coaches, squads, sessions, Flutter coach app, position trial and internal reports. | Pilot academy must complete weekly operations and coach evaluations without parent portal. |
| T-002 | Academy-side only in MVP | No parent/player auth routes, no parent/player app screens, no public invitation flows. | QA confirms guardian records do not create user accounts. |
| T-003 | Flutter coach app | Mobile architecture includes offline local DB, sync queue, secure storage, pitch UI and coach workflow. | Coach can run a full session with network off. |
| T-004 | Sports Core general, Football first | Sport, season, age group, squad, player, session, metric and evaluation are generic; Football Pack adds positions/forms. | Adding a placeholder Basketball sport does not require rewriting core tables. |
| T-005 | Manual activation before gateway automation | Finance manual payment record, receipt reference, activation/deactivation audit and feature gates. | Owner can activate academy subscription without payment gateway. |
| T-006 | Position trial from first release | PositionTrial, PositionFitScore, TrialEvidence, HeadCoachReview and FixedPositionBaseline exist. | Position cannot be fixed without min evidence unless override reason exists. |
| T-007 | Research-informed not FIFA-certified | Source classification on metric definitions and report copy guardrails. | No UI or marketing string says FIFA-certified. |
| T-008 | No monster vertical module | Sports consumes Organization/HRMS/Finance/CRM/Analytics/etc. via contracts and IDs. | Architecture review confirms no duplicate CRM/Finance/Document entities in Sports. |
| T-009 | Sensitive youth data protection | Field-level security, restricted roles, audit, export controls and visibility flags. | Normal coach cannot see restricted medical/wellness fields unless explicitly granted. |
| T-010 | Market research before final showcase | Competitor matrix, interview scripts, validation plan embedded in discovery. | Showcase copy uses validated wedge and caveats. |

# 34. Release-by-Release Deep Plan


## R0 — Discovery & Validation

**Goal:** Prove the wedge before heavy build: owner pain, coach workflow viability, willingness to pay, and competitor positioning.

| Dimension | Items |
| --- | --- |
| Must Produce | Interview notes<br>Competitor scorecards<br>Prototype feedback<br>Pricing hypothesis<br>MVP backlog lock<br>Pilot selection criteria |
| Kill Criteria | No academy owner agrees pain is urgent<br>Coaches refuse evaluation workflow after prototype<br>No plausible paid pilot path<br>Existing competitor already dominates local target with same wedge |
| KPIs | 20+ interviews<br>5+ academy workflow maps<br>3+ pilot candidates<br>Prototype coach task time under target<br>Paid pilot intent signals |

## R1 — MVP Academy + Coach Intelligence

**Goal:** Ship academy-side system with Flutter coach app and player development evidence engine.

| Dimension | Items |
| --- | --- |
| Must Produce | Web admin<br>Flutter coach app<br>Sports Core<br>Football Pack<br>Position Trial Engine<br>Internal reports<br>Manual finance |
| Kill Criteria | Coach app unusable during real training<br>Position trial data too hard to capture<br>Owner dashboard does not create willingness to pay |
| KPIs | Active squads<br>Sessions completed<br>Evaluations/player/week<br>Trial decisions completed<br>Coach sync success<br>Owner weekly dashboard usage |

## R2 — Academy Business Operations

**Goal:** Add CRM/Finance/Communication/Documents depth around academy operations after coach data value is proven.

| Dimension | Items |
| --- | --- |
| Must Produce | Lead/customer handling<br>Fee plans<br>Invoices/receipts<br>WhatsApp/email notification templates<br>Documents/consent foundation |
| Kill Criteria | Financial workflows vary too much for standardization without custom chaos<br>Parents not yet needed by buyer |
| KPIs | Manual payment tracking adoption<br>Invoice/receipt usage<br>Communication delivery rate<br>Lead conversion usage |

## R3 — Facilities & Field Booking

**Goal:** Add facilities/resources/availability/public booking after academy wedge has trust.

| Dimension | Items |
| --- | --- |
| Must Produce | Resource model<br>Field availability<br>Booking rules<br>Cancellation policies<br>Booking payments if providers ready |
| Kill Criteria | Booking GTM distracts from academy retention<br>Facilities require separate product economics not justified |
| KPIs | Slots published<br>Bookings completed<br>Cancellation rate<br>Payment success/manual settlement |

## R4 — Performance / Medical / Nutrition

**Goal:** Add specialist workflows safely after data/privacy foundations mature.

| Dimension | Items |
| --- | --- |
| Must Produce | Physical test batteries<br>Wellness protocols<br>Injury restrictions<br>Nutrition notes<br>Specialist roles |
| Kill Criteria | Cannot handle sensitive data governance<br>Specialists not part of target academy process |
| KPIs | Physical tests/player/month<br>Injury restriction compliance<br>Return-to-play workflow usage |

## R5 — Equipment / Inventory / Vendors

**Goal:** Use Catalog/Inventory/Finance to support equipment, kits, stores, suppliers and factories.

| Dimension | Items |
| --- | --- |
| Must Produce | Equipment catalog<br>Inventory locations<br>Kit ordering<br>Supplier records<br>Stock movements |
| Kill Criteria | Commerce distracts from core recurring SaaS revenue<br>Supplier marketplace needs operational team not available |
| KPIs | Orders<br>Stock accuracy<br>Vendor activity<br>Gross merchandise potential |

## R6 — Tournaments / Travel / Hotels

**Goal:** Support competitions, travel, accommodations, documents and logistics.

| Dimension | Items |
| --- | --- |
| Must Produce | Tournament roster<br>Travel plans<br>Hotel partner records<br>Approvals<br>Documents |
| Kill Criteria | Too enterprise/custom before base market is large enough |
| KPIs | Trips planned<br>Documents completed<br>Partner bookings |

## R7 — AI / Video / Wearables

**Goal:** Add intelligence layers only after enough structured data exists.

| Dimension | Items |
| --- | --- |
| Must Produce | AI summaries<br>Coach review workflow<br>Manual video tagging<br>Wearable integration contracts<br>Benchmarking |
| Kill Criteria | Data quality insufficient<br>AI advice not trusted<br>Privacy/legal risk too high |
| KPIs | AI suggestions accepted/edited<br>Video clips tagged<br>Wearable sync success<br>Coach satisfaction |

## R8 — Multi-Sport Expansion

**Goal:** Prove Sports Core by adding sport packs without rewriting the system.

| Dimension | Items |
| --- | --- |
| Must Produce | Sport pack template<br>Metric pack generator<br>Sport-specific forms<br>Sport-specific pitch/court model |
| Kill Criteria | Football assumptions leak into Sports Core<br>New sports require redesign |
| KPIs | New sport pack build time<br>Shared component reuse<br>Pilot sport adoption |

# 35. Country / Region Expansion Logic

| Market | Why relevant | Localization/payment implications | GTM approach |
| --- | --- | --- | --- |
| Egypt | Football culture, many private academies, manual operations likely common | Arabic/RTL, local payment constraints, manual activation path important | Start here with direct founder-led pilots |
| Saudi Arabia | Large sports investment, academy expansion signals such as Mahd, Vision 2030 sports focus | Arabic/RTL, enterprise/security expectations, possible government/large academy sales | After Egypt proof, approach larger academies/sports groups |
| UAE | Premium sports academies, expat community, facility booking potential | English/Arabic, payment gateways, premium pricing | Use polished enterprise demos and partnerships |
| Qatar/Kuwait/Bahrain/Oman | Sports academies and clubs with smaller markets but high purchasing power | Arabic/English, branch/facility support | Selective partnerships after product maturity |
| North Africa | Football-first youth development markets, varying budgets | French/Arabic possible later, offline support important | Local partners/resellers once model proven |
| Global later | Compete against 360Player/TeamSnap/SportsEngine only after wedge is mature | English-first, deeper integrations | Avoid early global distraction |

# 36. Ecosystem Expansion Map

| Expansion | Future Capability | Dependency |
| --- | --- | --- |
| Parent portal | Reports, attendance, payment status, notifications | Requires internal reports and privacy rules proven |
| Player portal/app | Development tasks, progress, self-reflection, wellness check-ins | Requires age/guardian policy and player UX design |
| Public booking | Academy/field discovery, field slots, payments | Requires Scheduling/Booking module and payment readiness |
| Coach marketplace | Private coaching, coach profiles, ratings | Requires marketplace governance and safety |
| Medical/physio network | Referrals, restrictions, return-to-play | Requires compliance/privacy and partner network |
| Nutrition network | Plans, consultations, monitoring | Requires medical/nutrition governance |
| Equipment and kits | Catalog, inventory, ordering, suppliers/factories | Requires Inventory/Catalog/Finance |
| Tournament travel | Rosters, hotels, documents, approvals | Requires Documents/Workflow/Booking |
| AI assistant | Summaries, anomalies, suggestions | Requires structured data and safety policy |
| Video intelligence | Manual tagging then AI/video | Requires storage, consent, tagging UX, costs |
| Wearables | GPS/load/physical metrics integration | Requires integration contracts and device policy |
| Multi-sport packs | Basketball, handball, tennis, swimming | Requires Sports Core abstraction discipline |

# 37. Detailed Product Principles Catalogue

| Principle | Explanation |
| --- | --- |
| Evidence over memory | The system reduces reliance on coach memory by preserving structured observations over time. |
| Repeated observation | Position decisions require multiple observations unless an authorized override exists. |
| Coach remains accountable | The system provides recommendations and evidence; human coaches decide. |
| Fast capture beats perfect forms | If a form is too slow for real training, it will not be used. |
| MVP excludes customer portals | Parents and players matter later, but MVP focuses on data creation and academy control. |
| All future surfaces are multi-tenant | Coach app, future player app, future booking portal all serve many tenants from shared SCRIPE-owned apps. |
| Football-first, sports-ready | Every MVP screen can speak football, but core entities must not make other sports impossible. |
| Reports are audience-specific | Internal coach reports, management reports, future parent reports have different visibility and language. |
| No hidden certification claims | Reference-inspired is allowed; false certification claims are forbidden. |
| Manual path before automation | Manual payments and activations allow validation before gateway/legal dependency is ready. |
| Security is product value | For children’s performance data, privacy is not a backend detail; it is a trust feature. |
| Analytics from day one | Every major action emits metrics that later power dashboards and builder reports. |

# 38. Interview Script and Field Validation Playbook


## Academy Owner Interview

- How do you currently register players?
- How do you assign players to squads and coaches?
- How do you collect fees and track late payments?
- How do you know if coaches are doing quality work?
- What do parents ask you about player progress?
- How do you decide if a player should change position?
- What do you currently use: WhatsApp, Excel, paper, custom app?
- How many players/coaches/branches do you have?
- What would make you pay monthly for a system?
- What would make you reject a system?


## Coach Interview

- How many players do you handle per session?
- How much time can you spend on data entry during training?
- Do you evaluate players formally now?
- How do you remember player progress?
- How do you decide a player position?
- Would you use an app during training if it works offline?
- What would annoy you in a coach app?
- Which metrics do you trust for each position?
- How do you handle a player having a bad day?
- How do you communicate progress to head coach/owner?


## Pilot Success Scorecard

| Metric | Target for Pilot | Why |
| --- | --- | --- |
| Coach session completion | 80%+ of planned pilot sessions captured | Shows workflow adoption |
| Average quick evaluation time | Low enough for pitch reality; benchmark in shadow sessions | Prevents data-entry burden |
| Sync failure recovery | 100% recoverable without data loss | Offline trust |
| Owner weekly dashboard use | At least once/week | Buyer sees value |
| Trial review completion | At least several players moved through trial states | Differentiator validated |
| Willingness to pay | Owner accepts paid beta/pricing range | Business viability |

# 39. Strategic Positioning Copy Bank

| Use Case | Copy |
| --- | --- |
| Hero | Run your football academy with evidence, not memory. |
| Owner value | See every branch, squad, coach, player and development signal from one command center. |
| Coach value | Capture attendance, pitch positions, evaluations and trial evidence from a fast offline Flutter app. |
| Differentiator | Position decisions become multi-session evidence, not one-day judgment. |
| MENA positioning | Arabic/RTL-ready, football-first, and built for academies that need professional operations without enterprise complexity. |
| Safety | Internal notes, youth data and wellness fields are permission-aware, audited and report-safe. |
| Future | Start with football academy intelligence; expand into booking, payments, parents, players, equipment, medical, AI and multi-sport when the foundation is ready. |

# 40. Final Strategic Summary

The winning strategy is focus plus architecture. Focus means the first wedge is football academy management plus coach intelligence for academies, not a broad sports marketplace. Architecture means the system is built on SCRIPE’s enterprise foundation, uses Sports Core and Football Pack separation, and is ready for parents, players, booking, finance, medical, equipment, AI, and multi-sport without rewriting the first release.

