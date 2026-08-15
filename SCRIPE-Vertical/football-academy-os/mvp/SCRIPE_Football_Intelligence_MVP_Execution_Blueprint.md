# SCRIPE Football Intelligence — MVP Execution Blueprint

> **Document class:** Specialized Release 1 execution authority
> **Product:** SCRIPE Football Intelligence
> **Parent authorities:** SCRIPE Ultimate Master Blueprint; SCRIPE Sports Operations OS — Release 1 Master Execution Blueprint; SCRIPE Multi-Sport Academy Operations — MVP Execution Blueprint
> **Status:** Canonical execution reference for the football-specific intelligence pack
> **Rule:** This document never owns generic academy administration, enrollment, fees, generic attendance, facility booking, identity, staff employment, or tenant billing.

## 0. Executive Decision

SCRIPE Football Intelligence is a specialized intelligence pack layered on top of the sport-neutral Academy Operations and Sports Core capabilities. It converts repeated football observations into explainable position evidence, coach-reviewed decisions, fixed-position baselines, development plans, and longitudinal reports. It must remain useful when automation is unavailable and must never replace accountable coaching judgment.

```text
SCRIPE Platform Foundation
    ↓
Multi-Sport Academy Operations + Sports Core
    ↓
SCRIPE Football Intelligence Pack
    ├── Football taxonomy
    ├── Formation and pitch context
    ├── Observation and evaluation
    ├── Position Trial
    ├── Position Fit evidence
    ├── Fixed Position Development
    ├── Football reporting
    └── Flutter Coach App football workflows
```

## 1. Authority and Conflict Resolution

| Priority | Authority | Controls |
|---|---|---|
| 1 | SCRIPE Ultimate Master Blueprint | Platform identity, module boundaries, tenancy, security and long-term architecture |
| 2 | Release 1 Master Execution Blueprint | Mandatory release outcomes, release scope and go/no-go gates |
| 3 | Multi-Sport Academy Operations Blueprint | Athletes, programs, groups, sessions, attendance and generic assessments |
| 4 | This document | Football-only entities, workflows, scoring, mobile UX and acceptance |
| 5 | Historical football files | Reference material only where not superseded |

When a historical file says “Football Academy OS” owns generic academy operations, this document supersedes that interpretation. Football Intelligence consumes academy data; it does not absorb the academy bounded context.

## 2. Product Promise and Non-Negotiables

- Repeated observation over one-day judgment.
- Position-specific evidence without pretending the score is objective truth.
- Coach authority, review, rationale and override are explicit and auditable.
- Every derived score is explainable through its evidence, weights, context, recency and completeness.
- Offline-first field operation is mandatory for the Flutter coach experience.
- Football terms never leak into the sport-neutral Academy core.
- Youth data, sensitive notes and internal judgments are protected by purpose, role and roster scope.
- No AI-generated recommendation is required for Release 1; deterministic and reviewable rules are the default.
- No public player ranking, scouting marketplace or parent-facing raw evaluation is part of the mandatory MVP.
- No direct cross-module database navigation; references, contracts, events and read models only.

## 3. MVP Scope Matrix

| Capability | MVP status | Notes |
|---|---|---|
| Football position taxonomy | Mandatory | Position families, positions and configurable role styles |
| Formation library | Mandatory | Seeded formations plus tenant-configurable variants |
| Pitch zones and placement | Mandatory | Interactive pitch context and player segments |
| Football metric library | Mandatory | Universal and position-specific metrics with versioning |
| Evaluation templates | Mandatory | Quick and detailed templates; immutable published versions |
| Observation capture | Mandatory | Session-based, player-based and segment-based evidence |
| Position Trial | Mandatory | Evidence-building state machine and review workflow |
| Position Fit snapshot | Mandatory | Explainable snapshot; never a hidden mutable number |
| Fixed-position baseline | Mandatory | Approved baseline after review |
| Development plan | Mandatory | Goals, actions, reviews and progress evidence |
| Flutter Coach App | Mandatory | Offline attendance integration, pitch, evaluations and sync queue |
| Internal reports | Mandatory | Player, trial, group, coach and management reports |
| Video analysis | Deferred | Architecture-ready references only |
| Wearables | Deferred | Integration contracts only |
| Computer vision | Deferred | No release dependency |
| AI recommendation | Deferred | No autonomous decisions |
| Public scouting marketplace | Deferred | Separate future bounded context |
| Parent portal raw evaluations | Deferred | Only future curated sharing |
| Medical diagnosis | Prohibited | Not a football intelligence responsibility |

## 4. Personas and Jobs to Be Done

| Persona | Primary job |
|---|---|
| Academy Owner / Director | See whether coaching operations are producing consistent, reviewable player development evidence without reading every form. |
| Technical Director | Define football philosophy, metric weights, position profiles, trial standards and review governance. |
| Head Coach | Review evidence, challenge weak conclusions, approve or extend trials, and manage fixed-position development. |
| Coach | Capture attendance context, place players on the pitch, record observations quickly, work offline and synchronize safely. |
| Performance Analyst | Inspect trends, completeness, context coverage, consistency and metric distributions. |
| Safeguarding / Compliance Officer | Control sensitive fields, investigate access, and enforce youth-data policies. |
| System Administrator | Configure pack entitlement, roles, permissions, devices, templates and integrations. |
| Athlete | Is evaluated fairly across repeated contexts and receives actionable development direction through approved channels. |
| Guardian | May receive curated progress communication later, but does not see unrestricted internal scouting notes in MVP. |

## 5. Bounded Context and Ownership

| Owner | Owns |
|---|---|
| Academy Operations | AthleteProfile, enrollment, training group, generic session, attendance, guardians, fees |
| Sports Core | Sport, discipline, sport participation, generic assessment contracts |
| Football Intelligence | FootballProfile, positions, formations, pitch zones, football metrics, observations, trials, fit snapshots, baselines |
| HRMS | StaffMember, employment, staff availability, certifications |
| Identity | Login account, roles, permissions, tenant membership and sessions |
| WorkManagement | Generic work items, comments, mentions and follow-ups |
| Media | Raw files and signed access |
| Documents | Business document lifecycle and approved exports |
| Analytics | Read models, dashboards and permission-aware aggregates |
| Communication | Delivery of approved notifications and reports |
| Compliance | Audit, retention, consent, subject rights and sensitive-data policies |

Forbidden ownership shortcuts: Football Intelligence must not create duplicate Athlete, Coach, Session, Attendance, User, StaffMember, Guardian, Invoice or Reservation entities.

## 6. Canonical Terminology

| Term | Meaning |
|---|---|
| Athlete | The sport-neutral participant record owned by Academy Operations. |
| Football Profile | Football-specific attributes linked to one athlete and one tenant. |
| Position Family | Broad grouping such as Goalkeeper, Defender, Midfielder, Forward. |
| Football Position | Configured position such as Center Back or Right Winger. |
| Role Style | Optional tactical interpretation such as Inverted Winger or Ball-Playing Center Back. |
| Formation | Named structural arrangement with positions and pitch coordinates. |
| Pitch Zone | Configurable football field area used as evidence context. |
| Player Segment | Dated/time-bounded assignment of an athlete to position, role and zone during a session. |
| Observation | Atomic coach evidence captured in a known context. |
| Evaluation | A structured collection of metric values and notes using a versioned template. |
| Position Trial | A governed evidence-building process for one athlete and candidate position. |
| Fit Snapshot | Immutable calculation output at a point in time with explainability data. |
| Fixed Position Baseline | Approved reference point for development after review. |
| Development Plan | Goal-and-action plan owned by the sports development process. |
| Confidence | Evidence sufficiency indicator, not certainty or truth. |

## 7. Domain Model Overview

| Aggregate / Entity | Purpose |
|---|---|
| FootballProfile | Football-specific athlete configuration and dominant-foot context |
| PositionFamily | Top-level position grouping |
| FootballPosition | Tenant/system position definition |
| FootballRoleStyle | Optional tactical style under a position |
| Formation | Versioned formation definition |
| FormationSlot | Position/role/coordinate inside a formation |
| PitchLayout | Pitch dimensions, orientation and visual configuration |
| PitchZone | Named polygon/region and semantic tags |
| PlayerSegment | Session interval with assigned position, role, zone and formation slot |
| FootballMetricDefinition | Versioned metric semantics and scale |
| PositionMetricWeightProfile | Metric weight configuration per position/context |
| FootballEvaluationTemplate | Draft/published/archived template |
| FootballEvaluationTemplateVersion | Immutable published form schema |
| FootballObservation | Atomic evidence with context and evaluator |
| FootballEvaluation | Evaluation header and review state |
| FootballEvaluationMetricValue | Typed value with confidence and evidence link |
| PositionTrial | Candidate position evidence process |
| PositionTrialRequirement | Required sessions, contexts, evaluators and recency |
| PositionTrialEvidenceLink | Links observations/evaluations to a trial |
| PositionFitSnapshot | Immutable score and explainability payload |
| PositionTrialReview | Head-coach decision and rationale |
| FixedPositionBaseline | Approved position and initial metric baseline |
| FootballDevelopmentPlan | Position-aware development plan |
| FootballDevelopmentGoal | Metric/behavior goal with target and horizon |
| FootballDevelopmentReview | Periodic review and decision |
| CoachDeviceRegistration | Authorized Flutter device metadata |
| OfflineSyncEnvelope | Idempotent unit of offline work |
| SyncConflict | Conflict record requiring deterministic or human resolution |
| FootballReportDefinition | Internal report configuration |
| FootballReportSnapshot | Immutable generated report metadata |

