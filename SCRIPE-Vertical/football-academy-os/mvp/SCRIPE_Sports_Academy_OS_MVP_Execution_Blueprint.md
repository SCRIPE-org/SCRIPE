# SCRIPE Sports Academy OS — MVP / Release 1 Execution Blueprint


> [!CAUTION]
> **SUPERSEDED FOR CURRENT EXECUTION — 2026-07-16.**  
> This file is retained for historical architecture/migration archaeology. Its old phase sequence does not govern the current Sports Operations OS roadmap. Any migration decision is valid only where restated by `SCRIPE_Module_Ownership_and_Roadmap_Reconciliation_2026-07-16.md` and the current authority stack.  
> In particular, the current canonical model separates **Party & Relationship Kernel** from **CRM**, preserves `CRM.PlatformSales` and `CRM.TenantCRM`, keeps SCRIPE platform subscriptions in **Entitlements**, places tenant sellable plans/prices in **Catalog & Pricing**, and places tenant-business money in **Finance**.


**Version:** 1.0  
**Date:** 2026-07-02  
**Status:** MVP execution source of truth  
**Parent strategy doc:** `SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md`

> This document is the detailed execution blueprint for the first release. It deliberately excludes parent/player portals, public booking, equipment marketplace, hotels, full AI, video, and wearables. It includes the football academy admin portal, Flutter coach app, player registry, squads, sessions, attendance, evaluation engine, position trial engine, fixed position development, internal reports, analytics, manual payment activation, and the architectural foundations required to scale later.


# 0. MVP Guardrails

| Guardrail | Rule |
| --- | --- |
| Audience | Academy-side only: owner, director, head coach, coach, admin, optional specialist roles. |
| Not MVP | No parent login, no player login, no public booking, no marketplace, no automatic AI recommendations, no video/wearables. |
| Mobile | Flutter coach app from day one. |
| Payments | Manual activation/payment tracking first; gateway abstraction must exist. |
| Architecture | Sports Core general; Football Pack first; SCRIPE horizontal modules consumed. |
| Quality | Enterprise-grade permissions, audit, analytics, offline sync, performance, and security from day one. |

# 1. MVP Product Statement

The MVP helps football academies manage players, coaches, squads, sessions, attendance, evaluations, and position development. The coach captures evidence through a Flutter app during real training. The head coach and academy management review trends, position trials, fixed-position development, and operational health through the web portal.


# 2. MVP Scope Matrix

| Capability | MVP | Notes |
| --- | --- | --- |
| Academy tenant setup | Yes | Uses SCRIPE tenant/organization baseline. |
| Branches | Yes basic | Organization module integration; advanced hierarchy later. |
| Coaches/staff | Yes | HRMS StaffMember + Sports Coach Profile. |
| Players | Yes | Player is not User identity. Player login later. |
| Guardians/parents | Data only | CRM/contact-like records; no portal or login. |
| Squads/age groups | Yes | Football-first age group and squads. |
| Training sessions | Yes | Session planning and execution. |
| Attendance | Yes | Bulk-friendly mobile UX. |
| Quick evaluation | Yes | Fast on-pitch capture. |
| Detailed evaluation | Yes | Versioned rubric forms. |
| Position Trial | Yes core | Core differentiator. |
| Fixed position development | Yes | Baseline and development plan. |
| Physical/gym mode | Yes foundation | Specialist access; no hardware initially. |
| Mental/behavioral mode | Yes restricted | Internal only; sensitive visibility. |
| Wellness/readiness | Foundation/restricted | Context fields; not medical diagnosis. |
| Internal reports | Yes | Management/coach/player internal reports. |
| Analytics | Yes builder-capable foundation | Controlled dashboards in MVP. |
| Manual finance activation | Yes | Manual payment tracking/activation. |
| Online payments | Architecture only | Activate after provider readiness. |
| Public booking | No | Phase 2. |

# 3. MVP Personas

| Persona | MVP Access | Primary Actions |
| --- | --- | --- |
| Academy Owner | Web | View command center, activate academy package/manual payment, monitor coaches/players/branches. |
| Academy Director | Web | Manage branches, squads, programs, coaches, players, sessions, reports. |
| Head Coach | Web + optional mobile | Approve templates, review position trials, fix positions, review coach evidence. |
| Coach | Flutter app | Session attendance, pitch setup, evaluations, player notes, trial evidence, sync. |
| Fitness Trainer | Flutter/Web restricted | Physical/gym metrics, readiness notes, physical development tasks. |
| Physiotherapist/Medical Staff | Restricted foundation | Injury/restriction notes where allowed; no full medical module yet. |
| Admin | Web | Player records, guardian data, squads, manual finance, documents if enabled. |

# 4. MVP User Journeys


## Owner onboarding

1. Create/activate academy tenant
2. Configure branch
3. Invite director/head coach/admin
4. Select football pack
5. Set academy rules and package limits
6. View command center


## Coach daily session

1. Login to Flutter app
2. Select academy/branch/squad
3. Open today session
4. Mark attendance
5. Open pitch builder or player list
6. Capture quick evaluations
7. Add detailed trial evidence if needed
8. Close session
9. Sync or queue offline


## Position trial decision

1. Coach starts/continues trial
2. System aggregates multi-session evidence
3. Head coach reviews trial board
4. System shows fit/confidence/reasons
5. Head coach fixes position or extends trial
6. Audit reason saved
7. Development plan created


## Fixed position development

1. Player has approved fixed position
2. Baseline metrics saved
3. Coach evaluates against position baseline
4. Development tasks assigned
5. Trend reviewed by head coach
6. Report generated


## Manual payment activation

1. Owner/admin records payment manually
2. Receipt/reference stored
3. Subscription/status activated
4. Audit event saved
5. Limits/feature gates update


# 5. MVP Module Decomposition

| Module/Pack | MVP Responsibility |
| --- | --- |
| Sports Core | Sport, season, program, age group, squad, player, guardian relationship, coach sport profile, sessions, attendance, generic evaluation, metrics, development plan |
| Football Pack | Football positions, role styles, formations, pitch zones, position trials, position fit scoring, fixed position baselines, football evaluation templates |
| Coach Mobile API | Authentication, assigned data sync, offline envelopes, evaluation submission, conflict resolution |
| Academy Admin Web | Admin screens for branches, staff, players, squads, sessions, templates, reports, dashboards |
| Analytics Sports Pack | Internal dashboards, position-trial pipeline, player progress, coach activity, squad health |
| Finance Manual Pack | Manual payment tracking, activation/deactivation, package visibility, audit |

# 6. Domain Data Dictionary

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

# 7. Required Database Constraints and Indexes

