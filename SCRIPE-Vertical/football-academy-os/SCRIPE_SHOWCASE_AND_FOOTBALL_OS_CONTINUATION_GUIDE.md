# SCRIPE Showcase & Football Academy OS — Conversation Continuation Guide

> **Regenerated:** 2026-07-06  
> **Purpose:** Detailed bridge document for continuing the SCRIPE Football Academy OS and showcase work in a new chat or implementation agent. It captures product decisions, showcase history, problems, corrections, non-negotiables, and exact continuation instructions.

---

## 0. Current state in one paragraph

We are building SCRIPE’s first super vertical: **Football Academy Management + Coach Intelligence**. The wedge is football academies, but SCRIPE remains the reusable enterprise platform. Release 1 must include **Academy Web Portal + Flutter Coach App + SCRIPE horizontal foundation + Sports Core + Football Intelligence Engine** together. Multiple showcase attempts were made. Earlier attempts were too shallow, had broken brand/CSS, missed academy portal depth, or treated the product like a coach app only. The latest baseline is `SCRIPE_Football_Academy_OS_MASTER_Showcase_EN.html` and `SCRIPE_Football_Academy_OS_MASTER_Showcase_AR_RTL.html`; these are more stable but still require deeper creative polish, richer interaction, stronger copywriting, and complete coverage of the original Pitchmark simulator behaviors.

---

## 1. Mandatory references to read

### Core SCRIPE references

- `SCRIPE_AI_CONTEXT_MASTER.md`
- `SCRIPE_Enterprise_Business_Foundation_Ultimate_Master_Blueprint.md`
- `SCRIPE_New_Chat_Context_Brief_Neutral_Vertical_Thinking.md`
- `book.md`
- `AGENTS.md`
- `CODEX.md` if present
- `CLAUDE.md` if present
- `PRODUCT.md` and `README.md` if present

### Football vertical references

- `SCRIPE-Vertical/football-academy-os/strategy/SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md`
- `SCRIPE-Vertical/football-academy-os/mvp/SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md`
- `SCRIPE-Vertical/football-academy-os/research/SCRIPE_Sports_Academy_OS_Market_Research_Deep_Dive.md`
- `football_academy_player_performance_intelligence_master_spec.md`
- `index.html` — original Pitchmark interaction reference only

### Validation / pilot references

- `SCRIPE_Sports_Academy_OS_Validation_Interview_Pack_EN.md`
- `SCRIPE_Sports_Academy_OS_Validation_Interview_Pack_AR.md`
- `SCRIPE_Sports_Academy_OS_Pilot_Offer_EN.md`
- `SCRIPE_Sports_Academy_OS_Pilot_Offer_AR.md`
- `SCRIPE_Sports_Academy_OS_Field_Validation_Runbook_EN.md`
- `SCRIPE_Sports_Academy_OS_Field_Validation_Runbook_AR.md`

### Showcase references

- `index.html` — study coach simulator behavior.
- `SCRIPE_Football_Academy_OS_MASTER_Showcase_EN.html` — current English baseline.
- `SCRIPE_Football_Academy_OS_MASTER_Showcase_AR_RTL.html` — current Arabic baseline.
- `SCRIPE_Football_Academy_OS_MASTER_Showcase_Audit.md`

Old showcase versions are historical attempts only, not the final direction:

- `Super_Showcase_*` — too light.
- `GALAXY_*` — closer to Pitchmark but not aligned enough to SCRIPE.
- `APEX_*` — strategic direction improved but brand/CSS issues appeared.
- `EXECUTIVE_*` — stable correction but still too limited.
- `MASTER_*` — current stable baseline, still needs depth/polish.

---

## 2. Locked product decision

```text
Football is the wedge.
SCRIPE is the platform.
```

The product is not a Pitchmark clone. The old Pitchmark file is a simulator/content reference, especially for the coach engine. SCRIPE must add the enterprise academy operating system around it.