## 8. Aggregate Boundaries and Invariants

### FootballProfile Aggregate

- Exactly one active FootballProfile per TenantId + AthleteId.
- Dominant foot is optional and must never be inferred from a single observation.
- Profile status cannot activate when linked athlete is not active for football participation.
- Profile references AthleteId only; no cross-module navigation property.
- Profile merge follows Academy duplicate-resolution outcome and preserves historical IDs.

### Football Taxonomy Aggregate

- System positions may be seeded; tenants may extend labels and role styles without mutating immutable system codes.
- Position codes are unique per tenant scope and version.
- Archived positions remain resolvable by historical evaluations.
- Role style belongs to exactly one position version.
- Position hierarchy cannot contain cycles.

### Formation Aggregate

- Published formation versions are immutable.
- Every slot references a valid position available in the same tenant/system scope.
- Slot coordinates are normalized and remain inside pitch bounds.
- A formation may contain repeated positions, but slot IDs remain unique.
- Historical session segments keep the formation version used at capture time.

### Evaluation Template Aggregate

- Published versions are immutable and independently addressable.
- Metric definitions are referenced by stable IDs and versions.
- Required fields cannot be silently removed from an active trial requirement.
- Template publication validates scale compatibility and field-level permissions.
- Archived templates remain readable for historical evaluations.

### Football Evaluation Aggregate

- An evaluation belongs to one athlete, one tenant and one known context.
- Every metric value records evaluator, timestamp, scale and template version.
- Submitted evaluations are immutable except through an audited correction workflow.
- No evaluator may sign a review using an expired or unauthorized tenant context.
- Deleting a session never hard-deletes evaluation evidence.

### Position Trial Aggregate

- Only one active trial per athlete and exact candidate-position configuration unless explicitly allowed by policy.
- A trial cannot become ReadyForReview until minimum evidence rules are met or an authorized override is recorded.
- Fit snapshots are append-only and never overwritten.
- Final decision requires authorized reviewer and rationale.
- Fixed decision creates a baseline through an idempotent orchestration command.
- Reopening a concluded trial requires a new review record and reason.

### Fixed Position Baseline Aggregate

- Baseline is immutable after approval; changes create a new baseline version.
- Baseline references the exact fit snapshot and review decision used.
- Only one current baseline per athlete and primary position.
- Historical baselines remain reportable.
- Baseline never deletes the alternative-position evidence.

### Offline Sync Aggregate

- Every client mutation has a globally unique operation ID.
- Server processing is idempotent.
- Envelope ownership is bound to tenant, actor, device and schema version.
- Conflicts are not silently discarded.
- Sensitive payloads are encrypted at rest on device and purged according to policy.

## 9. Football Taxonomy

| Code | Position | Family | Default interpretation |
|---|---|---|---|
| GK | Goalkeeper | Goalkeeper | Goalkeeper |
| CB | Center Back | Defender | Central defensive line |
| FB | Fullback | Defender | Wide defensive channel |
| WB | Wingback | Defender | Wide high-volume channel |
| DM | Defensive Midfielder | Midfielder | Screening and circulation |
| CM | Central Midfielder | Midfielder | Central progression and control |
| AM | Attacking Midfielder | Midfielder | Between-lines creation |
| WG | Winger | Forward | Wide attacking channel |
| ST | Striker | Forward | Central finishing and link play |

These are seed defaults, not a hard-coded universal football ontology. Tenants may configure names, sides, age-specific variants and tactical role styles while preserving stable system identifiers for analytics and migration.

### 9.1 Role Style Examples

| Position | Configurable examples |
|---|---|
| Center Back | Ball-playing CB, Stopper, Covering CB, Wide CB |
| Fullback/Wingback | Overlapping FB, Inverted FB, Defensive FB, Attacking WB |
| Defensive Midfielder | Anchor, Regista, Ball-winning DM, Half-back |
| Central Midfielder | Box-to-box, Deep playmaker, Controller, Mezzala |
| Attacking Midfielder | Classic 10, Shadow striker, Advanced playmaker |
| Winger | Touchline winger, Inverted winger, Inside forward, Wide playmaker |
| Striker | Poacher, Target forward, Pressing forward, False nine |

## 10. Metric Library Architecture

A metric is a governed definition, not merely a label in a form. Every metric must declare its semantic meaning, scale, direction, allowed contexts, evidence expectations, sensitivity, version, localization and reportability.

| Field | Requirement |
|---|---|
| Code | Stable machine code |
| Name | Localized display name |
| Category | Technical, Tactical, Physical, Mental/Behavioral, Goalkeeper or position-specific |
| Description | Observable behavior definition |
| ScaleType | Ordinal, numeric, boolean, event count or duration |
| ScaleMin/Max | Allowed range |
| HigherIsBetter | Direction for normalized scoring |
| EvidenceGuidance | What the evaluator should observe |
| AllowedContexts | Training, scrimmage, match, gym or review |
| Sensitive | Whether field requires elevated permission |
| Version | Immutable published version |
| Status | Draft, Published, Archived |

### Universal Technical

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | First touch | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Short passing | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Long passing | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Ball carrying | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Dribbling | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Weak-foot use | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Shooting technique | Observe in at least two relevant contexts before high-confidence use. |

### Universal Tactical

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | Scanning | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Positioning | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Decision speed | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Support angle | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Space recognition | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Pressing response | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Transition reaction | Observe in at least two relevant contexts before high-confidence use. |

### Universal Physical

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | Acceleration | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Top speed | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Agility | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Balance | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Stamina | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Strength | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Repeat effort | Observe in at least two relevant contexts before high-confidence use. |

### Universal Mental / Behavioral

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | Concentration | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Coachability | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Resilience | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Discipline | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Communication | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Competitive response | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Team responsibility | Observe in at least two relevant contexts before high-confidence use. |

### Goalkeeper

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | Handling | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Shot stopping | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Set position | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Distribution | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Cross claiming | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Sweeping | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Box command | Observe in at least two relevant contexts before high-confidence use. |

### Center Back

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | Aerial duel | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Defensive line control | Observe in at least two relevant contexts before high-confidence use. |
| 3 | 1v1 defending | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Covering | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Progressive passing | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Pressure resistance | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Box defending | Observe in at least two relevant contexts before high-confidence use. |

### Fullback / Wingback

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | Overlap timing | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Crossing | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Recovery run | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Wide 1v1 defending | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Channel awareness | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Underlap decision | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Transition volume | Observe in at least two relevant contexts before high-confidence use. |

### Defensive Midfielder

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | Screening | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Interception | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Ball circulation | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Press resistance | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Cover shadow | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Defensive transition | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Tempo protection | Observe in at least two relevant contexts before high-confidence use. |

### Central Midfielder

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | Tempo control | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Passing range | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Support triangles | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Progressive receiving | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Late runs | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Counterpress reaction | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Game orientation | Observe in at least two relevant contexts before high-confidence use. |

### Attacking Midfielder

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | Between-lines movement | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Final pass | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Chance creation | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Turning under pressure | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Combination play | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Box arrival | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Creative risk control | Observe in at least two relevant contexts before high-confidence use. |

### Winger

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | 1v1 attack | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Cross/cutback | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Inside/outside decision | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Off-ball width | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Back-post movement | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Counterpress | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Final-third execution | Observe in at least two relevant contexts before high-confidence use. |

### Striker

| # | Metric | Minimum evidence guidance |
|---|---|---|
| 1 | Finishing | Observe in at least two relevant contexts before high-confidence use. |
| 2 | Box movement | Observe in at least two relevant contexts before high-confidence use. |
| 3 | Hold-up play | Observe in at least two relevant contexts before high-confidence use. |
| 4 | Link play | Observe in at least two relevant contexts before high-confidence use. |
| 5 | Pressing trigger | Observe in at least two relevant contexts before high-confidence use. |
| 6 | Running behind | Observe in at least two relevant contexts before high-confidence use. |
| 7 | Aerial attack | Observe in at least two relevant contexts before high-confidence use. |