| Area | Constraint / Index |
| --- | --- |
| All tenant-scoped tables | TenantId required, indexed, never nullable except global definitions |
| Players | Unique academy code per tenant/branch where configured; DOB required if age-group automation is enabled |
| GuardianRelationship | No login fields in MVP; contact data only; emergency contact flag; billing contact flag |
| Squad | TenantId + BranchId + SeasonId + AgeGroupId indexes |
| TrainingSession | TenantId + BranchId + SquadId + ScheduledAt index; status index |
| Attendance | Unique SessionId + PlayerId |
| Evaluation | SessionId + PlayerId + EvaluatorId + Mode + FormVersion indexes |
| EvaluationMetricValue | EvaluationId + MetricDefinitionId unique |
| PositionTrial | Only one active trial for same player/target position unless policy allows parallel trials |
| FixedPositionBaseline | At most one active fixed position per player unless multi-position policy enabled |
| OfflineSyncEnvelope | DeviceId + Sequence unique; IdempotencyKey unique per tenant |
| FormTemplate | Versioned immutable after publishing; cannot edit historical versions |

# 8. Permissions and Roles

| Permission Key | Meaning |
| --- | --- |
| sports.players.view | View player profiles |
| sports.players.create | Create player profiles |
| sports.players.update | Update player profiles |
| sports.players.sensitive.view | View sensitive wellness/medical/context fields |
| sports.guardians.manage | Manage guardian/contact data; no portal access |
| sports.squads.manage | Create squads, assign players/coaches |
| sports.sessions.create | Create sessions |
| sports.sessions.start | Start sessions |
| sports.sessions.close | Close sessions |
| sports.attendance.manage | Capture attendance |
| sports.evaluations.quick.create | Submit quick evaluations |
| sports.evaluations.detailed.create | Submit detailed evaluations |
| sports.evaluations.review | Review coach evaluations |
| sports.positionTrials.start | Start position trial |
| sports.positionTrials.review | Review trial evidence |
| sports.positionTrials.decide | Fix position / extend / alternative / reject |
| sports.forms.manage | Manage evaluation form templates |
| sports.reports.view | View internal reports |
| sports.reports.export | Export reports |
| sports.finance.manualActivate | Manual activation/payment record |
| sports.analytics.view | View sports dashboards |
| Role | Default MVP Capabilities |
| --- | --- |
| Owner | view all, manual finance, analytics, reports export, settings |
| Director | manage branches/squads/players/coaches, analytics, reports, templates optional |
| Head Coach | forms, review evaluations, decide trials, reports, development plans |
| Coach | assigned squads, sessions, attendance, quick/detailed evaluations, notes |
| Fitness Trainer | physical mode, readiness metrics where allowed, assigned players/squads |
| Medical Staff | restricted wellness/medical flags, not full medical module |
| Admin | player data, guardian data, sessions support, manual payments if granted |

# 9. Evaluation Forms and Metric Library

All evaluation templates are versioned. Published forms are immutable. New versions apply only to future evaluations unless migration is explicit. A metric has type, scale, category, position weighting, age group constraints, visibility, and source classification.


## Universal Technical

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| First touch | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Short passing | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Long passing | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Dribbling control | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Receiving under pressure | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Weak-foot usage | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Shooting mechanics | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Universal Tactical

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| Scanning | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Positioning | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Decision speed | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Support angle | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Pressing response | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Transition reaction | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Game understanding | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Universal Physical

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| Acceleration | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Top speed | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Agility | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Stamina | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Strength | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Balance | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Repeated sprint tolerance | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Universal Mental/Behavioral

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| Concentration | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Coachability | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Resilience | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Discipline | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Teamwork | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Communication | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Confidence | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Goalkeeper

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| Handling | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Shot stopping | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Distribution | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Cross claiming | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| 1v1 control | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Starting position | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Communication | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Center Back

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| Aerial duels | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Defensive positioning | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Line control | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| 1v1 defending | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Progressive passing | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Covering depth | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Composure | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Fullback/Wingback

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| Overlap timing | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Recovery runs | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Crossing | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Wide 1v1 defending | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Channel awareness | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Press resistance | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Final-third support | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Defensive Midfielder

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| Screening | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Interceptions | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Scanning before receive | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Press resistance | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Ball circulation | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Transition defense | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Position discipline | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Central Midfielder

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| Tempo control | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Passing range | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Support triangles | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Press escape | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Late runs | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Defensive balance | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Decision rhythm | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Attacking Midfielder

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| Between-lines movement | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Final pass | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Combination play | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Chance creation | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Shooting from distance | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Pressure receive | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Creativity | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Winger

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| 1v1 attacking | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Acceleration | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Crossing/cutback | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Runs in behind | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Pressing wide | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Inside/outside decision | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| End product | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

## Striker

| Metric | Default Value Type | MVP Notes |
| --- | --- | --- |
| Finishing | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Movement in box | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Hold-up play | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Pressing trigger | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Off-ball runs | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Heading | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |
| Composure under chance | 1–5 scale + optional note/confidence | Configurable by academy, position, age group |

# 10. Scoring Engine MVP

```text
WeightedMetricScore = Σ(metricValueNormalized × metricWeight) / Σ(metricWeight)
EvidenceCompleteness = observedRequiredContexts / totalRequiredContexts × min(1, completedSessions / requiredSessions)
ConsistencyScore = 1 - normalizedVarianceAcrossRecentSessions
TrendScore = slope(recentMetricScores over configured window)
TrialConfidence = weighted average of EvidenceCompleteness, ConsistencyScore, evaluator coverage, and recency
PositionFitScore = WeightedMetricScore × TrialConfidence adjusted by context flags
```

| Rule | MVP Behavior |
| --- | --- |
| No one-day judgment | Trial decision cannot be final before minimum sessions unless manually overridden by authorized head coach with reason. |
| Coach override | Allowed only for authorized roles; requires reason; appears in audit and score explanation. |
| Missing data | Missing metric is not zero; it reduces completeness/confidence unless marked not applicable. |
| Bad day / injury context | Context flags reduce confidence or mark evaluation as contextual, not permanent. |
| Age sensitivity | Age-group templates can change weights and expected behaviors. |
| Explainability | Every score must show top positive/negative factors and evidence count. |

# 11. Position Trial State Machine

```mermaid
stateDiagram-v2
  [*] --> Draft
  Draft --> Active: Head coach/coach starts trial
  Active --> EvidenceBuilding: Sessions submitted
  EvidenceBuilding --> ReadyForReview: Minimum evidence met
  EvidenceBuilding --> NeedsMoreEvidence: Evidence incomplete
  ReadyForReview --> Fixed: Head coach approves position
  ReadyForReview --> Extended: More sessions needed
  ReadyForReview --> AlternativeSuggested: Better position indicated
  ReadyForReview --> Rejected: Not suitable now
  Extended --> EvidenceBuilding
  Fixed --> DevelopmentPlanCreated
  AlternativeSuggested --> Draft
  Rejected --> [*]
```


