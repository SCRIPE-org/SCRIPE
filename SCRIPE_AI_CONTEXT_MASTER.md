# SCRIPE AI Context Master

> **Regenerated:** 2026-07-06  
> **Purpose:** Golden context file for any new AI/agent chat working on SCRIPE. This prevents the assistant/agent from starting from scratch, hallucinating current capabilities, weakening locked decisions, or reducing SCRIPE into a generic SaaS/CRM/ERP/sports app.

---

## 0. How to use this file

Any new chat or coding agent should read this file first, then read the mandatory source files listed below. This file is a control document: it tells the next AI what has already been decided, what must not be changed without approval, what is still open, and how to think about SCRIPE.

The user expects blunt, direct, rigorous help in Egyptian Arabic unless otherwise requested. Do not flatter. Do not simplify. Do not produce generic AI-looking copy. Do not claim a module exists unless the repository proves it.

**Core rule:** SCRIPE is the platform. Football is the first vertical wedge.

---

## 1. Mandatory reading order for new chats/agents

Read in this order where available:

1. `SCRIPE_AI_CONTEXT_MASTER.md` — this file.
2. `SCRIPE-Vertical/football-academy-os/SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md` — detailed football/showcase continuation guide.
3. `SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md` — primary platform architecture/source-of-truth.
4. `SCRIPE_New_Chat_Context_Brief_Neutral_Vertical_Thinking.md` — neutral context for vertical thinking.
5. `book.md` — large SCRIPE technical/project reference.
6. `AGENTS.md` — repo/agent rules.
7. `CODEX.md` — Codex-specific rules if present.
8. `CLAUDE.md` — Claude/agent-specific rules if present.
9. `PRODUCT.md` and `README.md` — current product/repo overview.
10. `COMPREHENSIVE-AUDIT-REPORT-2026-06-15.md` and `ORIGINAL_REQUEST.md` if present.
11. Football vertical docs:
    - `SCRIPE-Vertical/football-academy-os/strategy/SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md`
    - `SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md`
    - `SCRIPE-Vertical/football-academy-os/research/SCRIPE_Sports_Academy_OS_Market_Research_Deep_Dive.md`
    - `football_academy_player_performance_intelligence_master_spec.md`
    - `index.html` — original Pitchmark-style interaction reference only.
12. Current showcase files:
    - `SCRIPE_Football_Academy_OS_MASTER_Showcase_EN.html`
    - `SCRIPE_Football_Academy_OS_MASTER_Showcase_AR_RTL.html`
    - `SCRIPE_Football_Academy_OS_MASTER_Showcase_Audit.md`

If a file is missing, state that explicitly. Do not invent contents.

---

## 2. Locked SCRIPE identity

SCRIPE is not only a boilerplate and not only a SaaS starter. The current locked direction is:

```text
SCRIPE = vertical-ready horizontal enterprise business foundation.
```

It is intended to evolve from core platform infrastructure into a horizontal business foundation that can support multiple vertical packs.

Current/known core foundation areas already discussed:

- Identity
- Entitlements
- Compliance
- Plugins
- Marketplace

Important reality check: CRM/HRMS/Finance/Inventory/Documents/Analytics/etc. must not be assumed production-ready unless the code proves it. Some are planned foundations and may require refactor-first work.

---

## 3. Locked release direction

The central decision is:

```text
Release 1 must transform SCRIPE from a strong infrastructure/control-plane foundation into an enterprise-grade horizontal business foundation that can power the first vertical: Football Academy OS.
```

This does **not** mean building a weak MVP. Every module may start with foundational depth, but its boundaries, data model, permissions, auditability, extensibility, analytics, UI/UX, testing, and documentation must be production-grade from day one.

---

## 4. Horizontal modules planned for the business foundation

Do not assume all of these already exist in production. They are target horizontal foundations that must be audited against the repository.

- Organization
- Communication
- Integrations
- Media/File Foundation
- HRMS Core
- Custom Fields
- Work Management
- Analytics
- CRM
- Documents
- Service Management
- Workflow
- Catalog
- Finance
- Inventory
- Scheduling/Booking