## 11. Evaluation Modes

| Mode | Purpose |
|---|---|
| Quick Evaluation | Fast capture during or immediately after a session; minimal fields and optional notes. |
| Detailed Evaluation | Template-driven multi-category evaluation with evidence and context. |
| Position Trial Mode | Captures candidate-position evidence tied to trial requirements. |
| Scrimmage / Match Mode | Segment-based position and event context across game periods. |
| General Training Mode | Drill and session observations not limited to one candidate position. |
| Physical / Gym Mode | Non-medical physical-performance observations and exercise context. |
| Mental / Behavioral Mode | Restricted behavioral observations with stronger field security. |
| Fixed Position Development Mode | Progress relative to an approved baseline and active goals. |

## 12. Evaluation Form Engine

- Templates are tenant-scoped or system-seeded and can be localized.
- A draft may change; a published version is immutable.
- Fields support metric value, text, note, boolean, event count, duration, select, multiselect and evidence attachment reference.
- Visibility can depend on permission, role, evaluation mode, position, age group and previous answer.
- Validation is server-authoritative; mobile performs equivalent local validation for usability.
- Sensitive notes are separate fields, not embedded inside unrestricted JSON.
- Every submitted value includes schema version and client operation ID.
- Corrections create an audit record and preserve the original submission.

### 12.1 Required Template Metadata

| Property | Rule |
|---|---|
| TemplateCode | Unique per tenant scope |
| Name | Localized |
| Mode | One evaluation mode |
| ApplicablePositions | Zero or more position versions |
| ApplicableContexts | Training, scrimmage, match, gym or review |
| MinimumRole | Required evaluator role/capability |
| Fields | Ordered versioned schema |
| ScoringPolicy | Optional reference; no hidden formula |
| Status | Draft, Published, Archived |
| EffectiveFrom/To | Controls new use only; historical data remains readable |

## 13. Observation and Evidence Model

The atomic evidence unit is FootballObservation. An observation may exist alone, inside an evaluation, or as evidence attached to a Position Trial. This allows quick field capture without forcing coaches to complete a large form during training.

| Evidence context | Required dimensions |
|---|---|
| Session observation | SessionId, AthleteId, evaluator, timestamp, sport participation and tenant |
| Segment observation | PlayerSegmentId, formation version, position, role, start/end minute |
| Drill observation | SessionId, drill/reference code, metric and context |
| Scrimmage observation | Period, opposition context, position segment and game state if captured |
| Video reference | Deferred file/timecode reference only; no automated analysis |
| Coach note | Field-security classification and visibility policy |
| Metric value | Metric version, scale, value, evaluator confidence and evidence note |

## 14. Interactive Pitch Builder

- Choose a published formation version or start from a blank pitch.
- Drag athletes from the assigned session roster to formation slots or free coordinates.
- Create and close player segments when position, role, side or formation changes.
- Support substitutions and temporary removal.
- Persist normalized coordinates independent of screen size.
- Prevent athletes outside the authorized session roster from being added.
- Allow offline edits and deterministic synchronization.
- Show unsynced, conflicted and server-confirmed states.
- Never use pitch placement as proof of attendance unless an explicit attendance command is submitted.

### 14.1 Pitch Builder State Model

```text
Empty
  → FormationSelected
  → RosterPlaced
  → LiveCapture
  → SegmentChanged*
  → SessionClosed

Any editable state
  → LocalPendingSync
  → Synced | Conflict | FailedRetryable | FailedPermanent
```

## 15. Player Segment Model

| Field | Meaning |
|---|---|
| SessionId | Academy-owned training session reference |
| AthleteId | Academy athlete reference |
| StartOffset | Time/minute relative to session start |
| EndOffset | Null while active |
| FormationVersionId | Exact formation used |
| FormationSlotId | Optional exact slot |
| PositionVersionId | Exact football position |
| RoleStyleVersionId | Optional role style |
| PitchZoneIds | Observed zones |
| Side | Left, center, right or custom |
| CreatedBy | Coach actor |
| SourceOperationId | Offline idempotency key |

Segments must not overlap for the same athlete unless the tenant explicitly enables a multi-role annotation mode. Closing a session closes any active segments through an audited server command.

## 16. Position Trial Lifecycle

```text
Draft
  → Active
  → EvidenceBuilding
  → ReadyForReview
      → Fixed
      → Extended → EvidenceBuilding
      → AlternativeSuggested → Draft/New Trial
      → Rejected
      → Cancelled

Active/EvidenceBuilding
  → Suspended
  → EvidenceBuilding | Cancelled
```

| State | Meaning |
|---|---|
| Draft | Candidate position selected; requirements not yet activated. |
| Active | Trial approved to start; evidence window open. |
| EvidenceBuilding | At least one evidence item captured. |
| ReadyForReview | Automated completeness policy passed or authorized override recorded. |
| Extended | Reviewer requests more evidence and sets revised requirements. |
| AlternativeSuggested | Reviewer recommends another position; no silent conversion. |
| Fixed | Candidate position approved and baseline created. |
| Rejected | Candidate position not approved for this trial window. |
| Suspended | Evidence capture paused with reason. |
| Cancelled | Administratively closed without a football conclusion. |

### 16.1 Trial Requirements

| Requirement | Examples |
|---|---|
| Minimum sessions | 3–8 depending on age and academy policy |
| Minimum distinct contexts | General training + scrimmage; configurable |
| Evaluator coverage | At least one or two authorized coaches |
| Recency window | Evidence within configured days |
| Metric coverage | Mandatory universal and position metrics |
| Segment duration | Minimum observed minutes at candidate position |
| Evidence completeness | Required notes or supporting context for low/high extremes |
| Review role | Head coach or technical director |
| Override policy | Permission + reason + audit event |

## 17. Scoring and Explainability

Scores assist review; they do not make final decisions. All calculations operate on immutable snapshots of metric values, weights and policies.

```text
NormalizedMetricValue = normalize(rawValue, metricScale, direction)
WeightedMetricScore = Σ(NormalizedMetricValue × EffectiveWeight) / Σ(EffectiveWeight)
EvidenceCompleteness = coveredRequirements / totalRequirements
ConsistencyScore = 1 - normalizedDispersion(recentComparableObservations)
TrendScore = boundedSlope(recentComparableScores)
RecencyFactor = decay(ageOfEvidence, configuredHalfLife)
EvaluatorCoverage = coveredRequiredEvaluatorGroups / requiredEvaluatorGroups

TrialConfidence = weightedComposite(
    EvidenceCompleteness,
    ConsistencyScore,
    EvaluatorCoverage,
    RecencyFactor,
    ContextCoverage
)

PositionFitScore = clamp(
    WeightedMetricScore × confidenceAdjustment(TrialConfidence) × contextPolicy,
    0,
    100
)
```

Exact weights and normalization policy are versioned configuration. The generated snapshot must store the policy version, input evidence IDs, excluded evidence with reasons, category contributions, confidence components and any override.

### 17.1 Scoring Guardrails

- Never compare scores created under incompatible metric or weight versions without a disclosed normalization policy.
- Never hide missing evidence by treating it as an average value.
- Never allow one extreme observation to dominate without the configured cap and review visibility.
- Never combine medical or sensitive wellness data into a football fit score.
- Never present confidence as probability of future success.
- Never publish raw rankings across athletes by default.
- Coach override does not mutate the computed value; it adds a separate reviewed decision layer.
- Every report displays evidence completeness and policy version.

## 18. Position Fit Snapshot Contract

| Field | Requirement |
|---|---|
| SnapshotId | Immutable GUID |
| TrialId | Owning trial |
| AthleteId | Referenced athlete |
| CandidatePositionVersionId | Exact position |
| PolicyVersionId | Exact scoring policy |
| CalculatedAt | UTC timestamp |
| MetricContributionJson | Structured typed payload |
| CategoryScores | Technical, tactical, physical, mental and position-specific |
| Completeness | 0–1 |
| Consistency | 0–1 or not enough data |
| Trend | Bounded indicator with insufficient-data state |
| ContextCoverage | Required vs observed contexts |
| EvaluatorCoverage | Required vs observed evaluators |
| ExcludedEvidence | IDs and reasons |
| RawFitScore | Calculated numeric value |
| DisplayBand | Configurable descriptive band |
| ReviewStatus | Unreviewed, reviewed, superseded |
| SupersedesSnapshotId | Optional lineage |

## 19. Head-Coach Review and Decision