# 12. Offline-First Flutter Architecture

The coach app must assume poor connectivity on the pitch. It stores assigned squads, sessions, form templates, and required player data locally. It captures attendance/evaluation data locally and syncs through idempotent envelopes when connected. The backend must reject stale form versions safely and provide conflict messages that a coach can understand.

| Layer | Responsibility |
| --- | --- |
| Presentation | Flutter screens, pitch UI, forms, offline indicators |
| Application | Use cases: start session, mark attendance, evaluate, sync |
| Domain | Local entities/value objects and validation rules |
| Data | Local database, API clients, DTO mappers |
| Sync Engine | Queue, idempotency, retry, conflict resolution, server ack |
| Security | Secure token storage, local data encryption where feasible, logout wipe policy |

# 13. Offline Sync Envelope Contract

```json
{
  "tenantId": "guid",
  "deviceId": "uuid",
  "coachId": "guid",
  "clientSequence": 152,
  "idempotencyKey": "tenant-device-sequence-or-guid",
  "createdAtUtc": "2026-07-02T10:00:00Z",
  "payloadType": "SessionEvaluationBatch",
  "payloadVersion": 1,
  "formVersions": ["football-winger-v3"],
  "items": []
}
```


# 14. API Groups

| API Group | MVP Endpoints | Owner |
| --- | --- | --- |
| Academies | GET/PUT settings, branch setup, sport packs | Web admin |
| Branches | CRUD branches, locations, staff assignment | Organization integration |
| Coaches | CRUD coach profiles, assign squads, permissions | HRMS + Sports |
| Players | CRUD players, guardian data, status, squad assignment | Sports Core |
| Squads | CRUD squads, rosters, move players | Sports Core |
| Sessions | Create/plan/start/close sessions | Sports + Scheduling |
| Attendance | Bulk attendance submit, attendance dashboard | Sports Core |
| Evaluations | Create quick/detailed evaluations, submit metric values | Sports Core |
| Position Trials | Start trial, add evidence, review, approve/fix/extend/reject | Football Pack |
| Development Plans | Create/update plan, tasks, review progress | Sports + WorkManagement |
| Reports | Generate internal player/team/position/management reports | Analytics |
| Offline Sync | Push/pull sync envelopes, resolve conflicts, ack status | Mobile API |
| Finance Manual | Manual payments, activation logs, receipts | Finance integration |

# 15. Screen-Level Requirements — Admin Web


## Academy Command Center

| Aspect | Requirement |
| --- | --- |
| Primary user | Owner/Director |
| Purpose | KPIs, players, coaches, sessions, unpaid/manual payments, position-trial pipeline, risk alerts |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Branch Management

| Aspect | Requirement |
| --- | --- |
| Primary user | Owner/Admin |
| Purpose | Branches, locations, squads per branch, staff assignments |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Staff & Coach Management

| Aspect | Requirement |
| --- | --- |
| Primary user | Owner/Director |
| Purpose | Create staff, link to coach profile, assign squads, roles/permissions |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Player Registry

| Aspect | Requirement |
| --- | --- |
| Primary user | Admin/Coach |
| Purpose | Create players, link guardians as data, sport profile, documents, status |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Squad Builder

| Aspect | Requirement |
| --- | --- |
| Primary user | Director/Head Coach |
| Purpose | Age groups, squads, capacities, coach assignment, player movement |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Session Planner

| Aspect | Requirement |
| --- | --- |
| Primary user | Head Coach/Coach |
| Purpose | Create sessions, assign squad, type, objectives, expected evaluation mode |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Position Trial Board

| Aspect | Requirement |
| --- | --- |
| Primary user | Head Coach |
| Purpose | Trial statuses, evidence count, confidence, recommendations, overrides |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Player Profile

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach/Head Coach |
| Purpose | Overview, attendance, evaluations, trials, fixed position, development plan |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Evaluation Template Studio

| Aspect | Requirement |
| --- | --- |
| Primary user | Head Coach/Admin |
| Purpose | Versioned forms, metric weights, mode-specific forms, status lifecycle |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Reports Center

| Aspect | Requirement |
| --- | --- |
| Primary user | Director/Head Coach |
| Purpose | Player, team, position trial, management reports, exports with permissions |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Finance Manual Activation

| Aspect | Requirement |
| --- | --- |
| Primary user | Owner/Admin |
| Purpose | Packages, manual payments, receipts, activation/deactivation logs |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

## Settings & Governance

| Aspect | Requirement |
| --- | --- |
| Primary user | Owner |
| Purpose | Scoring policy, min sessions, visibility rules, report rules, data retention prep |
| States | Loading, empty, partial permissions, error, no data, archived, export in progress |
| Security | Permission-gated actions; audit mutations; export controlled |
| Analytics | Track page view, filter usage, export, create/update/delete where relevant |
| Localization | Arabic/English-ready labels and RTL-safe layout |
| Acceptance | Works under tenant/branch scope and respects role permissions |

# 16. Screen-Level Requirements — Flutter Coach App


## Login + Tenant Context

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Secure login, selected academy/branch/squad context |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Today Screen

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Assigned sessions, sync status, offline indicator, quick start |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Squad Roster

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Players, attendance states, status chips, search |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Attendance Capture

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Present/late/absent/injured/excused, bulk actions |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Pitch Builder

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Formation, drag/drop players, positions, segments |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Quick Evaluation

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Few taps per player, fast notes, confidence |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Detailed Evaluation

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Metric rubric by position/mode, context-aware fields |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Position Trial Mode

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Target position, current evidence, required sessions, notes |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Scrimmage / Match Mode

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Events, substitutions, segment tracking, position context |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Physical/Gym Mode

| Aspect | Requirement |
| --- | --- |
| Primary user | Fitness Coach |
| Purpose | Physical metrics, test battery, status, notes |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Mental/Behavioral Mode

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach/Head Coach |
| Purpose | Effort, discipline, coachability, composure, restricted visibility |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Fixed Position Development

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach/Head Coach |
| Purpose | Baseline, progress, tasks, next focus |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Offline Queue

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Pending sync, conflicts, retry, idempotency state |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

## Player Mini Profile

| Aspect | Requirement |
| --- | --- |
| Primary user | Coach |
| Purpose | Quick snapshot, last notes, current trial, development focus |
| Offline behavior | Must work with no network if data was pre-synced, except login/initial bootstrap |
| Performance | Common interactions should feel instant; avoid typing-heavy forms on pitch |
| Security | Tenant context, role scope, local data protection, safe logout |
| Analytics | Capture anonymous product events where allowed: screen opens, sync failures, evaluation duration |
| Acceptance | Coach can complete the intended action in realistic training conditions |

