# SCRIPE Project Resources — Canonical Reference Pack Index

> **Status:** CURRENT REFERENCE-PACK CONTROL FILE  
> **Prepared:** 2026-07-17  
> **Purpose:** Define the complete SCRIPE reference pack for new product, business, architecture, design, research, showcase, and implementation conversations.  
> **Important:** This pack explains SCRIPE’s product, decisions, architecture, market thesis, experience, business model, and roadmap. It is not required to function as a daily implementation-status report.

---

# 1. What Project Resources Are

Project Resources are the **durable memory of SCRIPE**.

They answer:

- What is SCRIPE?
- What products does it include?
- Who buys and uses it?
- What problem does it solve?
- What does every module own?
- What is Release 1?
- What is the long-term vision?
- How should the product look and sound?
- How should an agent reason about the system?
- Which files outrank which other files?

They are not intended to contain:

- temporary prompts;
- daily audit reports;
- build outputs;
- one-off troubleshooting notes;
- superseded plans;
- duplicate blueprints;
- temporary handoffs;
- secrets;
- personal data.

---

# 2. Canonical Reference Stack

## Tier A — Core identity and authority

1. `SCRIPE_AI_CONTEXT_MASTER_REFERENCE_PACK_2026-07-17.md`
2. `book.md`
3. `SCRIPE_Ultimate_Master_Blueprint.md`
4. `SCRIPE_Module_Ownership_and_Roadmap_Reconciliation_2026-07-16.md`
5. `SCRIPE_Product_Knowledge_Base.md`

## Tier B — Release and execution

6. `SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md`
7. `SCRIPE_Revised_Phase_2_Sports_Operations_Business_and_Product_Kernel_Super_Plan.md`
8. `SCRIPE_Ultimate_Implementation_Master_Plan.md`

## Tier C — Product-specific execution bibles

9. `SCRIPE_Facility_Operations_and_Booking_MVP_Execution_Blueprint.md`
10. `SCRIPE_Multi_Sport_Academy_Operations_MVP_Execution_Blueprint.md`
11. `SCRIPE_Football_Intelligence_MVP_Execution_Blueprint.md`

## Tier D — Business, market, experience, and brand

12. `SCRIPE_Sports_Operations_OS_Vision_and_Strategy_Bible_CURRENT.md`
13. `SCRIPE_Business_Model_GTM_and_Packaging_CURRENT.md`
14. `SCRIPE_Product_Stories_and_Use_Cases_CURRENT.md`
15. `SCRIPE_Sports_Operations_OS_Market_Research_and_Validation_CURRENT.md`
16. `SCRIPE_Brand_and_Showcase_System_CURRENT.md`
17. `SCRIPE_Visual_System_Resource_Reconciliation_and_Migration_2026-07-18.md`
18. `SCRIPE_Design_Tokens_Reference_2026-07-18.json`

## Tier E — Showcases and visual references

19. `SCRIPE_MASTER_Showcase_EN.html`
20. `SCRIPE_MASTER_Showcase_AR_RTL.html`
21. `logo.png`

---

# 3. Recommended Reading Order

```text
1. AI Context Master
2. book.md
3. Ultimate Master Blueprint
4. Module Ownership Reconciliation
5. Product Knowledge Base
6. Release 1 Master Blueprint
7. Relevant specialized product blueprint
8. Revised Phase 2 Plan
9. Ultimate Implementation Master Plan
10. Vision & Strategy Bible
11. Business Model / GTM
12. Product Stories
13. Market Research & Validation
14. Brand, Product UI, Theme & Showcase System
15. Visual System Reconciliation
16. Design Tokens Reference when implementing UI
17. Relevant showcase (marketing/storytelling only)
```

## Visual authority rule

`SCRIPE_Brand_and_Showcase_System_CURRENT.md` governs both SCRIPE brand expression and the operational product UI theme system.

`SCRIPE_Design_Tokens_Reference_2026-07-18.json` provides a machine-readable neutral-first light/dark reference and must be adapted to the repository's existing design-token implementation rather than copied blindly.