| Step | Requirement |
|---|---|
| Open review | Load the latest snapshot, evidence completeness and evidence timeline. |
| Inspect evidence | Drill into metric values, sessions, segments, evaluators and notes. |
| Challenge anomalies | Mark suspect evidence or request correction without deleting it. |
| Compare alternatives | Optional side-by-side candidate positions using compatible policies. |
| Record decision | Fix, extend, reject, suspend or suggest alternative. |
| Record rationale | Mandatory structured reason and optional restricted note. |
| Create follow-up | Generate baseline/development plan or more-evidence tasks idempotently. |
| Notify approved recipients | Use Communication after policy checks. |

## 20. Fixed Position Baseline

- Created only from an approved Fixed review.
- Captures metric values, category scores, evidence window, position/role version and reviewer.
- Is immutable; a later baseline supersedes it.
- May define primary and secondary development positions without erasing trial history.
- Does not prevent coaches from evaluating other positions.
- Links to active development goals and review cadence.
- Requires permission to publish beyond internal technical staff.

## 21. Football Development Plan

| Component | MVP behavior |
|---|---|
| Plan header | Athlete, current baseline, target position, owner coach, dates and status |
| Goal | Metric/behavior target, rationale, target band and review date |
| Action | Training focus, responsibility, frequency and optional WorkItem reference |
| Evidence link | Observations/evaluations that support progress |
| Review | Periodic judgment with trend and next action |
| Status | Draft, Active, Paused, Completed, Cancelled |
| Visibility | Internal by default; curated sharing only through explicit export policy |

## 22. Flutter Coach App Architecture

| Layer | Responsibilities |
|---|---|
| Presentation | Today, session, roster, pitch, quick evaluation, detailed evaluation, trial, player mini profile, sync queue |
| Application | Use cases, local validation, orchestration and conflict presentation |
| Domain | Offline entities, operation commands, state rules and value objects |
| Data | SQLite/local store, encrypted secrets, API client, sync engine and mapper |
| Infrastructure | Device registration, connectivity, secure storage, telemetry and crash reporting |

### 22.1 Mandatory Mobile Screens

| Screen | Acceptance focus |
|---|---|
| Login and tenant context | Secure login, tenant selection, device registration and bootstrap status |
| Today | Assigned sessions, sync health, offline indicator and urgent warnings |
| Session detail | Roster, location, schedule, coach assignments and football actions |
| Roster and attendance | Consumes Academy attendance workflow; no duplicate attendance entity |
| Pitch builder | Formation, placement, substitution and segments |
| Quick evaluation | Few taps, recent athletes, configurable shortcuts |
| Detailed evaluation | Versioned form, autosave and validation |
| Position Trial | Requirements, evidence progress and candidate position context |
| Fixed development | Goals, recent progress and due reviews |
| Player mini profile | Authorized football summary and restrictions |
| Offline queue | Pending, syncing, failed and conflicted operations |
| Conflict detail | Human-readable difference and permitted resolution choices |

## 23. Offline Sync Protocol

```json
OfflineSyncEnvelope {
  operationId: UUID,
  tenantId: UUID,
  actorId: UUID,
  deviceId: UUID,
  aggregateType: string,
  aggregateId: UUID,
  operationType: string,
  clientSequence: long,
  baseVersion: string?,
  schemaVersion: int,
  capturedAtUtc: instant,
  payload: typed-json,
  attachmentRefs: UUID[],
  signature: string?
}
```

### 23.1 Sync Processing Rules

- Authenticate actor and device before accepting envelopes.
- Resolve tenant context server-side; never trust only the payload tenant ID.
- Reject unsupported schema versions with an actionable upgrade response.
- Deduplicate by OperationId before executing business logic.
- Validate permission and roster scope at server processing time.
- Apply optimistic concurrency using aggregate version where relevant.
- Return per-operation status; one bad operation must not hide the status of others.
- Preserve dependency order when one local operation references another local entity.
- Create SyncConflict for non-mergeable changes.
- Purge acknowledged sensitive payloads from local storage according to retention policy.

### 23.2 Conflict Policy

| Conflict | Default policy |
|---|---|
| Duplicate submission | Return previous successful result |
| Independent metric values | Append both when policy permits |
| Same metric/evaluator/context correction | Require explicit correction or reviewer merge |
| Segment overlap | Reject and show timeline conflict |
| Trial state changed on server | Do not replay stale transition; refresh and require review |
| Template version archived | Allow already-started draft only per policy; otherwise remap or block |
| Athlete removed from roster | Block new evidence unless authorized exception |
| Session closed | Allow queued evidence only within configured grace period and audit it |
| Permission revoked | Reject unsynced operation and purge inaccessible cached data |

## 24. Commands and Use Cases

### 24.1 CreateFootballProfile

| Dimension | Requirement |
|---|---|
| Intent | Execute the CreateFootballProfile business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.2 UpdateFootballProfile

| Dimension | Requirement |
|---|---|
| Intent | Execute the UpdateFootballProfile business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.3 CreatePosition

| Dimension | Requirement |
|---|---|
| Intent | Execute the CreatePosition business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.4 PublishPositionVersion

| Dimension | Requirement |
|---|---|
| Intent | Execute the PublishPositionVersion business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.5 ArchivePosition

| Dimension | Requirement |
|---|---|
| Intent | Execute the ArchivePosition business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.6 CreateRoleStyle

| Dimension | Requirement |
|---|---|
| Intent | Execute the CreateRoleStyle business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.7 CreateFormation

| Dimension | Requirement |
|---|---|
| Intent | Execute the CreateFormation business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.8 PublishFormationVersion

| Dimension | Requirement |
|---|---|
| Intent | Execute the PublishFormationVersion business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.9 CreatePitchZone

| Dimension | Requirement |
|---|---|
| Intent | Execute the CreatePitchZone business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.10 CreateEvaluationTemplate

| Dimension | Requirement |
|---|---|
| Intent | Execute the CreateEvaluationTemplate business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.11 PublishEvaluationTemplateVersion

| Dimension | Requirement |
|---|---|
| Intent | Execute the PublishEvaluationTemplateVersion business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.12 StartFootballEvaluation

| Dimension | Requirement |
|---|---|
| Intent | Execute the StartFootballEvaluation business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.13 SaveEvaluationDraft

| Dimension | Requirement |
|---|---|
| Intent | Execute the SaveEvaluationDraft business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.14 SubmitFootballEvaluation

| Dimension | Requirement |
|---|---|
| Intent | Execute the SubmitFootballEvaluation business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.15 CorrectFootballEvaluation

| Dimension | Requirement |
|---|---|
| Intent | Execute the CorrectFootballEvaluation business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.16 CreateObservation

| Dimension | Requirement |
|---|---|
| Intent | Execute the CreateObservation business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.17 CreatePlayerSegment

| Dimension | Requirement |
|---|---|
| Intent | Execute the CreatePlayerSegment business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.18 ClosePlayerSegment

| Dimension | Requirement |
|---|---|
| Intent | Execute the ClosePlayerSegment business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.19 StartPositionTrial

| Dimension | Requirement |
|---|---|
| Intent | Execute the StartPositionTrial business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.20 ActivatePositionTrial

| Dimension | Requirement |
|---|---|
| Intent | Execute the ActivatePositionTrial business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.21 AttachTrialEvidence

| Dimension | Requirement |
|---|---|
| Intent | Execute the AttachTrialEvidence business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.22 RecalculatePositionFit

| Dimension | Requirement |
|---|---|
| Intent | Execute the RecalculatePositionFit business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.23 MarkTrialReadyForReview

| Dimension | Requirement |
|---|---|
| Intent | Execute the MarkTrialReadyForReview business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.24 ExtendPositionTrial

| Dimension | Requirement |
|---|---|
| Intent | Execute the ExtendPositionTrial business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.25 FixPlayerPosition

| Dimension | Requirement |
|---|---|
| Intent | Execute the FixPlayerPosition business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.26 RejectPositionTrial

| Dimension | Requirement |
|---|---|
| Intent | Execute the RejectPositionTrial business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.27 SuggestAlternativePosition

| Dimension | Requirement |
|---|---|
| Intent | Execute the SuggestAlternativePosition business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.28 SuspendPositionTrial

| Dimension | Requirement |
|---|---|
| Intent | Execute the SuspendPositionTrial business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.29 CancelPositionTrial

| Dimension | Requirement |
|---|---|
| Intent | Execute the CancelPositionTrial business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.30 CreateFixedPositionBaseline

| Dimension | Requirement |
|---|---|
| Intent | Execute the CreateFixedPositionBaseline business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.31 CreateFootballDevelopmentPlan