# 17. Reports

| Report | Audience | Contents |
| --- | --- | --- |
| Player Internal Development Report | Coach/Head Coach/Director | Attendance, evaluation trends, trial status, fixed position, development tasks, notes according to visibility |
| Position Trial Evidence Report | Head Coach/Director | Target position, sessions, metric summary, confidence, reasons, missing evidence, decision log |
| Team/Squad Report | Head Coach/Director | Attendance, session completion, player progress distribution, risk flags |
| Coach Activity Report | Director/Owner | Sessions completed, evaluations submitted, missing data, sync delays |
| Management Report | Owner | Academy KPIs, branches, squads, retention proxy, manual finance status, coach activity |

# 18. Acceptance Criteria Library

| Scenario | Acceptance Criteria |
| --- | --- |
| Create player | Given admin has permission, when they create a player with required fields, then player appears in registry and audit logs creation. |
| Guardian data only | Given parent portal is disabled, when a guardian is added, then no user account or login invitation is created. |
| Start session offline | Given coach has synced assigned data, when internet is off, then coach can open today session and mark attendance. |
| Submit evaluation offline | Given app is offline, when coach submits evaluation, then evaluation is saved locally and appears in pending sync queue. |
| Sync idempotency | Given the same sync envelope is sent twice, backend processes once and returns same ack or duplicate-safe status. |
| Form version protection | Given a form version is retired after app sync, backend still accepts submissions for allowed grace window or returns conflict with remediation. |
| Position trial minimum sessions | Given minimum sessions are not met, then trial cannot be fixed except by authorized override with reason. |
| Coach override audit | Given head coach overrides score recommendation, then reason, actor, timestamp, and old/new decision are audited. |
| Sensitive visibility | Given coach lacks medical permission, wellness/medical restricted fields are hidden or masked. |
| Manual payment activation | Given owner records manual payment, then tenant/subscription status updates and activation audit entry is created. |

# 19. Non-Functional Requirements

| Area | Requirement |
| --- | --- |
| Performance Web | List pages paginated; dashboards load progressively; heavy reports generated async where needed. |
| Performance Mobile | Offline local actions must be near-instant; no blocking network calls during pitch workflow. |
| Reliability | Offline sync is retryable, idempotent, and observable. |
| Security | Tenant isolation, permissions, field masking, secure token storage, audit, export/download permissions. |
| Scalability | Data model supports multi-branch and future multi-sport without table rewrites. |
| Localization | Arabic/English from first release; RTL-safe UI. |
| Accessibility | Web UI keyboard navigable; mobile contrast and tap targets safe for outdoor use. |
| Observability | Sync failures, API failures, slow queries, and report generation tracked. |

# 20. Testing Strategy

| Test Class | Examples |
| --- | --- |
| Unit tests | Scoring formula, trial confidence, permission policies, form versioning rules |
| Integration tests | API create/session/evaluation/trial flows with tenant scoping |
| Mobile tests | Offline queue, local persistence, sync retry, conflict display |
| E2E tests | Admin creates player/squad/session, coach evaluates, head coach fixes position |
| Security tests | Cross-tenant access rejection, restricted field masking, export permission |
| Performance tests | Large squad evaluation, dashboard load, bulk attendance |
| Data migration tests | Form version migration, metric weight changes, archived players |

# 21. MVP Jira Hierarchy

| Level | Name |
| --- | --- |
| Release 1 | SCRIPE Sports Academy OS MVP |
| Initiative 1 | Sports Core Foundations |
| Initiative 2 | Football Pack and Position Model |
| Initiative 3 | Academy Admin Web Portal |
| Initiative 4 | Flutter Coach App |
| Initiative 5 | Evaluation and Position Trial Engine |
| Initiative 6 | Analytics and Internal Reports |
| Initiative 7 | Manual Finance Activation |
| Initiative 8 | Security, Privacy, Audit, QA, Release Readiness |

# 22. Seed Backlog — Initiative/Epic/Feature/Story


## Sports Core Foundations


### Epic: Sports registry

- **Feature/Story seed 1:** Implement and validate `Sports registry` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Sports registry` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Sports registry` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Seasons/programs/age groups

- **Feature/Story seed 1:** Implement and validate `Seasons/programs/age groups` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Seasons/programs/age groups` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Seasons/programs/age groups` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Squads

- **Feature/Story seed 1:** Implement and validate `Squads` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Squads` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Squads` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Players

- **Feature/Story seed 1:** Implement and validate `Players` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Players` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Players` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Guardian data

- **Feature/Story seed 1:** Implement and validate `Guardian data` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Guardian data` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Guardian data` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Coach sport profiles

- **Feature/Story seed 1:** Implement and validate `Coach sport profiles` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Coach sport profiles` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Coach sport profiles` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Tenant/branch scoping

- **Feature/Story seed 1:** Implement and validate `Tenant/branch scoping` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Tenant/branch scoping` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Tenant/branch scoping` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


## Football Pack and Position Model


### Epic: Football position hierarchy

- **Feature/Story seed 1:** Implement and validate `Football position hierarchy` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Football position hierarchy` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Football position hierarchy` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Role styles

- **Feature/Story seed 1:** Implement and validate `Role styles` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Role styles` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Role styles` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Formations

- **Feature/Story seed 1:** Implement and validate `Formations` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Formations` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Formations` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Pitch zones

- **Feature/Story seed 1:** Implement and validate `Pitch zones` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Pitch zones` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Pitch zones` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Football metric pack

- **Feature/Story seed 1:** Implement and validate `Football metric pack` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Football metric pack` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Football metric pack` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Position weighting profiles

- **Feature/Story seed 1:** Implement and validate `Position weighting profiles` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Position weighting profiles` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Position weighting profiles` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


## Academy Admin Web Portal


### Epic: Command center

- **Feature/Story seed 1:** Implement and validate `Command center` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Command center` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Command center` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Branch management

- **Feature/Story seed 1:** Implement and validate `Branch management` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Branch management` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Branch management` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Coach management

- **Feature/Story seed 1:** Implement and validate `Coach management` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Coach management` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Coach management` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Player registry

- **Feature/Story seed 1:** Implement and validate `Player registry` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Player registry` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Player registry` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Squad builder

- **Feature/Story seed 1:** Implement and validate `Squad builder` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Squad builder` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Squad builder` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Session planner

- **Feature/Story seed 1:** Implement and validate `Session planner` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Session planner` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Session planner` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Template studio

- **Feature/Story seed 1:** Implement and validate `Template studio` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Template studio` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Template studio` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


## Flutter Coach App


### Epic: Authentication/bootstrap

- **Feature/Story seed 1:** Implement and validate `Authentication/bootstrap` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Authentication/bootstrap` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Authentication/bootstrap` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Today screen