### Rule

Do not create vertical duplicates of these modules. The football vertical must use horizontal modules with academy-specific configuration/use cases.

Wrong examples:

- `SportsCRM`
- `FootballFinance`
- `AcademyDocuments`
- `SportsHRMS`

Correct examples:

- CRM foundation with academy leads/guardians/follow-ups.
- HRMS foundation with coach/staff profiles and workload.
- Finance foundation with academy invoices/subscriptions/manual activation.
- Documents foundation with player, guardian, report, and compliance document types.

---

## 5. Multi-tenancy and org semantics

### Tenant / SubTenant / Branch

- **Tenant:** business/workspace/commercial/governance/billing boundary.
- **SubTenant:** business/governance/commercial child tenant boundary only when truly needed.
- **Branch:** operational/access/reporting/quota boundary inside a tenant.

Normal academy branches should be modeled as Branches, not SubTenants, unless the business model genuinely requires separate tenant-level governance.

Parent/child tenant behavior: parent can see child metadata/usage/quota/billing by default. Child business data requires audited drill-down/delegated access.

---

## 6. Identity/data semantics

Keep these separate:

- **Admin:** backoffice/operator identity.
- **User:** portal/end-user identity.
- **StaffMember:** HRMS business profile, optionally linked to Admin.
- **Contact:** CRM person, optionally linked to User.
- **Player:** Sports domain entity.
- **Guardian:** CRM/contact-related data linked to player in Release 1; no parent portal initially.

Same email may be an Admin in one tenant and a User in another. Do not collapse Staff/User/Contact/Player into one entity for convenience.

---

## 7. Billing and commercial rules

### PlatformEdition vs tenant-created plans

- PlatformEdition = what SCRIPE sells to a Tenant.
- Tenant-created plans/packages = `CustomerPlan`, `ServicePackage`, `MembershipPlan`, `SubTenantPackage`, etc. Do not call these SCRIPE Editions.

### Possible billing/commission models

1. Tenant pays SCRIPE only.
2. Customer pays tenant directly, and SCRIPE takes commission.
3. Customer pays through SCRIPE, and SCRIPE transfers tenant after commission.

For Football Academy OS Release 1, manual payment activation is acceptable if gateway/company setup is not ready, but the architecture should keep provider abstraction future-ready.

---

## 8. Access control pipeline

Any implementation must preserve this pipeline:

```text
Authenticated
→ Feature
→ Quota
→ Permission
→ Scope
→ ABAC/PBAC/GBAC
→ Field Security
→ Audit
→ Allow/Deny/Mask
```

When auditing the code, report which layers exist, which are partial, and which are missing.

---

## 9. Module boundary rules

No cross-module EF navigation properties or foreign keys across future-splittable modules.

Across module boundaries, use:

- IDs
- contracts
- events
- internal APIs
- read models
- integration events

Do not create tight coupling between modules that may later split.

---

## 10. Football Academy OS locked product direction

First vertical:

```text
Football Academy Management + Coach Intelligence
```

This is not a Pitchmark clone. Pitchmark/index.html is a reference for the coach engine interaction and content pattern only.

### First launch must include together

- Academy Web Portal
- Flutter Coach App
- SCRIPE horizontal foundation
- Sports Core
- Football Intelligence Engine

Do not say or imply Academy Portal is later. Do not use a “coach app now / academy dashboard later” story.

---

## 11. Release 1 football scope

### Academy-side platform

- Academy Web Portal
- Academy dashboard
- Organization/branches
- Staff/coaches
- Players
- Guardian/contact data as data only
- Squads
- Age groups
- Sessions
- Attendance
- CRM foundation
- HRMS foundation
- Finance foundation with manual payment activation if needed
- Analytics
- Documents
- Work Management
- Workflow-ready structure
- Reports
- Settings
- Role and permission model

### Coach mobile app

