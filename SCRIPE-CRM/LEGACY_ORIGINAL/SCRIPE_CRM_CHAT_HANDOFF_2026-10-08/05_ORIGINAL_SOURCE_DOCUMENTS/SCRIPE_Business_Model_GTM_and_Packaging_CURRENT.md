# SCRIPE Business Model, GTM, and Packaging — Current Reference

> **Document role:** Commercial strategy, packaging, buyer, sales-motion, pricing-hypothesis, pilot, and expansion reference.  
> **Status:** Governing commercial model with validation-required pricing assumptions.  
> **Rule:** This document defines how SCRIPE may be sold and tested. It does not create a contractual price promise.

---

# 1. Commercial Thesis

SCRIPE should not enter the market as “another sports app.”

It should enter through operator pain:

```text
Manual bookings
+ WhatsApp and phone requests
+ spreadsheet schedules
+ duplicated customer and athlete records
+ weak payment visibility
+ inconsistent academy operations
+ unstructured coach judgment
```

The commercial product is a connected operating system, sold in composable capability packs.

---

# 2. Product Packages

## SCRIPE Venue

### Buyer

- sports facility owner;
- venue operator;
- sports center;
- club operations department;
- school or university sports facility;
- municipality or managed sports complex.

### Core promise

Run resources, bookings, recurring clients, prices, payments, check-in, and utilization without schedule conflicts or fragmented records.

### Core included capabilities

- organization/site structure;
- Party customer/booker/payer;
- facility/resource registry;
- availability and closures;
- one-off booking;
- recurring series;
- block agreements;
- pricing;
- receivables and payments;
- communication;
- operational analytics.

---

## SCRIPE Academy

### Buyer

- independent sports academy;
- club academy;
- multi-sport operator;
- franchise or academy network;
- school sports program.

### Core promise

Run athletes, guardians, programs, enrollment, groups, sessions, attendance, fees, coaches, and locations across multiple sports.

### Core included capabilities

- Party and guardian relationships;
- HRMS staff profiles;
- sports and disciplines;
- athletes;
- programs and offerings;
- enrollment;
- groups and coach assignments;
- sessions and attendance;
- finance integration;
- communication;
- analytics.

---

## SCRIPE Football Intelligence

### Buyer

- football academy;
- technical director;
- club development department;
- football program inside a broader academy.

### Core promise

Turn repeated coach observation into structured, explainable evidence for evaluation, position trials, position decisions, and development.

### Core included capabilities

- football taxonomy;
- formation and pitch context;
- quick and detailed evaluations;
- repeated observations;
- Position Trial;
- fit snapshots;
- head-coach review;
- fixed-position baseline;
- development plans;
- internal reports;
- Flutter coach workflow.

---

## SCRIPE Club

A commercial bundle for organizations operating more than one business model.

```text
SCRIPE Club
= Venue + Academy + optional Football Intelligence
```

It must not create duplicate domains or a rigid tenant type.

---

# 3. Packaging Principles

1. Package by business outcome, not by database table.
2. Allow a tenant to activate one or several packs.
3. Keep Platform Edition and capability-pack access inside Entitlements.
4. Keep tenant-created offers and prices inside Catalog & Pricing.
5. Keep tenant-customer money inside Finance.
6. Do not create dozens of tiny add-ons before customer evidence.
7. Keep enterprise controls available without forcing small operators into a complex setup.
8. Usage limits must be understandable and tied to real cost or operational value.

---

# 4. Recommended Initial Commercial Packaging

## Pilot

Designed for a controlled implementation with founder-led onboarding.

Possible scope:

- one legal organization;
- one or a few sites;
- limited operators;
- selected mandatory workflows;
- migration/import assistance;
- weekly feedback and issue review;
- explicit pilot success criteria.

Commercial form may be:

- paid setup + reduced subscription;
- fixed paid pilot;
- design-partner agreement;
- refundable implementation deposit only when strategically justified.

Free pilots should be exceptional because they reduce buyer commitment and produce weak feedback.

## Growth

For serious single-site or multi-site operators.

Includes:

- standard workflows;
- multiple roles;
- configurable policies;
- analytics;
- communication;
- imports;
- documented support SLA.

## Scale

For clubs, networks, franchise groups, institutions, and larger operators.

Includes:

- advanced organizational scope;
- higher limits;
- delegated administration;
- multiple sites/branches;
- advanced audit and compliance controls;
- integrations;
- premium support;
- migration and rollout services.

---

# 5. Pricing Model Hypotheses

Pricing must be validated through interviews and pilots. Candidate models:

## Venue

```text
Base subscription
+ active sites/resources
+ optional transaction or payment-provider economics
+ premium integrations/support
```

Avoid charging purely per booking at the beginning if it makes operators fear adoption or creates reconciliation disputes.