Locked first launch:

- Academy Web Portal
- Flutter Coach App
- SCRIPE horizontal foundation
- Sports Core
- Football Intelligence Engine

Never frame the product as:

```text
Coach app now, academy portal later.
```

The academy portal is part of first launch.

---

## 3. Release 1 product scope

### Academy Web Portal

Must show/manage:

- Academy dashboard
- Organization and branches
- Staff/coaches
- Players
- Guardian/contact data
- Squads
- Age groups
- Training sessions
- Attendance
- CRM foundation
- HRMS foundation
- Finance foundation
- Manual payment activation when gateways are not ready
- Analytics
- Documents
- Work Management
- Workflow-ready structure
- Reports
- Settings
- Role and permission model

### Flutter Coach App

Must support/show:

- Offline-first behavior
- Coach login/context
- Squad/player list
- Session management
- Attendance
- Interactive football pitch
- Formations
- 11 players
- Player tap interaction
- Trial vs Fixed visual states
- Position Trial
- Fixed Position Development
- General Training
- Physical/Gym
- Mental/Behavioral
- Wellness/Readiness
- 11v11 Scrimmage/Match
- Coach notes
- Local sync queue
- Audit trail

### Football Intelligence Engine

Must support/show:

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

## 4. Out of Release 1 scope

Do not implement in Release 1 unless explicitly approved as placeholders/roadmap:

- Parent portal
- Player portal
- Marketplace
- Public booking
- Broad multi-sport launch
- AI automation/autonomous decisions
- Video analysis
- Wearables
- Public field rental
- Hotels/travel
- Equipment marketplace
- Advanced medical/nutrition platform

These can be shown as roadmap/future vision.

---

## 5. Academy Portal depth required in showcase

The showcase must not show the Academy Portal as a small decorative dashboard. It must feel like the actual platform academies will buy.

### Required portal areas

#### Command Center

- Total players
- Active squads
- Coaches on duty
- Sessions this week
- Attendance trend
- Players in active trial
- Fixed-position players
- Finance alerts
- Development alerts

#### CRM

- Leads
- Guardians/families
- Follow-ups
- Source tracking
- Conversion pipeline
- Inquiry → trial → registration
- Contact history

#### HRMS / Staff

- Coaches
- Assistants
- Physio/support staff
- Schedules
- Permissions
- Workload
- Staff performance
- Coach activity

#### Finance

- Academy fees/subscriptions
- Invoices
- Outstanding balances
- Receipts
- Manual payment activation
- Payment status
- Finance dashboard

#### Player Management

- Player list
- Age groups
- Squads
- Attendance
- Player development status
- Trial/fixed state
- Injury/readiness flags if role-protected

#### Analytics / Reports

- Academy reports
- Coach reports
- Player progress
- Position-trial pipeline
- Fixed-development progress
- Session summaries

#### Documents

- Player docs
- Guardian docs
- Reports
- Waivers/contracts if needed later
- Uploaded evidence/files

---

## 6. Coach app simulator depth required

The coach app is not a static mockup. It must demonstrate the football intelligence engine.

Required simulator interactions:

- Tap any player on pitch.
- See player context.
- Switch formation.
- Preserve trial/fixed states across formation changes.
- Switch evaluation mode.
- Change selected player position/role.
- Form changes by mode.
- Form changes by position/role.
- GK form is not ST form.
- RW form is not CB form.
- Trial player flow differs from fixed player flow.
- Show player history/timeline.
- Show session outputs/reports.
- Show offline sync queue.

---

## 7. Evaluation modes

All seven modes must be visible and meaningfully different:

1. Position Trial
2. 11v11 Scrimmage / Match
3. General Training
4. Physical / Gym
5. Mental / Behavioral
6. Wellness / Readiness
7. Fixed Development

Switching mode must change:

- Form labels
- KPIs
- Help text
- Output cards
- Report preview
- Player context
- Score meaning