- Flutter app
- Offline-first behavior
- Coach login
- Squad/player list
- Training sessions
- Attendance
- Interactive pitch
- Formations
- 11 players
- Player tap interaction
- Trial vs Fixed visual states
- Position Trial
- Fixed Position Development
- General Training
- Physical/Gym evaluation
- Mental/Behavioral evaluation
- Wellness/Readiness
- 11v11 Scrimmage/Match mode
- Coach notes
- Sync queue
- Audit trail

### Football intelligence

- Sports Core reusable foundation
- Football Pack on top of Sports Core
- Position Trial Engine
- Fixed Position Development Engine
- Position-specific forms
- Role-specific KPIs
- Player history
- Development timeline
- Reports
- Coach-reviewed evidence
- No autonomous AI decision-making in Release 1

---

## 12. Out of scope for Release 1

These can appear in roadmap/showcase future vision, not Release 1 implementation:

- Parent portal
- Player portal
- Marketplace
- Public booking
- Broad multi-sport launch
- AI automation/autonomous decision-making
- Video analysis
- Wearables
- Public field rental
- Hotels/travel
- Equipment marketplace
- Advanced medical/nutrition platform

---

## 13. Sports architecture layering

Expected conceptual layering:

```text
SCRIPE Core / Horizontal Foundation
├── Identity
├── Entitlement
├── Compliance
├── Organization
├── Communication
├── Integrations
├── Media/File
├── CRM
├── HRMS
├── Finance
├── Analytics
├── Documents
├── WorkManagement
├── Workflow
├── Scheduling/Booking
├── Inventory/Catalog
└── Sports Domain Layer
    ├── Sports Core
    ├── Football Academy Pack
    ├── Coach Intelligence Pack
    ├── Player Development Pack
    ├── Facility Booking Extension later
    ├── Medical/Fitness Extension later
    └── Tournament/Travel Extension later
```

### Sports Core owns

- Sport
- Season
- Program
- AgeGroup
- Squad
- Player
- GuardianRelationship as data only
- CoachSportProfile
- TrainingSession
- Attendance
- Assessment
- MetricDefinition
- DevelopmentPlan

### Football Pack owns

- FootballPosition
- FootballRole
- Formation
- PitchZone
- PitchLineup
- PositionTrial
- PositionFitScore
- FootballEvaluationTemplate
- ScrimmageEvent
- FixedPositionBaseline

---

## 14. Jira execution context

Current Jira project:

```text
SFAOCR1 only
Project: SCRIPE Football Academy OS - Clean Release 1
Ignore old SCRUM project completely.
Start from SFAOCR1-12.
```

Agent must:

1. Read `SFAOCR1-1` Master Plan.
2. Read `SFAOCR1-12` and all subtasks.
3. Audit current repo deeply.
4. Compare codebase against Release 1 plan.
5. Produce a detailed no-code implementation plan before making changes.

Every branch, commit, and PR must include the Jira issue key.

Examples:

```text
branch: feature/SFAOCR1-12-sprint-0-audit
commit: SFAOCR1-12 audit current repository against Release 1 plan
PR: SFAOCR1-12 Sprint 0 repository audit and implementation plan
```

If Jira access is not available, the agent must stop and report missing access. It must not guess Jira contents.

---

## 15. Repository URLs

Official GitHub organization/repositories:

- `https://github.com/SCRIPE-org/SCRIPE`
- `https://github.com/SCRIPE-org/SCRIPE-Backend`
- `https://github.com/SCRIPE-org/SCRIPE-Frontend`

Any old repo URLs should be detected and reported before being changed.

---

## 16. Agent workflow rule

First command should always be:

```text
Read. Audit. Map. Plan. Do not modify yet.
```

The agent must not start coding, deleting, moving, or mass-updating docs until the user approves the audit/plan.

Expected first output:

1. Confirmation of Jira project and starting issue.
2. List of files found/read.
3. List of files missing/inaccessible.
4. Summary of understanding.
5. Repository audit plan.
6. Jira audit plan.
7. Documentation cleanup plan.
8. Questions/blockers.
9. Wait for approval.