- **Feature/Story seed 1:** Implement and validate `Today screen` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Today screen` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Today screen` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Roster and attendance

- **Feature/Story seed 1:** Implement and validate `Roster and attendance` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Roster and attendance` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Roster and attendance` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Pitch builder

- **Feature/Story seed 1:** Implement and validate `Pitch builder` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Pitch builder` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Pitch builder` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Quick evaluation

- **Feature/Story seed 1:** Implement and validate `Quick evaluation` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Quick evaluation` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Quick evaluation` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Detailed evaluation

- **Feature/Story seed 1:** Implement and validate `Detailed evaluation` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Detailed evaluation` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Detailed evaluation` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Offline sync queue

- **Feature/Story seed 1:** Implement and validate `Offline sync queue` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Offline sync queue` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Offline sync queue` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Player mini profile

- **Feature/Story seed 1:** Implement and validate `Player mini profile` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Player mini profile` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Player mini profile` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


## Evaluation and Position Trial Engine


### Epic: Form versioning

- **Feature/Story seed 1:** Implement and validate `Form versioning` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Form versioning` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Form versioning` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Metric values

- **Feature/Story seed 1:** Implement and validate `Metric values` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Metric values` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Metric values` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Position trial state machine

- **Feature/Story seed 1:** Implement and validate `Position trial state machine` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Position trial state machine` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Position trial state machine` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Fit score snapshots

- **Feature/Story seed 1:** Implement and validate `Fit score snapshots` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Fit score snapshots` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Fit score snapshots` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Confidence calculation

- **Feature/Story seed 1:** Implement and validate `Confidence calculation` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Confidence calculation` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Confidence calculation` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Head coach review

- **Feature/Story seed 1:** Implement and validate `Head coach review` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Head coach review` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Head coach review` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Fixed position baseline

- **Feature/Story seed 1:** Implement and validate `Fixed position baseline` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Fixed position baseline` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Fixed position baseline` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Development plan

- **Feature/Story seed 1:** Implement and validate `Development plan` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Development plan` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Development plan` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


## Analytics and Internal Reports


### Epic: Dashboard contracts

- **Feature/Story seed 1:** Implement and validate `Dashboard contracts` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Dashboard contracts` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Dashboard contracts` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Player internal report

- **Feature/Story seed 1:** Implement and validate `Player internal report` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Player internal report` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Player internal report` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Position trial report

- **Feature/Story seed 1:** Implement and validate `Position trial report` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Position trial report` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Position trial report` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Team/squad report

- **Feature/Story seed 1:** Implement and validate `Team/squad report` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Team/squad report` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Team/squad report` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Coach activity report

- **Feature/Story seed 1:** Implement and validate `Coach activity report` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Coach activity report` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Coach activity report` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Management report

- **Feature/Story seed 1:** Implement and validate `Management report` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Management report` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Management report` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Export controls

- **Feature/Story seed 1:** Implement and validate `Export controls` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Export controls` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Export controls` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


## Manual Finance Activation


### Epic: Academy package status

- **Feature/Story seed 1:** Implement and validate `Academy package status` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Academy package status` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Academy package status` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Manual payment record

- **Feature/Story seed 1:** Implement and validate `Manual payment record` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Manual payment record` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Manual payment record` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Receipt/reference

- **Feature/Story seed 1:** Implement and validate `Receipt/reference` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Receipt/reference` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Receipt/reference` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Activation/deactivation

- **Feature/Story seed 1:** Implement and validate `Activation/deactivation` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Activation/deactivation` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Activation/deactivation` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Audit

- **Feature/Story seed 1:** Implement and validate `Audit` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Audit` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Audit` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


## Security Privacy Audit QA


### Epic: Permission matrix

- **Feature/Story seed 1:** Implement and validate `Permission matrix` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Permission matrix` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Permission matrix` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Sensitive field masking

- **Feature/Story seed 1:** Implement and validate `Sensitive field masking` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Sensitive field masking` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Sensitive field masking` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Audit events

- **Feature/Story seed 1:** Implement and validate `Audit events` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Audit events` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Audit events` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Tenant isolation tests

- **Feature/Story seed 1:** Implement and validate `Tenant isolation tests` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Tenant isolation tests` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Tenant isolation tests` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Mobile secure storage

- **Feature/Story seed 1:** Implement and validate `Mobile secure storage` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Mobile secure storage` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Mobile secure storage` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


### Epic: Release checklist

- **Feature/Story seed 1:** Implement and validate `Release checklist` capability slice 1 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 2:** Implement and validate `Release checklist` capability slice 2 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.
- **Feature/Story seed 3:** Implement and validate `Release checklist` capability slice 3 with backend, web/mobile surface where applicable, permissions, audit, tests, localization, analytics event, and documentation.


# 23. Definition of Ready

- Business value is clear.
- Persona and surface are defined.
- Module owner and data owner are defined.
- Permissions and field visibility are defined.
- Acceptance criteria are written.
- Offline/mobile behavior is defined if relevant.
- Analytics/audit events are defined.
- Dependencies and feature gates are identified.
- Test approach is known.


# 24. Definition of Done

- Backend compiles and tests pass.
- Frontend/web or mobile surface is implemented where required.
- Tenant/branch scoping is enforced.
- Permissions are enforced server-side and reflected in UI.
- Audit events exist for mutations and sensitive reads where needed.
- Analytics events/metrics are emitted or explicitly waived.
- Localization keys exist for Arabic/English-facing UI.
- Offline/idempotency handled for mobile flows where relevant.
- No cross-module boundary violations.
- Security and privacy notes reviewed.
- Documentation updated.


# 25. MVP Diagrams

```mermaid
flowchart TB
  Owner[Owner/Admin Web] --> Setup[Academy Setup]
  Setup --> Branch[Branch]
  Branch --> Staff[Staff/Coaches]
  Branch --> Squad[Squads]
  Squad --> Player[Players]
  Staff --> Session[Sessions]
  Player --> Session
  Coach[Flutter Coach App] --> Session
  Coach --> Attendance[Attendance]
  Coach --> Eval[Evaluations]
  Eval --> Trial[Position Trial]
  Trial --> Head[Head Coach Review]
  Head --> Fixed[Fixed Position]
  Fixed --> Dev[Development Plan]
  Dev --> Report[Internal Reports]
  Report --> Dashboard[Owner Dashboard]
```

```mermaid
sequenceDiagram
  participant Admin as Admin Web
  participant API as Sports API
  participant Coach as Flutter App
  participant DB as Database
  Admin->>API: Create squad/session/template
  API->>DB: Persist tenant-scoped setup
  Coach->>API: Bootstrap assigned sessions/templates
  Coach->>Coach: Work offline on pitch
  Coach->>API: Sync attendance/evaluations
  API->>DB: Persist idempotently
  API->>API: Update trial evidence and analytics
  Admin->>API: Review report/trial dashboard
```