| Dimension | Requirement |
|---|---|
| Intent | Execute the CreateFootballDevelopmentPlan business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.32 AddDevelopmentGoal

| Dimension | Requirement |
|---|---|
| Intent | Execute the AddDevelopmentGoal business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.33 RecordDevelopmentReview

| Dimension | Requirement |
|---|---|
| Intent | Execute the RecordDevelopmentReview business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.34 RegisterCoachDevice

| Dimension | Requirement |
|---|---|
| Intent | Execute the RegisterCoachDevice business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.35 SubmitOfflineSyncBatch

| Dimension | Requirement |
|---|---|
| Intent | Execute the SubmitOfflineSyncBatch business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.36 ResolveSyncConflict

| Dimension | Requirement |
|---|---|
| Intent | Execute the ResolveSyncConflict business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

### 24.37 GenerateFootballReport

| Dimension | Requirement |
|---|---|
| Intent | Execute the GenerateFootballReport business use case without bypassing aggregate invariants. |
| Authorization | Authenticated tenant actor with the exact permission and data scope. |
| Validation | Tenant, athlete/session references, current state, schema version, concurrency and field rules. |
| Idempotency | Required for mobile, orchestration and external retries. |
| Audit | Record actor, tenant, source, correlation ID, old/new state and reason where applicable. |
| Events | Publish only after successful transaction/outbox persistence. |
| Failure behavior | Return stable error code, localized message and recoverability guidance. |
| Tests | Happy path, permission denial, tenant isolation, invalid state, duplicate operation and concurrency. |

## 25. Query Contracts

| Query | Must return |
|---|---|
| GetFootballProfile | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetFootballTaxonomy | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetFormationLibrary | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetFormationVersion | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetPitchLayout | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetEvaluationTemplates | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetEvaluationTemplateVersion | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetPlayerFootballTimeline | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetSessionFootballWorkspace | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetPositionTrialBoard | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetPositionTrialDetail | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetPositionFitExplainability | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetFixedPositionBaseline | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetFootballDevelopmentPlan | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetCoachToday | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetOfflineBootstrap | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetSyncStatus | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetFootballDashboard | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |
| GetFootballReports | Permission-filtered DTO/read model; no domain entity leakage; tenant and roster scope enforced. |

## 26. API Surface

| Method | Route | Permission |
|---|---|---|
| GET | /api/v1/football/profiles/{athleteId} | football.profiles.view |
| PUT | /api/v1/football/profiles/{athleteId} | football.profiles.update |
| GET | /api/v1/football/taxonomy/positions | football.taxonomy.view |
| POST | /api/v1/football/taxonomy/positions | football.taxonomy.manage |
| GET | /api/v1/football/formations | football.formations.view |
| POST | /api/v1/football/formations | football.formations.manage |
| POST | /api/v1/football/formations/{id}/publish | football.formations.publish |
| GET | /api/v1/football/evaluation-templates | football.templates.view |
| POST | /api/v1/football/evaluation-templates | football.templates.manage |
| POST | /api/v1/football/evaluation-templates/{id}/publish | football.templates.publish |
| POST | /api/v1/football/evaluations | football.evaluations.create |
| PUT | /api/v1/football/evaluations/{id}/draft | football.evaluations.update |
| POST | /api/v1/football/evaluations/{id}/submit | football.evaluations.submit |
| POST | /api/v1/football/evaluations/{id}/correct | football.evaluations.correct |
| POST | /api/v1/football/sessions/{sessionId}/segments | football.pitch.capture |
| PUT | /api/v1/football/segments/{id}/close | football.pitch.capture |
| GET | /api/v1/football/trials | football.trials.view |
| POST | /api/v1/football/trials | football.trials.create |
| POST | /api/v1/football/trials/{id}/activate | football.trials.manage |
| POST | /api/v1/football/trials/{id}/recalculate | football.trials.calculate |
| POST | /api/v1/football/trials/{id}/review | football.trials.review |
| GET | /api/v1/football/trials/{id}/explainability | football.trials.view |
| GET | /api/v1/football/development-plans/{athleteId} | football.development.view |
| POST | /api/v1/football/development-plans | football.development.manage |
| POST | /api/v1/football/mobile/bootstrap | football.mobile.use |
| POST | /api/v1/football/mobile/sync | football.mobile.sync |
| GET | /api/v1/football/mobile/sync/{operationId} | football.mobile.sync |
| GET | /api/v1/football/reports | football.reports.view |
| POST | /api/v1/football/reports/generate | football.reports.generate |

## 27. Permission Catalogue

| Permission | Default audience | Sensitive |
|---|---|---|
| football.enabled | Technical staff / administrator depending on operation | No |
| football.profiles.view | Technical staff / administrator depending on operation | No |
| football.profiles.update | Technical staff / administrator depending on operation | No |
| football.taxonomy.view | Technical staff / administrator depending on operation | No |
| football.taxonomy.manage | Technical staff / administrator depending on operation | No |
| football.formations.view | Technical staff / administrator depending on operation | No |
| football.formations.manage | Technical staff / administrator depending on operation | No |
| football.formations.publish | Technical staff / administrator depending on operation | No |
| football.pitch.view | Technical staff / administrator depending on operation | No |
| football.pitch.capture | Technical staff / administrator depending on operation | No |
| football.metrics.view | Technical staff / administrator depending on operation | No |
| football.metrics.manage | Technical staff / administrator depending on operation | No |
| football.templates.view | Technical staff / administrator depending on operation | No |
| football.templates.manage | Technical staff / administrator depending on operation | No |
| football.templates.publish | Technical staff / administrator depending on operation | No |
| football.evaluations.view | Technical staff / administrator depending on operation | No |
| football.evaluations.create | Technical staff / administrator depending on operation | No |
| football.evaluations.update | Technical staff / administrator depending on operation | No |
| football.evaluations.submit | Technical staff / administrator depending on operation | No |
| football.evaluations.correct | Technical staff / administrator depending on operation | Yes |
| football.evaluations.sensitive.view | Technical staff / administrator depending on operation | Yes |
| football.trials.view | Technical staff / administrator depending on operation | No |
| football.trials.create | Technical staff / administrator depending on operation | No |
| football.trials.manage | Technical staff / administrator depending on operation | No |
| football.trials.calculate | Technical staff / administrator depending on operation | No |
| football.trials.review | Technical staff / administrator depending on operation | No |
| football.trials.override | Technical staff / administrator depending on operation | Yes |
| football.baselines.view | Technical staff / administrator depending on operation | No |
| football.baselines.manage | Technical staff / administrator depending on operation | No |
| football.development.view | Technical staff / administrator depending on operation | No |
| football.development.manage | Technical staff / administrator depending on operation | No |
| football.mobile.use | Technical staff / administrator depending on operation | No |
| football.mobile.sync | Technical staff / administrator depending on operation | No |
| football.reports.view | Technical staff / administrator depending on operation | No |
| football.reports.generate | Technical staff / administrator depending on operation | No |
| football.reports.export | Technical staff / administrator depending on operation | Yes |
| football.audit.view | Technical staff / administrator depending on operation | Yes |
| football.configuration.manage | Technical staff / administrator depending on operation | Yes |

## 28. Feature Gates and Quotas

| Gate / quota | Type | Purpose |
|---|---|---|
| FootballIntelligence.Enabled | Boolean | Pack activation |
| FootballIntelligence.PositionTrial.Enabled | Boolean | Trial workflow |
| FootballIntelligence.FixedDevelopment.Enabled | Boolean | Baseline and development |
| FootballIntelligence.Mobile.Enabled | Boolean | Flutter workflows |
| FootballIntelligence.CustomTaxonomy.Enabled | Boolean | Tenant position/role customization |
| FootballIntelligence.CustomTemplates.Enabled | Boolean | Tenant template authoring |
| FootballIntelligence.AdvancedReports.Enabled | Boolean | Expanded reports |
| FootballIntelligence.MaxActiveAthletes | Numeric | Active football profiles |
| FootballIntelligence.MaxActiveTrials | Numeric | Concurrent active trials |
| FootballIntelligence.MaxCoachDevices | Numeric | Registered devices |
| FootballIntelligence.OfflineRetentionDays | Numeric | Device cache policy |
| FootballIntelligence.ReportExportsPerMonth | Numeric | Export quota |

## 29. Integration Events