## Academy

```text
Base subscription
+ active athletes or active enrollments
+ branches/sites
+ optional Football Intelligence pack
```

Active-athlete pricing must be simple, predictable, and season-aware.

## Football Intelligence

```text
Add-on per active football athlete
or
add-on per academy/branch tier
```

A per-coach-only price may underprice the evidence value and discourage broad adoption.

## Enterprise

```text
Annual contract
+ implementation/migration
+ negotiated limits
+ support tier
+ integration scope
```

---

# 6. Revenue Streams

## Primary

- recurring SaaS subscription;
- capability-pack subscription;
- enterprise annual contract.

## Secondary

- onboarding and implementation;
- data migration/import;
- custom integration;
- premium support;
- training and certification programs;
- optional gateway/transaction economics when legally and commercially ready.

## Future, not assumed

- public marketplace commission;
- cross-tenant settlement;
- extension marketplace economics;
- benchmark/data products;
- sport-specific intelligence packs beyond football.

---

# 7. Go-to-Market Sequence

## Stage 1 — Founder-led discovery

Interview:

- facility owners;
- booking/reception staff;
- academy owners;
- academy administrators;
- technical directors;
- coaches;
- finance/admin staff.

Focus on:

- current workflow;
- failure cost;
- workarounds;
- switching triggers;
- buying authority;
- budget;
- seasonality;
- data migration;
- trust and support.

## Stage 2 — Design partners

Select operators with:

- a real recurring pain;
- access to daily users;
- willingness to share workflows and data samples;
- a clear decision-maker;
- commitment to weekly validation;
- realistic operational complexity.

## Stage 3 — Controlled paid pilots

Pilot one Venue journey and one Academy journey before broad acquisition.

## Stage 4 — Reference customers

Create proof around:

- fewer conflicts;
- faster booking;
- cleaner receivables;
- better attendance capture;
- lower administrative workload;
- structured football evidence.

## Stage 5 — Repeatable sales motion

Build:

- product-family demos;
- buyer-specific pitch decks;
- implementation checklist;
- ROI calculator;
- security/compliance pack;
- migration templates;
- partner playbook.

---

# 8. Market Entry Positioning

## Venue positioning

```text
Run the venue, not just the calendar.
```

## Academy positioning

```text
One operating system for athletes, guardians, programs, coaches, sessions, attendance, and fees.
```

## Football Intelligence positioning

```text
Turn coach observation into structured development evidence.
```

## Complete platform positioning

```text
The operating system for connected sports businesses.
```

---

# 9. ICP Priority

## Priority 1

- independent multi-resource venues;
- growing football academies;
- multi-sport academies;
- clubs operating both facilities and academies.

## Priority 2

- academy networks;
- schools/universities with sports operations;
- managed sports centers;
- club technical departments.

## Later

- municipalities;
- federations;
- large franchise networks;
- cross-tenant booking networks;
- public marketplace operators.

---

# 10. Sales Objections

| Objection | Response direction |
|---|---|
| We use WhatsApp and Excel | Show workflow fragmentation, conflict, receivable, audit, and reporting costs. |
| Our staff will not learn a complex system | Demonstrate role-specific daily workflows and guided onboarding. |
| We only need booking | Start with Venue; preserve expansion without forcing Academy. |
| We only need academy management | Start with Academy; external venue support avoids forced Facility adoption. |
| We already have a booking marketplace | SCRIPE is operator system of record; consumer channel may integrate later. |
| Coaches will not enter data | Design fast mobile workflows, offline support, defaults, and evidence reuse. |
| We fear vendor lock-in | Provide export, stable contracts, audit, and documented migration policy. |
| Online payments are difficult locally | Manual/cash/transfer recording is first-class; gateways are optional activation. |

---

# 11. Pilot Scorecard

## Venue

- booking creation time;
- conflict incidents;
- recurring-booking setup time;
- payment/receivable visibility;
- cancellation handling;
- resource utilization visibility;
- operator satisfaction.

## Academy

- athlete/guardian duplication;
- enrollment processing time;
- attendance completion rate;
- coach/admin workload;
- fee visibility;
- session-location reliability;
- retention and capacity visibility.

## Football Intelligence

- coach capture completion;
- evidence completeness;
- trial review quality;
- time to decision;
- head-coach trust;
- offline sync reliability;
- explainability of conclusions.

---

# 12. Expansion Strategy

```text
Venue
→ more sites/resources
→ agreements
→ integrations
→ public channels

Academy
→ more branches/sports
→ parent-safe communication
→ portals
→ advanced finance

Football Intelligence
→ deeper reporting
→ video/wearable references
→ additional sport intelligence packs

Club
→ cross-business dashboards
→ internal cost allocation
→ enterprise governance
```

Expansion must follow proven operational usage, not speculative feature volume.