# 26. MVP Anti-Patterns

- Putting coach evaluation logic in web only and making mobile a thin afterthought.
- Making the coach type long notes during active training.
- Hardcoding parent report visibility into internal coach notes.
- Letting old form changes mutate historical evaluations.
- Treating missing metric values as zero.
- Allowing position fixation before required evidence without an audited override.
- Building payment gateway dependency before manual activation can validate demand.
- Building public booking before academy intelligence is proven.
- Leaking medical/wellness fields to normal coach or admin roles.
- Building Football Pack in a way that prevents future sports packs.


# 27. Release Readiness Checklist

- [ ] Academy onboarding tested
- [ ] Coach app offline demo tested on real pitch conditions
- [ ] Position trial flow tested end-to-end
- [ ] Manual payment activation tested
- [ ] Permission matrix tested
- [ ] Sensitive field masking tested
- [ ] Arabic/RTL smoke-tested
- [ ] Reports generated and exported with permissions
- [ ] Dashboards load with sample large data
- [ ] Pilot onboarding script ready
- [ ] Support/admin troubleshooting guide ready
- [ ] Data backup/restore tested
- [ ] Audit log review tested


# 28. Appendix — Legacy Details to Reconcile During Build

The original Pitchmark spec contains many detailed concepts that should be reconciled during implementation. The MVP must preserve the useful concepts while replacing the old delivery model with SCRIPE SaaS-native architecture. The most important legacy concepts to preserve are listed below.

- `## 2.2 Position-Specific Evaluation`
- `## 2.6 Mobile-First Operations`
- `# 3. Research-Informed Evaluation Foundation`
- `## 3.2 Position-Specific Demands`
- `## 3.4 Small-Sided Games and Scrimmage Evaluation`
- `# 7. User Roles and Permissions`
- `## 7.2 Permission Philosophy`
- `## 7.3 Permission Matrix`
- `# 9. Football Position Model`
- `## 9.1 Position Hierarchy`
- `## 9.3 Position Trial Status`
- `# 10. Evaluation Modes`
- `## 10.2 Position Trial Mode`
- `## 10.8 Fixed Position Development Mode`
- `# 12. Evaluation Form Design`
- `# 13. Position KPI Matrix`
- `# 14. Scoring System`
- `## 14.2 Position Fit Formula`
- `# 15. Position Trial Engine`
- `# 16. Fixed Position Development`
- `## 16.1 Fixing a Player in a Position`
- `## 16.2 Fixed Position Baseline`
- `# 17. Training Session Design`
- `## 17.1 Session Types`
- `## 17.2 Session Lifecycle`
- `## 17.3 Session Fields`
- `## 17.4 Session Closing`
- `# 18. Substitution and Multi-Position Tracking`
- `## 18.4 Evaluation Rule`
- `# 19. Reports`
- `## 19.1 Report Center`
- `## 19.2 Player Report`
- `## 19.3 Position Trial Report`
- `## 19.4 Team Report`
- `## 19.5 Parent-Friendly Report`
- `## 19.6 Management Report`
- `## 19.7 Report Export Formats`
- `## 20.2 QR Security`
- `# 22. Offline Mode and Sync`
- `## 22.1 Why Offline Matters`
- `## 22.2 Offline Strategy`
- `### Permission`
- `### RolePermission`
- `### Position`
- `### PositionRole`
- `### PositionProfile`
- `### Session`
- `### SessionPlayer`
- `### PositionTrial`
- `### Evaluation`
- `### EvaluationMetricValue`
- `### FixedPosition`
- `# 25. API Design`
- `## 25.1 API Style`
- `## 25.2 API Endpoint Groups`
- `### Sessions`
- `### Position Trials`
- `### Evaluations`
- `# 26. Security`
- `## 26.1 Security Principles`
- `## 26.3 Mobile Security`
- `## 26.4 Backend Security`
- `# 30. Dashboard Screens`


# 29. Entity Field-Level Blueprint


## Player

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| BranchId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PlayerCode | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| FirstName | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| LastName | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| DisplayName | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| DateOfBirth | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Gender | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| DominantFoot | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PreferredPositions | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| HeightCm optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| WeightKg optional/restricted | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Status | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| JoinedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PrimarySquadId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| NotesVisibilityPolicy | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CreatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| UpdatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| RowVersion | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## GuardianRelationship

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PlayerId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ContactName | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Phone | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Email optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| RelationshipType | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| IsEmergencyContact | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| IsBillingContact | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CanReceiveFutureReports default false in MVP | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| NoLoginCreated flag | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CreatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| UpdatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## Squad

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| BranchId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| SeasonId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| AgeGroupId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Name | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Code | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Capacity | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PrimaryCoachId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| HeadCoachId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Status | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TrainingDays | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CreatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| UpdatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## TrainingSession

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| BranchId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| SquadId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| SessionType | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ScheduledStart | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ScheduledEnd | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ActualStart | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ActualEnd | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| LocationId optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Objective | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Status | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CreatedBy | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ClosedBy | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ClosureNotes | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CreatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| UpdatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## SessionAttendance

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| SessionId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PlayerId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Status | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Reason | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| MarkedBy | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| MarkedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| SourceDeviceId optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CreatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| UpdatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## Evaluation

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| SessionId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PlayerId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| EvaluatorId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Mode | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| FormTemplateId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| FormVersion | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PositionId optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| RoleStyleId optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PlayerSegmentId optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| OverallScore optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Confidence | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ContextFlags | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| VisibilityLevel | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| SubmittedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ClientCreatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| DeviceId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| SyncEnvelopeId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## EvaluationMetricValue

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| EvaluationId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| MetricDefinitionId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ValueNumber optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ValueText optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ValueBoolean optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ValueOption optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Confidence | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Note | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| IsNotApplicable | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CreatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## MetricDefinition

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId nullable for system/global | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| SportId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Code | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Name | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Category | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ValueType | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ScaleMin | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ScaleMax | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| DefaultWeight | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| SourceCategory | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| VisibilityLevel | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| IsSystemProtected | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Status | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Version | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## PositionTrial

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PlayerId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TargetPositionId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TargetRoleStyleId optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| StartedBy | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| StartedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Status | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| RequiredSessions | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CompletedSessions | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| EvidenceCompleteness | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CurrentFitScore | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CurrentConfidence | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| LastReviewedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| DecisionReason | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CreatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| UpdatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## PositionFitScore

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PositionTrialId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Score | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Confidence | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| EvidenceCount | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PositiveFactorsJson | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| NegativeFactorsJson | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| MissingEvidenceJson | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| FormulaVersion | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| GeneratedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ReviewedBy optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## FixedPositionBaseline

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PlayerId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PositionId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| RoleStyleId optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ApprovedBy | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ApprovedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| BaselineScore | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| BaselineMetricsJson | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ReviewCadenceDays | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Status | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Reason | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## DevelopmentPlan

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PlayerId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PositionId optional | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Title | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| FocusAreas | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| OwnerCoachId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Status | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| StartDate | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ReviewDate | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| VisibilityLevel | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CreatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| UpdatedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