| Event | Minimum payload |
|---|---|
| FootballProfileCreated | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| FootballProfileUpdated | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| FootballPositionPublished | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| FormationPublished | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| EvaluationTemplatePublished | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| FootballObservationCaptured | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| FootballEvaluationSubmitted | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| FootballEvaluationCorrected | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| PositionTrialStarted | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| PositionTrialEvidenceAdded | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| PositionFitSnapshotCreated | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| PositionTrialReadyForReview | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| PositionTrialExtended | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| PositionTrialFixed | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| PositionTrialRejected | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| AlternativePositionSuggested | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| FixedPositionBaselineCreated | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| FootballDevelopmentPlanActivated | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| FootballDevelopmentReviewRecorded | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| CoachDeviceRegistered | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| OfflineSyncConflictCreated | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| OfflineSyncOperationRejected | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |
| FootballReportGenerated | EventId, occurredAtUtc, tenantId, aggregate IDs, actor/correlation context, schema version; no unnecessary sensitive notes. |

## 30. Data Model and Persistence Rules

- Football Intelligence has its own DbContext and migrations.
- Every tenant-owned table includes TenantId and an indexed tenant scope.
- Cross-module IDs are plain IDs with application-level validation, never database foreign keys.
- Published versions and snapshots are immutable.
- Use row-version/optimistic concurrency on mutable aggregates.
- Use outbox persistence for integration events.
- Use provider-compatible constraints for supported databases.
- All timestamps are UTC; local display uses session/site timezone.
- No unrestricted JSON for security-sensitive fields; typed payload plus schema version.
- Soft delete only where business history allows; submitted evidence and decisions are retained/archived instead of deleted.

### 30.1 Required Unique Constraints and Indexes

| Table | Constraint / index |
|---|---|
| FootballProfile | UNIQUE TenantId + AthleteId where active |
| FootballPosition | UNIQUE TenantId/SystemScope + Code + Version |
| Formation | INDEX TenantId + Status + Name |
| FormationSlot | UNIQUE FormationVersionId + SlotCode |
| FootballMetricDefinition | UNIQUE TenantId/SystemScope + Code + Version |
| EvaluationTemplateVersion | UNIQUE TemplateId + VersionNumber |
| FootballEvaluation | INDEX TenantId + AthleteId + SubmittedAt |
| FootballObservation | INDEX TenantId + AthleteId + ObservedAt |
| PlayerSegment | INDEX TenantId + SessionId + AthleteId + StartOffset |
| PositionTrial | INDEX TenantId + AthleteId + Status |
| PositionFitSnapshot | INDEX TrialId + CalculatedAt DESC |
| FixedPositionBaseline | INDEX TenantId + AthleteId + IsCurrent |
| OfflineSyncEnvelope | UNIQUE TenantId + OperationId |
| SyncConflict | INDEX TenantId + DeviceId + Status |

## 31. Security, Privacy and Youth Safeguarding

| Control | Requirement |
|---|---|
| Tenant isolation | Every command/query resolves tenant from authenticated context and verifies referenced records. |
| Roster scope | Coach sees only assigned sessions/groups/athletes unless elevated permission exists. |
| Purpose limitation | Sensitive behavior notes are available only for explicit coaching/safeguarding purposes. |
| Field security | Restricted notes are separate projected fields with mask/deny behavior. |
| Device security | Registered device, secure storage, inactivity lock and remote revocation. |
| Offline data | Minimum necessary cache, encryption, retention and logout/revocation purge. |
| Export control | Watermark, actor, timestamp, scope, redaction and audit. |
| Audit | View/export/correction/override/review actions are recorded. |
| No public ranking | Athlete comparison is internal and permission-scoped. |
| Guardian sharing | Only curated approved reports; no automatic raw evidence access. |
| Cross-tenant sharing | Never by direct query; future explicit connection and consent contract only. |
| Medical boundary | No diagnosis, treatment recommendation or protected clinical record ownership. |

## 32. Reporting

| Report | Contents |
|---|---|
| Player Football Profile | Current position context, development status and recent evidence summary |
| Position Trial Report | Requirements, evidence timeline, category contributions, confidence and review decision |
| Fixed Position Development | Baseline, goals, progress and review history |
| Training Group Football Report | Coverage, evaluations, trial pipeline and missing evidence |
| Coach Activity Report | Assigned sessions, submitted evaluations, timeliness and correction rates |
| Technical Director Dashboard | Active trials, readiness, decisions, metric coverage and configuration versions |
| Management Summary | Adoption and operational completeness without exposing raw sensitive notes |
| Data Quality Report | Missing context, stale evidence, incompatible policy versions and sync failures |

## 33. Analytics and KPI Definitions

| KPI | Definition |
|---|---|
| Active football athletes | Count of active football profiles |
| Evaluation coverage | Athletes with required observation coverage / eligible athletes |
| Trial readiness rate | ReadyForReview active trials / active trials |
| Median trial duration | Median days from activation to decision |
| Evidence completeness | Average requirement coverage by trial |
| Evaluator coverage | Required evaluator groups covered |
| Position decision distribution | Fixed, extended, rejected, alternative |
| Development review adherence | Completed reviews / due reviews |
| Offline sync success | Successful envelopes / submitted envelopes |
| Conflict rate | Conflicted envelopes / submitted envelopes |
| Correction rate | Corrected evaluations / submitted evaluations |
| Template adoption | Evaluations by template version |
| Coach capture timeliness | Median capture delay from session end |
| Sensitive export count | Audited exports by role and purpose |

## 34. Web Portal Requirements

| Screen | Mandatory behavior |
|---|---|
| Football Command Center | Adoption, trials, evidence gaps, sync health and due reviews |
| Taxonomy Studio | Positions, role styles and version history |
| Formation Studio | Formation slots, pitch coordinates, versions and publish workflow |
| Pitch Zone Studio | Zone editor, validation and semantic tags |
| Metric Library | Metric definitions, scales, versions and usage impact |
| Template Studio | Form builder, preview, validation and publish |
| Evaluation Review | Evidence detail, correction and restricted notes |
| Position Trial Board | Pipeline by status with evidence completeness |
| Trial Detail | Timeline, score explainability, comparisons and decision |
| Player Football Profile | Trials, baseline, evaluations and development |
| Development Workspace | Goals, actions, reviews and progress |
| Coach Devices | Registration, last sync, revocation and policy |
| Sync Operations | Failures, conflicts and resolution |
| Reports Center | Generate, filter, export and audit |

## 35. UX Rules

- Coach capture must minimize taps and preserve context automatically.
- Never display a fit score without confidence, evidence completeness and explanation access.
- Use descriptive bands alongside numbers, but never imply certainty.
- Display offline status continuously and distinguish local save from server confirmation.
- Failed sync must be actionable and must not appear as success.
- Sensitive notes need visible classification and audience indicator.
- Arabic and English must have equal functional coverage; RTL is first-class.
- Table-heavy admin pages require responsive alternatives for smaller screens.
- No destructive action without clear impact, reason and confirmation.
- Historical versions must be viewable but clearly marked read-only.

## 36. Localization and Accessibility

- English and Arabic keys for every status, metric label, validation message, empty state and permission name.
- RTL layouts for pitch-adjacent controls must preserve football orientation semantics rather than blindly mirror the pitch.
- Keyboard access for admin form builders and review screens.
- Screen-reader labels for metric controls and pitch player tokens where feasible.
- Color is never the only indicator of score band, sync state or conflict.
- Locale-independent numeric storage; localized display only.
- Time and date display use tenant/session timezone while retaining UTC canonical values.

## 37. Non-Functional Requirements

| Quality | Requirement |
|---|---|
| Availability | Core capture and sync APIs meet Release 1 service objective defined by platform plan. |
| Offline duration | Coach app remains usable through a full training day without connectivity after successful bootstrap. |
| Sync idempotency | Repeated batch submission cannot duplicate evidence or transitions. |
| Performance | Today/session workspace loads from local cache immediately; server bootstrap is paged and delta-aware. |
| Calculation | Fit snapshot generation is deterministic for identical inputs and policy versions. |
| Traceability | Every decision can trace to evidence and policy version. |
| Security | No sensitive field in logs, crash reports or analytics payloads. |
| Scalability | Queries are tenant-scoped and indexed; reports use projections instead of cross-module joins. |
| Resilience | Outbox/inbox, retry and dead-letter behavior for events and sync. |
| Compatibility | API and mobile payload schema versions support controlled upgrade windows. |

## 38. Testing Strategy

| Layer | Coverage |
|---|---|
| Domain unit | State transitions, invariants, normalization, weights, confidence and version compatibility |
| Application unit | Validation, permissions, idempotency, orchestration and event emission |
| Persistence integration | Indexes, uniqueness, concurrency and immutable version behavior |
| API integration | Tenant isolation, roster scope, stable errors and localization |
| Contract | Academy session/athlete refs, HRMS coach refs, Analytics events and Media links |
| Mobile unit | Local reducers, validation, queue ordering and conflict display |
| Mobile integration | SQLite migration, secure cache, bootstrap and batch sync |
| Offline scenario | Airplane-mode capture, reconnect, duplicate retry, revoked permission and stale trial state |
| Security | IDOR, cross-tenant references, export masking, device revocation and sensitive logs |
| Performance | Large roster, dense evaluation history, trial board and sync burst |
| UX acceptance | Coach task completion, Arabic RTL, accessibility and error recovery |
| Determinism | Same score inputs + policy version produce exact same snapshot |