---

## 8. Position-specific forms

This was a major user correction: forms must change by football position/role, not only by mode.

### GK example KPIs

- Reflexes
- Handling
- 1v1 saving
- Positioning
- Distribution
- Communication
- Cross claiming
- Recovery speed

### CB example KPIs

- Aerial duels
- Tackling
- Marking
- Defensive positioning
- Build-up passing
- Covering depth
- Physical contact
- Communication

### FB / LB / RB example KPIs

- 1v1 defending
- Recovery runs
- Overlap timing
- Crossing
- Defensive positioning
- Transition reaction
- Stamina

### CDM example KPIs

- Interceptions
- Scanning
- Defensive coverage
- First pass
- Press resistance
- Position discipline
- Tactical awareness

### CM example KPIs

- Ball retention
- Progressive passing
- Support angles
- Press resistance
- Decision speed
- Tempo control
- Defensive work rate

### RW / LW example KPIs

- Ball carrying
- 1v1 ability
- Crossing
- Final-third decisions
- Pace/acceleration
- Weak-foot support
- Off-ball movement

### ST example KPIs

- Finishing
- Off-ball movement
- Hold-up play
- Timing of runs
- Aerial finishing
- Composure
- Pressing triggers

---

## 9. Trial vs Fixed journey

### Trial player

Show:

- Current tested position
- Number of sessions
- Minimum evidence requirement
- Confidence/evidence strength
- Tested positions comparison
- Recommendation options:
  - continue trial
  - fix position
  - extend trial
  - not suitable
- Coach/head-coach approval/override with audit

### Fixed player

Show:

- Fixed position
- Baseline
- Current score
- Progress line
- KPI improvement
- Development plan
- Next focus
- Review cycle

---

## 10. 11v11 Scrimmage / Match mode

Must show:

- Two teams
- Match clock/minutes
- Events
- Substitutions
- Player minutes
- Trial/fixed tracking inside match
- Phase evaluation
- Match events linked to player position trial or fixed development history

---

## 11. Showcase copywriting rules

The user strongly rejected generic copy. Copy must be:

- Professional
- Investor-grade
- Client-grade
- Specific
- Grounded in what the product will do
- Not AI-fluffy
- Not vague “unlock potential” filler

Avoid phrases that sound like generic SaaS/AI marketing.

Do not overclaim built status. Say first launch/release scope when relevant.

Good positioning:

```text
SCRIPE turns academy operations and coach evaluation into one governed operating system: management data, staff workflows, player development, attendance, finance, and on-pitch evidence captured from the same platform.
```

Bad positioning:

```text
Revolutionize football with AI-powered insights for the future.
```

---

## 12. Branding/UI direction

Use SCRIPE dark purple identity. The user rejected broken light backgrounds and weak contrast.

Required UI qualities:

- Dark obsidian/purple base
- Neon purple/cyan accents
- Strong contrast
- SCRIPE logo visible and correct
- Premium spacing
- Smooth cards
- No washed-out text
- No hidden hero content
- No broken counters that start at zero and never update
- No fragile CSS string corruption
- No old Pitchmark lime branding unless intentionally transformed into SCRIPE colors

Animations can be advanced in HTML if implemented safely:

- layered gradients
- subtle mesh motion
- particles/glow
- parallax sections
- micro-interactions
- phone mockup transitions
- dynamic charts/progress bars

But animation must not break content/readability.

---

## 13. Showcase history and lessons

### Initial Super Showcase

- Too light.
- Good only as principles/early concept.
- Did not include enough Pitchmark simulator details.

### GALAXY

- Tried to preserve Pitchmark behaviors.
- Still not aligned enough with SCRIPE platform.
- Needed better removal of old content/personal references.

### APEX

- Corrected strategic framing.
- But had severe CSS/brand issues; light background appeared and content broke.
- Phrase “Academy Engine Now / Sports Cloud Next” was rejected because it implied wrong phasing.