## OfflineSyncEnvelope

| Field | MVP Rule |
| --- | --- |
| Id | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| TenantId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| DeviceId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| CoachId | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ClientSequence | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| IdempotencyKey | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PayloadType | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| PayloadVersion | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| Status | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ReceivedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ProcessedAt | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ErrorCode | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ErrorMessage | Required/optional according to domain validation; tenant-scoped and audited where applicable. |
| ServerAckVersion | Required/optional according to domain validation; tenant-scoped and audited where applicable. |

# 30. API Contract Detail


## Players API

| Endpoint | Requirements |
| --- | --- |
| GET /sports/players | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/players | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/players/{id} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| PUT /sports/players/{id} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/players/{id}/archive | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/players/{id}/assign-squad | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

## Guardian API

| Endpoint | Requirements |
| --- | --- |
| POST /sports/players/{id}/guardians | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| PUT /sports/players/{id}/guardians/{guardianId} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| DELETE /sports/players/{id}/guardians/{guardianId} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

## Squads API

| Endpoint | Requirements |
| --- | --- |
| GET /sports/squads | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/squads | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| PUT /sports/squads/{id} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/squads/{id}/players | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| DELETE /sports/squads/{id}/players/{playerId} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

## Sessions API

| Endpoint | Requirements |
| --- | --- |
| GET /sports/sessions | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/sessions | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/sessions/{id}/start | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/sessions/{id}/close | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/sessions/{id}/roster | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

## Attendance API

| Endpoint | Requirements |
| --- | --- |
| POST /sports/sessions/{id}/attendance/bulk | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/sessions/{id}/attendance | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

## Evaluation API

| Endpoint | Requirements |
| --- | --- |
| POST /sports/evaluations/quick | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/evaluations/detailed | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/players/{id}/evaluations | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/evaluations/{id} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

## Position Trial API

| Endpoint | Requirements |
| --- | --- |
| POST /sports/players/{id}/position-trials | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/position-trials | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/position-trials/{id} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/position-trials/{id}/review | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/position-trials/{id}/fix-position | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/position-trials/{id}/extend | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/position-trials/{id}/reject | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

## Development Plan API

| Endpoint | Requirements |
| --- | --- |
| POST /sports/players/{id}/development-plans | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| PUT /sports/development-plans/{id} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/development-plans/{id}/tasks | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/development-plans/{id}/review | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

## Reports API

| Endpoint | Requirements |
| --- | --- |
| GET /sports/reports/player/{playerId} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/reports/position-trial/{trialId} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/reports/squad/{squadId} | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/reports/export | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

## Sync API

| Endpoint | Requirements |
| --- | --- |
| POST /sports/mobile/bootstrap | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/mobile/sync/push | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/mobile/sync/pull | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/mobile/sync/ack | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

## Finance Manual API

| Endpoint | Requirements |
| --- | --- |
| POST /sports/finance/manual-payments | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| GET /sports/finance/manual-payments | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/finance/activate | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |
| POST /sports/finance/deactivate | Tenant-scoped, permission-gated, audited if mutation, returns Result<T>, supports encrypted/public IDs if SCRIPE standard requires. |

# 31. Detailed User Story Catalogue


## Academy Setup

### ST-001 — As an owner, I can activate a football academy tenant so that my academy has a configured workspace.

| Field | Content |
| --- | --- |
| Story | As an owner, I can activate a football academy tenant so that my academy has a configured workspace. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-002 — As an admin, I can configure branches so that players and squads are organized by location.

| Field | Content |
| --- | --- |
| Story | As an admin, I can configure branches so that players and squads are organized by location. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-003 — As a director, I can configure age groups so that squads follow academy structure.

| Field | Content |
| --- | --- |
| Story | As a director, I can configure age groups so that squads follow academy structure. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-004 — As an owner, I can set scoring governance policies so that position decisions follow academy rules.

| Field | Content |
| --- | --- |
| Story | As an owner, I can set scoring governance policies so that position decisions follow academy rules. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

## Coach and Staff

### ST-005 — As a director, I can create coach profiles linked to staff members.

| Field | Content |
| --- | --- |
| Story | As a director, I can create coach profiles linked to staff members. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-006 — As a director, I can assign coaches to squads and branches.

| Field | Content |
| --- | --- |
| Story | As a director, I can assign coaches to squads and branches. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-007 — As a head coach, I can see which coaches have incomplete sessions.

| Field | Content |
| --- | --- |
| Story | As a head coach, I can see which coaches have incomplete sessions. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-008 — As an owner, I can disable a coach without losing historical evaluations.

| Field | Content |
| --- | --- |
| Story | As an owner, I can disable a coach without losing historical evaluations. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

## Player Registry

### ST-009 — As an admin, I can create a player profile.

| Field | Content |
| --- | --- |
| Story | As an admin, I can create a player profile. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-010 — As an admin, I can link guardian data without creating login accounts.

| Field | Content |
| --- | --- |
| Story | As an admin, I can link guardian data without creating login accounts. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-011 — As a coach, I can view assigned player profiles.

| Field | Content |
| --- | --- |
| Story | As a coach, I can view assigned player profiles. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-012 — As a director, I can move a player between squads with history.

| Field | Content |
| --- | --- |
| Story | As a director, I can move a player between squads with history. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

## Sessions and Attendance

### ST-013 — As a head coach, I can create training sessions for squads.

| Field | Content |
| --- | --- |
| Story | As a head coach, I can create training sessions for squads. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-014 — As a coach, I can open today’s session in the Flutter app.

| Field | Content |
| --- | --- |
| Story | As a coach, I can open today’s session in the Flutter app. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-015 — As a coach, I can mark attendance offline.

| Field | Content |
| --- | --- |
| Story | As a coach, I can mark attendance offline. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-016 — As a director, I can view attendance trends.

| Field | Content |
| --- | --- |
| Story | As a director, I can view attendance trends. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

## Evaluations

### ST-017 — As a coach, I can submit a quick evaluation in a few taps.

| Field | Content |
| --- | --- |
| Story | As a coach, I can submit a quick evaluation in a few taps. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-018 — As a coach, I can submit a detailed position-specific rubric.

| Field | Content |
| --- | --- |
| Story | As a coach, I can submit a detailed position-specific rubric. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-019 — As a fitness trainer, I can submit physical/gym metrics.