---

## 17. Documentation governance

Update/propose rules for:

- `AGENTS.md`
- `CODEX.md`
- `CLAUDE.md`
- `README.md`
- `PRODUCT.md`
- `.antigravity-plan.md`

These should tell future agents:

- reading order
- Jira project/key rules
- no old SCRUM project
- no rebuild from scratch
- horizontal-first architecture
- no sports-specific duplicates
- tenant/subtenant/branch semantics
- Staff/User/Contact/Player semantics
- Release 1 scope/out-of-scope
- branch/commit/PR naming with Jira keys
- no-code plan before implementation
- uncertainty must be reported honestly

---

## 18. Branding and showcase rules

Use SCRIPE branding, not Pitchmark branding.

Official contact for showcase/product-facing material:

```text
support@scripe.org
```

Never use:

- Pitchmark as product name
- Seif or any personal name
- personal email/WhatsApp/LinkedIn/portfolio
- “Academy Engine Now / Sports Cloud Next”
- “Built Today / Ready for Tomorrow”
- “v1” in client-facing hero
- generic AI-looking copy
- weak MVP-only positioning

Use:

- SCRIPE
- Football Academy OS
- Academy Operating System
- Coach Intelligence
- Academy Web Portal + Flutter Coach App from first launch
- Enterprise foundation
- Release 1 vs future roadmap where appropriate

---

## 19. AI behavior rules

- Be honest about uncertainty.
- Do not make unsupported claims.
- Do not overpromise built functionality.
- Distinguish current code reality from planned blueprint.
- Do not start from scratch when the locked decision exists.
- Do not flatten the product into a generic dashboard.
- Every design/artifact must show both customer value and investor-grade ambition.
- For code agents: no implementation before audit and no-code plan.

---

## 20. Prompt to start a new chat

```md
بص، اقرأ Project Resources كويس جداً قبل ما ترد، وخصوصاً الملفات دي بالترتيب:

1. SCRIPE_AI_CONTEXT_MASTER.md
2. SCRIPE-Vertical/football-academy-os/SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md
3. SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md
4. SCRIPE_New_Chat_Context_Brief_Neutral_Vertical_Thinking.md
5. football_academy_player_performance_intelligence_master_spec.md
6. index.html
7. book.md
8. AGENTS.md
9. CODEX.md
10. CLAUDE.md
11. أي ملفات Showcase أو PDF أو MD مرتبطة بـ SCRIPE Football Academy OS

مهم جداً:
ما تبدأش من الصفر.
ما تعيدش تحليل الفكرة كأننا لسه بنختار vertical.
احنا خلاص قررنا إن أول vertical هو Football Academy OS / Academy Operating System + Coach Intelligence.
احنا كمان قررنا إن المنتج مش مجرد Pitchmark clone، لكن SCRIPE vertical مبني على horizontal enterprise foundation.

القرار المقفول:
أول إطلاق لازم يشمل مع بعض:
- Academy Web Portal
- Flutter Coach App
- SCRIPE horizontal foundation
- Sports Core
- Football Intelligence Engine

ممنوع تعتبر إن Academy Portal later.
ممنوع تستخدم صياغات زي:
- Academy Engine Now / Sports Cloud Next
- Built Today / Ready for Tomorrow
- v1
- Pitchmark كاسم منتج
- أي اسم شخصي أو بيانات شخصية

المنتج باسم SCRIPE، والتواصل الرسمي:
support@scripe.org

المطلوب منك:
راجع المراجع كويس جداً، خصوصاً ملف SCRIPE-Vertical/football-academy-os/SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md، وبعدها ساعدني نكمل من آخر نقطة وصلنا لها.

قبل ما تعمل أي output:
1. لخّصلي بسرعة إنت فهمت إيه.
2. قولّي آخر نقطة واقفين عندها.
3. قولّي هتشتغل على إيه بالظبط.
4. بعدها نبدأ التنفيذ.
```