### BRAND_FIXED

- Fixed some CSS issues.
- Still had content/layout issues.
- Counters appeared as zeros.
- User rejected quality as broken/generic.

### EXECUTIVE

- More stable, no broken counters.
- But too limited.
- Missing deep academy portal and position-specific form behavior.

### MASTER

- Built from scratch as current baseline.
- Has Academy Portal tabs and Coach Simulator with role-aware forms.
- Still should be considered baseline, not ultimate final.
- Needs deeper details, stronger design, richer interactions, and stronger copywriting.

---

## 14. Current MASTER baseline content

The MASTER showcase includes:

- English and Arabic versions.
- First launch = Academy Portal + Coach App + Foundation + Sports Core + Football Intelligence.
- Academy Portal tabs:
  - Command Center
  - CRM
  - HRMS
  - Finance
  - Player Intelligence
  - Analytics
  - Documents
- Coach simulator:
  - 11-player pitch
  - formations 4-3-3 / 4-4-2 / 3-5-2
  - trial vs fixed players
  - player selection
  - 7 evaluation modes
  - position-aware forms for GK, CB, CDM, CM, RW, ST, FB
- Reports layer.
- Roadmap:
  - parent/player portals
  - online payments
  - booking
  - equipment/inventory
  - medical/nutrition
  - video/wearables/AI
  - multi-sport expansion

Known limitation: it still may not fully match the original Pitchmark interaction depth or the user’s desired “galaxy-level” creative polish.

---

## 15. Pitchmark mapping into SCRIPE

| Pitchmark/old reference | SCRIPE interpretation |
|---|---|
| Mobile coach app | Flutter Coach App from Release 1 |
| Interactive pitch | Coach Intelligence pitch simulator |
| 11 players | Required in Coach App/showcase |
| Trial player | Position Trial Engine state |
| Fixed player | Fixed Position Development state |
| Mode switching | Seven evaluation modes |
| Form changes | Mode-aware + position-aware forms |
| 11v11 | Scrimmage/Match mode |
| Player history | Development timeline + reports |
| Reports | Coach/player/academy reports |
| No academy portal in old reference | SCRIPE adds Academy Web Portal from Release 1 |
| Old branding/personal contact | Replace with SCRIPE + support@scripe.org |
| Old product name | Do not use as client-facing product name |

---

## 16. Roadmap framing

The roadmap should be clear but not confuse scope.

### Release 1 / First launch

- Academy Web Portal
- Flutter Coach App
- Horizontal foundations
- Sports Core
- Football Pack
- Coach Intelligence
- Manual activation/finance foundation
- Academy-side only

### Later

- Parent portal
- Player portal
- Online payments
- Public booking
- Field/facility booking
- Equipment/inventory extensions
- Medical/nutrition extensions
- Video analysis
- Wearables
- AI assistance
- Multi-sport packs

Avoid phrases like:

- Academy Engine Now / Sports Cloud Next
- Built Today / Ready for Tomorrow
- MVP only

Better framing:

```text
First launch: the academy operating system and coach intelligence engine together.
Roadmap: parent/player experience, booking, payment automation, video/wearables, and additional sport packs.
```

---

## 17. Jira / implementation continuation

Current Jira context from the other chat:

```text
You are working on SCRIPE Football Academy OS Release 1.
Use Jira project SFAOCR1 only:
SCRIPE Football Academy OS - Clean Release 1
Ignore the old SCRUM project completely.
Start from SFAOCR1-12.
Do not start coding yet.
```

Agent’s first task:

1. Read `SFAOCR1-1` Master Plan.
2. Read `SFAOCR1-12` and all subtasks.
3. Audit current repository deeply.
4. Compare the codebase against the SCRIPE Release 1 plan.
5. Produce detailed implementation plan before changes.

Do not let the agent implement before audit.

---

## 18. Repository/documentation governance requested