| Field | Content |
| --- | --- |
| Story | As a fitness trainer, I can submit physical/gym metrics. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-020 — As a head coach, I can review evaluations by coach/player/session.

| Field | Content |
| --- | --- |
| Story | As a head coach, I can review evaluations by coach/player/session. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

## Position Trials

### ST-021 — As a coach, I can start a player position trial.

| Field | Content |
| --- | --- |
| Story | As a coach, I can start a player position trial. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-022 — As a coach, I can add evidence across multiple sessions.

| Field | Content |
| --- | --- |
| Story | As a coach, I can add evidence across multiple sessions. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-023 — As a head coach, I can review fit score and confidence.

| Field | Content |
| --- | --- |
| Story | As a head coach, I can review fit score and confidence. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-024 — As a head coach, I can fix position, extend trial, reject, or suggest alternative with reason.

| Field | Content |
| --- | --- |
| Story | As a head coach, I can fix position, extend trial, reject, or suggest alternative with reason. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

## Fixed Position Development

### ST-025 — As a head coach, I can create a fixed position baseline.

| Field | Content |
| --- | --- |
| Story | As a head coach, I can create a fixed position baseline. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-026 — As a coach, I can evaluate the player against fixed-position goals.

| Field | Content |
| --- | --- |
| Story | As a coach, I can evaluate the player against fixed-position goals. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-027 — As a coach, I can create development tasks.

| Field | Content |
| --- | --- |
| Story | As a coach, I can create development tasks. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-028 — As a director, I can track progress against development plan.

| Field | Content |
| --- | --- |
| Story | As a director, I can track progress against development plan. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

## Reports and Analytics

### ST-029 — As an owner, I can view academy command center.

| Field | Content |
| --- | --- |
| Story | As an owner, I can view academy command center. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-030 — As a director, I can view squad development dashboard.

| Field | Content |
| --- | --- |
| Story | As a director, I can view squad development dashboard. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-031 — As a head coach, I can export position trial report with permission.

| Field | Content |
| --- | --- |
| Story | As a head coach, I can export position trial report with permission. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-032 — As an owner, I can see coach activity indicators.

| Field | Content |
| --- | --- |
| Story | As an owner, I can see coach activity indicators. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

## Finance Manual

### ST-033 — As an owner, I can record manual payments.

| Field | Content |
| --- | --- |
| Story | As an owner, I can record manual payments. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-034 — As an owner, I can activate/deactivate academy subscription manually.

| Field | Content |
| --- | --- |
| Story | As an owner, I can activate/deactivate academy subscription manually. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-035 — As an admin, I can view manual payment history if permitted.

| Field | Content |
| --- | --- |
| Story | As an admin, I can view manual payment history if permitted. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-036 — As a system, I audit every manual activation.

| Field | Content |
| --- | --- |
| Story | As a system, I audit every manual activation. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

## Offline Sync

### ST-037 — As a coach, I can work offline.

| Field | Content |
| --- | --- |
| Story | As a coach, I can work offline. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-038 — As a coach, I can see pending sync items.

| Field | Content |
| --- | --- |
| Story | As a coach, I can see pending sync items. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-039 — As a system, I process duplicate sync envelopes idempotently.

| Field | Content |
| --- | --- |
| Story | As a system, I process duplicate sync envelopes idempotently. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-040 — As a coach, I can resolve sync conflicts with clear messages.

| Field | Content |
| --- | --- |
| Story | As a coach, I can resolve sync conflicts with clear messages. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

## Security and Privacy

### ST-041 — As a system, I prevent cross-tenant data access.

| Field | Content |
| --- | --- |
| Story | As a system, I prevent cross-tenant data access. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-042 — As a system, I mask sensitive wellness/medical fields.

| Field | Content |
| --- | --- |
| Story | As a system, I mask sensitive wellness/medical fields. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-043 — As a system, I require permissions for report export.

| Field | Content |
| --- | --- |
| Story | As a system, I require permissions for report export. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |
### ST-044 — As an owner, I can review audit logs for position decisions.

| Field | Content |
| --- | --- |
| Story | As an owner, I can review audit logs for position decisions. |
| Acceptance criteria | Given the user has the correct tenant scope and permission, when they perform the action, then data is stored correctly, audit/analytics events are emitted where applicable, and unauthorized users cannot perform or view the action. |
| Backend | CQRS command/query, validation, repository, tenant scope, tests. |
| Frontend/Mobile | Appropriate web or Flutter screen/viewmodel, loading/empty/error states. |
| Security | Permission key enforced server-side; field visibility checked if sensitive. |
| Analytics | Emit event or dashboard metric if relevant. |
| DoD | Build/test/localization/docs pass. |

# 32. Sprint Plan Proposal

| Sprint | Goal |
| --- | --- |
| Sprint 0 | Architecture lock, market validation synthesis, final MVP backlog, UX flows, data model review, mobile offline architecture spike |
| Sprint 1 | Sports Core skeleton, tenant/branch/squad/player base, permissions, admin shell |
| Sprint 2 | Coach/staff profiles, squad assignment, player registry, guardian data only |
| Sprint 3 | Session planning, attendance backend/web, Flutter bootstrap/auth/local DB |
| Sprint 4 | Flutter today/session/roster/attendance offline queue |
| Sprint 5 | Metric definitions, form templates, quick evaluation |
| Sprint 6 | Detailed evaluation, football position model, role styles |
| Sprint 7 | Position Trial Engine state machine and evidence aggregation |
| Sprint 8 | Head coach review, fixed position baseline, development plan |
| Sprint 9 | Analytics dashboards and internal reports |
| Sprint 10 | Manual finance activation, audit hardening, sensitive fields |
| Sprint 11 | End-to-end QA, performance, pilot seed data, release packaging |

# 33. Pilot Implementation Checklist

- [ ] Select pilot academy
- [ ] Create tenant
- [ ] Configure branches
- [ ] Import coaches
- [ ] Import players
- [ ] Import squads
- [ ] Configure age groups
- [ ] Configure initial football forms
- [ ] Train owner/director
- [ ] Train head coach
- [ ] Train coaches on Flutter app
- [ ] Run first session in supervised mode
- [ ] Review sync logs
- [ ] Review position trial board
- [ ] Generate management report
- [ ] Collect feedback
- [ ] Decide paid beta continuation


# 34. MVP Final Non-Negotiables

- Coach app works offline
- No parent/player portal accidentally appears
- Guardian records do not become user identities
- Position trial minimum evidence rule enforced
- Manual override requires reason and audit
- Published form versions immutable
- Sensitive fields permission-gated
- Tenant isolation tested
- Flutter UX is faster than spreadsheet/notebook for core actions
- Reports are internal only in MVP
- Manual finance works without payment gateway
- No FIFA-certified copy appears anywhere