## 39. Acceptance Scenario Library

### 39.1 Scenario — Create football profile for an active academy athlete.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Create football profile for an active academy athlete. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.2 Scenario — Coach opens an assigned session offline after prior bootstrap.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Coach opens an assigned session offline after prior bootstrap. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.3 Scenario — Coach chooses formation and places roster players.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Coach chooses formation and places roster players. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.4 Scenario — Coach changes a player from winger to striker and creates non-overlapping segments.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Coach changes a player from winger to striker and creates non-overlapping segments. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.5 Scenario — Coach records quick observations for several athletes.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Coach records quick observations for several athletes. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.6 Scenario — Coach completes a detailed position-specific evaluation.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Coach completes a detailed position-specific evaluation. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.7 Scenario — Mobile reconnects and submits the same batch twice without duplication.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Mobile reconnects and submits the same batch twice without duplication. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.8 Scenario — Permission is revoked before sync and unauthorized operations are rejected safely.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Permission is revoked before sync and unauthorized operations are rejected safely. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.9 Scenario — Head coach starts a position trial with configurable requirements.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Head coach starts a position trial with configurable requirements. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.10 Scenario — Trial evidence accumulates across multiple sessions and evaluators.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Trial evidence accumulates across multiple sessions and evaluators. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.11 Scenario — Trial cannot reach ReadyForReview when required context is missing.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Trial cannot reach ReadyForReview when required context is missing. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.12 Scenario — Authorized override marks readiness with mandatory reason and audit.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Authorized override marks readiness with mandatory reason and audit. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.13 Scenario — Fit snapshot explains metric, context, recency and completeness contributions.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Fit snapshot explains metric, context, recency and completeness contributions. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.14 Scenario — Head coach extends the trial and revised requirements are visible.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Head coach extends the trial and revised requirements are visible. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.15 Scenario — Head coach suggests an alternative position without rewriting history.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Head coach suggests an alternative position without rewriting history. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.16 Scenario — Head coach fixes a position and one baseline is created idempotently.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Head coach fixes a position and one baseline is created idempotently. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.17 Scenario — Development goals are created and reviewed against the baseline.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Development goals are created and reviewed against the baseline. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.18 Scenario — Historical template and metric versions remain readable after archive.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Historical template and metric versions remain readable after archive. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.19 Scenario — Sensitive behavior note is masked for a coach without permission.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Sensitive behavior note is masked for a coach without permission. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.20 Scenario — Report export records actor, purpose and redaction policy.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Report export records actor, purpose and redaction policy. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.21 Scenario — Tenant A cannot access Tenant B athlete/trial by guessed ID.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Tenant A cannot access Tenant B athlete/trial by guessed ID. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.22 Scenario — Football pack can be disabled without breaking Academy Operations.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Football pack can be disabled without breaking Academy Operations. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.23 Scenario — Arabic RTL app completes pitch/evaluation flows correctly.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Arabic RTL app completes pitch/evaluation flows correctly. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

### 39.24 Scenario — Coach device is revoked and cached sensitive data is purged at next contact.

| Element | Acceptance |
|---|---|
| Preconditions | Required tenant, entitlement, actor, role, references and configuration exist. |
| Action | Coach device is revoked and cached sensitive data is purged at next contact. |
| Expected domain result | All aggregate invariants and ownership boundaries are preserved. |
| Expected security result | Tenant, permission, roster and field security are enforced. |
| Expected audit/event result | Audit and integration events are emitted after committed success only. |
| Failure checks | Invalid state, duplicate request, concurrency and unauthorized reference are tested. |
| UX check | User sees correct local/server/offline status and recovery guidance. |

## 40. Delivery Slices

| Slice | Name | Outcome |
|---|---|---|
| F0 | As-Built audit and contracts | Discover historical football code, resolve ownership and produce gap matrix |
| F1 | Football taxonomy and profile | Positions, role styles, profile and entitlements |
| F2 | Formation and pitch foundation | Formations, slots, zones and segment persistence |
| F3 | Metric and template engine | Versioned metrics, forms and publication |
| F4 | Evaluation capture | Quick/detailed evaluation, observations and corrections |
| F5 | Flutter offline foundation | Bootstrap, local store, device and sync protocol |
| F6 | Position Trial | Requirements, evidence and state machine |
| F7 | Scoring and explainability | Snapshots, confidence and drill-down |
| F8 | Review and baseline | Head-coach decision and fixed baseline |
| F9 | Development planning | Goals, actions and periodic review |
| F10 | Reports and analytics | Operational dashboards, reports and export controls |
| F11 | Pilot hardening | Security, load, offline, RTL, migration and go/no-go |

### F0 — As-Built audit and contracts

| Dimension | Required output |
|---|---|
| Outcome | Discover historical football code, resolve ownership and produce gap matrix |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F1 — Football taxonomy and profile

| Dimension | Required output |
|---|---|
| Outcome | Positions, role styles, profile and entitlements |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F2 — Formation and pitch foundation

| Dimension | Required output |
|---|---|
| Outcome | Formations, slots, zones and segment persistence |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F3 — Metric and template engine

| Dimension | Required output |
|---|---|
| Outcome | Versioned metrics, forms and publication |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F4 — Evaluation capture

| Dimension | Required output |
|---|---|
| Outcome | Quick/detailed evaluation, observations and corrections |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F5 — Flutter offline foundation

| Dimension | Required output |
|---|---|
| Outcome | Bootstrap, local store, device and sync protocol |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F6 — Position Trial

| Dimension | Required output |
|---|---|
| Outcome | Requirements, evidence and state machine |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F7 — Scoring and explainability

| Dimension | Required output |
|---|---|
| Outcome | Snapshots, confidence and drill-down |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F8 — Review and baseline

| Dimension | Required output |
|---|---|
| Outcome | Head-coach decision and fixed baseline |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F9 — Development planning

| Dimension | Required output |
|---|---|
| Outcome | Goals, actions and periodic review |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F10 — Reports and analytics

| Dimension | Required output |
|---|---|
| Outcome | Operational dashboards, reports and export controls |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

### F11 — Pilot hardening

| Dimension | Required output |
|---|---|
| Outcome | Security, load, offline, RTL, migration and go/no-go |
| Dependencies | Only explicitly approved predecessor contracts; no hidden module completion assumption. |
| Backend | Domain, application, infrastructure, API and migrations for slice scope. |
| Web | Required admin/technical screens and localized states. |
| Flutter | Required coach workflow where applicable. |
| Security | Permissions, tenant scope, field security, audit and device controls. |
| Data | Indexes, concurrency, versioning, outbox and migration/seed data. |
| Tests | Unit, integration, contract, security and end-to-end acceptance. |
| Docs | Docs portal and decision records updated. |
| Exit gate | Builds, tests, arch-check, locale parity and slice acceptance all pass. |

## 41. Jira / Backlog Hierarchy

### Epic 1: Football domain contracts

| Backlog level | Required content |
|---|---|
| Feature | Implement the Football domain contracts capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 2: Football taxonomy

| Backlog level | Required content |
|---|---|
| Feature | Implement the Football taxonomy capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 3: Football profiles

| Backlog level | Required content |
|---|---|
| Feature | Implement the Football profiles capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 4: Formation studio

| Backlog level | Required content |
|---|---|
| Feature | Implement the Formation studio capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 5: Pitch zones

| Backlog level | Required content |
|---|---|
| Feature | Implement the Pitch zones capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 6: Session pitch workspace

| Backlog level | Required content |
|---|---|
| Feature | Implement the Session pitch workspace capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 7: Player segments

| Backlog level | Required content |
|---|---|
| Feature | Implement the Player segments capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 8: Metric library

| Backlog level | Required content |
|---|---|
| Feature | Implement the Metric library capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 9: Evaluation template studio

| Backlog level | Required content |
|---|---|
| Feature | Implement the Evaluation template studio capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 10: Quick evaluations

| Backlog level | Required content |
|---|---|
| Feature | Implement the Quick evaluations capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 11: Detailed evaluations

| Backlog level | Required content |
|---|---|
| Feature | Implement the Detailed evaluations capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 12: Evaluation correction