`SCRIPE_Visual_System_Resource_Reconciliation_and_Migration_2026-07-18.md` records the correction from purple-first application surfaces to neutral-first application surfaces with restrained brand accents.

The master showcase HTML files are marketing/storytelling references. They do not override the application color system.

---

A coding agent must additionally read the repository’s own:

```text
AGENTS.md
CLAUDE.md or CODEX.md
current task handoff
current source code, migrations, tests, and runtime configuration
```

---

# 4. Product Family

```text
SCRIPE Sports Operations OS
├── SCRIPE Venue
├── SCRIPE Academy
├── SCRIPE Football Intelligence
└── SCRIPE Club
```

- **SCRIPE Venue** operates facilities, resources, availability, bookings, agreements, pricing, payments, check-in, and utilization.
- **SCRIPE Academy** operates multi-sport programs, athletes, guardians, enrollment, groups, sessions, attendance, fees, and locations.
- **SCRIPE Football Intelligence** adds football-specific evaluations, position trials, evidence, development, reporting, and Flutter coach workflows.
- **SCRIPE Club** is the commercial composition of multiple packs inside one governed operating environment.

---

# 5. Core Ownership Decisions

```text
Identity ≠ Party ≠ HRMS ≠ CRM ≠ Athlete
Entitlements ≠ Catalog & Pricing ≠ Finance
Facility Operations ≠ Resource Scheduling & Booking
TrainingSession ≠ Reservation
Media ≠ Documents
Communication ≠ Integrations
Party ≠ CRM
```

The ownership reconciliation file is mandatory whenever a conversation touches CRM, platform leads, customer plans, pricing, finance, Identity, Entitlements, or Party.

---

# 6. Files That Must Not Be Uploaded as Current Authority

Do not include these in the default pack:

```text
implementation_plan.md
phase1_plan.md
phase2_business_kernel_plan.md
SCRIPE_Sports_Academy_OS_MVP_Execution_Blueprint.md
SCRIPE_Sports_Academy_OS_Ultimate_Vision_Bible.md
SCRIPE_Sports_Academy_OS_Market_Research_Deep_Dive.md
SCRIPE_New_Chat_Context_Brief_Neutral_Vertical_Thinking.md
SCRIPE_AI_CONTEXT_MASTER.md
```

They may remain in an archive for historical archaeology, but must not govern new work.

---

# 7. Optional Resources by Conversation Type

## Product strategy

```text
book.md
Ultimate Master Blueprint
Vision & Strategy Bible
Product Knowledge Base
Business Model / GTM
Market Research
```

## Wave 2B / Venue

```text
Release 1 Blueprint
Facility & Booking Blueprint
Ownership Reconciliation
Phase 2 Plan
Product Stories
Brand System
```

## Wave 2C / Academy

```text
Release 1 Blueprint
Multi-Sport Academy Blueprint
Facility & Booking Blueprint where reservation integration is relevant
Product Stories
Brand System
```

## Wave 2D / Football Intelligence

```text
Release 1 Blueprint
Multi-Sport Academy Blueprint
Football Intelligence Blueprint
Product Stories
Brand System
```

## Website, showcase, or investor material

```text
Product Knowledge Base
Vision & Strategy Bible
Business Model / GTM
Market Research
Brand & Showcase System
English and Arabic Master Showcases
```

---

# 8. Update Policy

A durable reference file should be changed only when one of these changes:

- product identity;
- module ownership;
- Release 1 scope;
- product family;
- commercial packaging;
- architecture constitution;
- market thesis;
- brand system;
- major roadmap sequencing.

Daily implementation progress belongs in the repository, not in this reference pack.

---

# 9. Final Resource-Pack Rule

No AI should choose authority from words such as:

```text
Ultimate
Master
Final
Approved
Locked
Super
```

It must use this index, the explicit authority hierarchy, supersession markers, and repository evidence.