The user wants the agent to clean and organize repository knowledge over time, but not recklessly.

Agent should audit:

- duplicate docs
- outdated docs
- old repo URLs
- old project names
- duplicated showcase outputs
- obsolete vertical files
- conflicting rules between `AGENTS.md`, `CODEX.md`, `CLAUDE.md`
- old Pitchmark personal references
- wrong product wording
- generated artifacts that should be archived
- source-of-truth confusion

Do not delete anything without approval.

Output categories:

- Keep
- Update
- Archive
- Move
- Delete only after approval
- Needs human decision

---

## 19. Files to add to repository

Place these two files somewhere obvious, ideally repo root or `/guides` plus referenced from `AGENTS.md`:

- `SCRIPE_AI_CONTEXT_MASTER.md`
- `SCRIPE-Vertical/football-academy-os/SCRIPE_SHOWCASE_AND_FOOTBALL_OS_CONTINUATION_GUIDE.md`

Also consider a vertical folder structure:

```text
SCRIPE-Vertical/
  showcase/
  docs/
  validation/
  pilot/
  research/
```

Do not move until the agent audits current repo structure.

---

## 20. Next chat prompt

Use this prompt in a new ChatGPT chat:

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

إحنا عايزين نشتغل على Showcase / Product Story / UI / UX / Architecture / MVP / Roadmap للـ Football Academy OS.

لازم تلتزم بالآتي:
- Football is the wedge, SCRIPE is the platform.
- SCRIPE ليس تطبيق مدرب فقط، لكنه Academy Operating System كامل.
- Pitchmark القديم مجرد مرجع لمحرك المدرب والملعب والتفاعل، مش المنتج النهائي.
- لازم نحتفظ بجوهر محرك Pitchmark:
  - 11 لاعب
  - ملعب تفاعلي
  - trial player
  - fixed player
  - 7 evaluation modes
  - 11v11 scrimmage/match
  - forms تتغير حسب mode
  - forms تتغير حسب المركز/الدور
  - player history
  - progress tracking
  - reports
- ولازم نضيف فوقه SCRIPE:
  - Academy Dashboard
  - CRM
  - HRMS
  - Finance
  - Player Management
  - Attendance
  - Analytics
  - Documents
  - WorkManagement
  - Workflow
  - Manual payment activation
  - Role/permission model
  - Multi-tenant foundation

قبل ما تعمل أي output:
1. لخّصلي بسرعة إنت فهمت إيه.
2. قولّي آخر نقطة واقفين عندها.
3. قولّي هتشتغل على إيه بالظبط.
4. بعدها نبدأ التنفيذ.
```

---

## 21. Agent prompt summary

For Antigravity/Codex/Claude/Gemini agents, use the long audit prompt previously created in chat, or summarize it as:

```text
Read. Audit. Map. Plan. Do not modify yet.
Use Jira SFAOCR1 only. Start from SFAOCR1-12. Ignore old SCRUM. Read SFAOCR1-1 and SFAOCR1-12/subtasks. Audit docs, code, repository structure, and current modules. Compare actual code against SCRIPE Football Academy OS Release 1. Produce no-code audit and implementation plan. Do not implement until approved. Preserve SCRIPE horizontal-first architecture and tenant/subtenant/branch semantics.
```

---

## 22. Golden rules

```text
Never start from scratch.
Never turn SCRIPE into a generic CRM/ERP/sports app.
Never treat Pitchmark as the product.
Never make Academy Portal later.
Never create sports-specific duplicates of horizontal modules.
Never collapse Staff/User/Contact/Player.
Never confuse Tenant/SubTenant/Branch.
Never implement before audit/plan.
Never delete repo docs/artifacts without approval.
Always keep Football as the wedge and SCRIPE as the platform.
Always show Academy OS + Coach Intelligence together.
Always preserve dark SCRIPE branding.
Always distinguish Release 1 from roadmap.
Always be honest about what exists in code vs docs.
```