| Backlog level | Required content |
|---|---|
| Feature | Implement the Evaluation correction capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 13: Coach device management

| Backlog level | Required content |
|---|---|
| Feature | Implement the Coach device management capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 14: Offline bootstrap

| Backlog level | Required content |
|---|---|
| Feature | Implement the Offline bootstrap capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 15: Offline sync queue

| Backlog level | Required content |
|---|---|
| Feature | Implement the Offline sync queue capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 16: Sync conflict handling

| Backlog level | Required content |
|---|---|
| Feature | Implement the Sync conflict handling capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 17: Position Trial lifecycle

| Backlog level | Required content |
|---|---|
| Feature | Implement the Position Trial lifecycle capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 18: Trial evidence coverage

| Backlog level | Required content |
|---|---|
| Feature | Implement the Trial evidence coverage capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 19: Fit scoring

| Backlog level | Required content |
|---|---|
| Feature | Implement the Fit scoring capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 20: Explainability

| Backlog level | Required content |
|---|---|
| Feature | Implement the Explainability capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 21: Head-coach review

| Backlog level | Required content |
|---|---|
| Feature | Implement the Head-coach review capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 22: Fixed baseline

| Backlog level | Required content |
|---|---|
| Feature | Implement the Fixed baseline capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 23: Development plans

| Backlog level | Required content |
|---|---|
| Feature | Implement the Development plans capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 24: Football dashboards

| Backlog level | Required content |
|---|---|
| Feature | Implement the Football dashboards capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 25: Football reports

| Backlog level | Required content |
|---|---|
| Feature | Implement the Football reports capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 26: Security and safeguarding

| Backlog level | Required content |
|---|---|
| Feature | Implement the Security and safeguarding capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 27: Localization and accessibility

| Backlog level | Required content |
|---|---|
| Feature | Implement the Localization and accessibility capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

### Epic 28: Pilot hardening

| Backlog level | Required content |
|---|---|
| Feature | Implement the Pilot hardening capability as a complete vertical slice. |
| Story | Actor, job, business value, preconditions and observable outcome. |
| Acceptance | Happy path, denied path, invalid state, concurrency, tenant isolation and localization. |
| Technical tasks | Domain, API, persistence, web, mobile, tests, docs, telemetry and migration. |
| Dependencies | Named contract/version only; no vague “module complete” dependency. |
| Definition of Done | All gates from this blueprint pass. |

## 42. Observability

| Metric/event | Purpose |
|---|---|
| football_evaluations_submitted | Count by tenant/template/mode without athlete PII |
| football_trial_state_transition | Count and duration by transition |
| football_fit_snapshot_duration_ms | Calculation performance |
| football_sync_batch_operations | Submitted/succeeded/rejected/conflicted |
| football_sync_latency_ms | Capture-to-server confirmation |
| football_device_last_sync_age | Operational health |
| football_report_generation_ms | Report performance |
| football_permission_denied | Security signal, no sensitive payload |
| football_cross_tenant_reference_blocked | Critical security signal |
| football_outbox_lag | Event delivery health |

## 43. Migration and Seed Strategy

- Seed canonical position families, common positions, baseline formations and metric starter packs with stable codes.
- Do not hard-code seed IDs into business logic.
- Migrate historical player-specific data only after matching to Academy Athlete IDs.
- Preserve legacy evaluation timestamps, authorship and source markers.
- Flag imported evidence quality and missing context; never fabricate context.
- Publish imported template versions as read-only historical versions where needed.
- Run dry-run reconciliation reports before committing migration.
- Provide rollback and repeatability for every migration batch.
- Do not import unsupported sensitive notes into unrestricted fields.

## 44. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| False precision from scoring | Always show completeness, confidence, policy version and coach review. |
| Coach adoption failure | Fast capture, offline-first UX, pilot observation and reduced form burden. |
| Football leakage into Academy core | Contract tests and architecture checks. |
| Youth privacy breach | Roster scope, field masking, device controls and export audit. |
| Sync duplication/data loss | Operation IDs, local durable queue, per-operation responses and conflict records. |
| Template/version chaos | Immutable publication and impact analysis before archive. |
| Unfair evaluator variation | Evaluator coverage, calibration reports and transparent distributions. |
| Score incompatibility over time | Versioned policies and no silent longitudinal comparison. |
| Oversized Release 1 | Slice gates and explicit deferred capabilities. |
| Cross-tenant IDOR | Server tenant resolution and reference validation on every request. |

## 45. Explicitly Forbidden Designs

- Duplicate Player entity inside Football Intelligence.
- Football-specific fields added directly to generic Athlete or TrainingSession tables.
- One mutable PositionFitScore column on Athlete.
- Unversioned metric definitions or evaluation templates.
- Client-authoritative score calculation.
- Automatic final position decision without authorized reviewer.
- Cross-module EF navigation or direct table joins.
- Cross-tenant foreign keys or shared mutable records.
- Sensitive notes inside unrestricted metadata JSON.
- Offline “success” UI before server confirmation without a clear pending indicator.
- Last-write-wins for trial state, review decisions or segment overlaps.
- Hard deletion of submitted evidence or historical decisions.
- Public player leaderboard in MVP.
- Medical diagnosis or clinical recommendation.
- AI-generated claims presented as facts.

## 46. Definition of Ready

- Parent blueprints and this blueprint are loaded in authority order.
- As-built audit identifies reusable code, conflicts and missing contracts.
- Aggregate ownership and cross-module references are approved.
- API, permission, feature gate and event names are reviewed.
- Mobile offline schema and versioning strategy are approved.
- Acceptance scenarios and test data are prepared.
- No unresolved decision blocks the selected delivery slice.

## 47. Definition of Done

- Backend, web and Flutter scope for the slice is complete.
- No architecture boundary violations.
- All permissions, tenant/roster scopes and field security pass.
- Migrations pass on supported providers.
- Unit, integration, contract, security, offline and acceptance tests pass.
- Arabic/English locale parity and RTL checks pass.
- Observability and audit records are verified.
- Docs portal and architecture decisions are updated.
- No placeholder data, TODO architecture or silent fallback remains.
- Product owner can execute the slice acceptance scenarios end to end.

## 48. Go / No-Go Gates

| Gate | Go condition |
|---|---|
| Architecture | No forbidden ownership or cross-module coupling |
| Security | Tenant isolation, device revocation and sensitive-field controls pass |
| Offline | Full session capture and sync recovery pass under network loss |
| Scoring | Deterministic and explainable snapshots verified |
| Coach UX | Pilot coaches complete critical tasks without assistance threshold breach |
| Data quality | No orphan athlete/session references and migration reconciliation passes |
| Localization | English/Arabic parity and RTL critical paths pass |
| Operations | Dashboards, alerts, logs and support runbook ready |
| Release scope | No deferred capability is accidentally required for core journey |

## 49. Agent Execution Protocol

```text
1. Read parent authorities in order.
2. Read this blueprint completely.
3. Inspect the actual repository; never assume planned files exist.
4. Produce an As-Built Football Intelligence Gap Matrix.
5. Classify each capability: Complete, Complete with deviation, Partial, Missing, Superseded, Carryover.
6. Identify reusable historical football code without preserving obsolete ownership.
7. Propose the next delivery slice and a file-level implementation plan.
8. Do not implement until the review gate is approved.
9. Execute one slice with tests and verification.
10. Produce a walkthrough with commands, files, migrations, risks and evidence.
11. Stop at the review gate before the next slice.
```

## 50. Consolidated Traceability Matrix

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F0 | As-Built audit and contracts | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F1 | Football taxonomy and profile | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F2 | Formation and pitch foundation | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F3 | Metric and template engine | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F4 | Evaluation capture | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F5 | Flutter offline foundation | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F6 | Position Trial | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F7 | Scoring and explainability | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F8 | Review and baseline | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F9 | Development planning | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F10 | Reports and analytics | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

| Slice | Primary aggregates | Primary clients | Critical gates |
|---|---|---|---|
| F11 | Pilot hardening | Web + Flutter as applicable | Boundary, security, tests, localization, observability |

## 51. Final Release Statement

Football Intelligence Release 1 is complete only when an authorized coach can work through an assigned football session offline, place and segment players on a pitch, capture versioned evidence, synchronize without duplication, build a governed Position Trial across repeated contexts, produce an explainable fit snapshot, obtain an authorized review decision, establish a fixed-position baseline, and manage an auditable development plan—without duplicating Academy Operations data or weakening youth-data protection.

---
*This document is the canonical specialized execution blueprint for SCRIPE Football Intelligence in Release 1. Historical football-academy documents are non-authoritative wherever they conflict with the ownership, scope or controls defined here.*
