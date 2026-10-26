# SCRIPE Product Knowledge Base

> **Document Role:** Human-readable product and business knowledge base for SCRIPE.
>
> **Purpose:** Explain what SCRIPE is, what it sells, who it serves, how the product is structured, what the first release includes, what is deferred, and how every major audience should understand the platform.
>
> **Audience:** Founder, product team, engineering agents, designers, sales, marketing, investors, advisors, QA, support, and future team members.
>
> **Important:** This file is not the technical source of truth for implementation details. It summarizes and translates the authoritative blueprints into usable product knowledge.
>
> **Primary Sources:**  
> `SCRIPE_Ultimate_Master_Blueprint.md`  
> `SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md`  
> `SCRIPE_Facility_Operations_and_Booking_MVP_Execution_Blueprint.md`  
> `SCRIPE_Multi_Sport_Academy_Operations_MVP_Execution_Blueprint.md`  
> `SCRIPE_Football_Intelligence_MVP_Execution_Blueprint.md`  
> `SCRIPE_Revised_Phase_2_Sports_Operations_Business_and_Product_Kernel_Super_Plan.md`  
> `SCRIPE_Ultimate_Implementation_Master_Plan.md`

# 1. One-Sentence Definition

SCRIPE is a modular Sports Operations OS that helps venues, academies, and clubs run facilities, bookings, multi-sport academy operations, and football-specific coach intelligence on top of a reusable multi-tenant enterprise platform.

# 2. Short Product Pitch

SCRIPE turns fragmented sports operations into one connected operating system.

A venue can manage its facilities, resources, recurring bookings, payments, and utilization.  
An academy can manage athletes, guardians, programs, enrollments, groups, sessions, attendance, fees, and development.  
A football academy can add coach intelligence: pitch layouts, evaluations, position trials, position-fit scoring, and offline coach workflows.

SCRIPE is not only a calendar, not only a coach app, and not only an ERP template. It is a product family built for sports operations, with a horizontal foundation that can expand beyond the first sports verticals.

# 3. Product Family

```text
SCRIPE Sports Operations OS
├── SCRIPE Venue
│   ├── Facility Operations
│   └── Resource Scheduling & Booking
│
├── SCRIPE Academy
│   └── Multi-Sport Academy Operations
│
└── SCRIPE Football Intelligence
    └── Football-specific Coach Intelligence
```

| Product | Primary Buyer | Primary Users | Primary Value |
| --- | --- | --- | --- |
| SCRIPE Venue | Facility owner/operator, club operations manager | Front desk, facility manager, finance/admin staff | Run bookable sports resources, prevent conflicts, manage recurring clients, track payments and utilization. |
| SCRIPE Academy | Academy owner/director, club academy manager | Academy admin, coaches, technical director, finance staff | Operate multi-sport programs, athletes, guardians, enrollments, groups, sessions, attendance, and fees. |
| SCRIPE Football Intelligence | Football academy director, technical director, head coach | Coaches, head coaches, technical staff | Turn coach observations into structured evidence, position trials, fit scores, development plans, and reports. |

# 4. What SCRIPE Is

- A multi-tenant SaaS product family.
- A sports operations operating system.
- A facility and booking operations platform.
- A multi-sport academy management system.
- A football coach intelligence layer.
- A web portal plus mobile coach workflows.
- A platform designed for Arabic/English and RTL/LTR from the beginning.
- A modular system where one tenant can activate Venue, Academy, Football Intelligence, or a combined Club bundle.
- A serious enterprise foundation with identity, permissions, entitlements, compliance, integrations, communication, media, finance, analytics, and future extensibility.

# 5. What SCRIPE Is Not

- Not only a coach notebook.
- Not only a booking calendar.
- Not only a payment tracker.
- Not only a generic ERP.
- Not a public marketplace in Release 1.
- Not a parent/player portal in Release 1.
- Not a football-only academy system.
- Not a FIFA-certified product unless legal certification is actually obtained.
- Not an autonomous AI coach replacing human judgment.
- Not a video-analysis or wearables product in Release 1.
- Not a system where every customer, athlete, guardian, or staff member must become a login user.

# 6. Core Strategic Decisions

| Decision | Meaning |
| --- | --- |
| Tenant is not a type | There is no rigid TenantType = Venue/Academy/Club. A tenant is a commercial/security/admin boundary and can activate packs. |
| Booking is Release 1 | Resource booking is not delayed to a future phase. Operator-assisted booking is a core launch workflow. |
| Marketplace is deferred | Public consumer discovery is not required for Release 1. |
| Academy is multi-sport | The academy core supports multiple sports from day one. |
| Football is a pack | Football Intelligence is specialized and does not contaminate generic academy operations. |
| People are separated | Identity User, Party, StaffMember, Athlete, Guardian, Payer, and Coach Profile are separate concepts. |
| Finance truth is separate | Booking and enrollment do not own payments or invoices. Finance owns financial truth. |
| TrainingSession is not Reservation | Academy sessions and facility reservations are linked but not the same aggregate. |
| Offline matters | Coach workflows must work with weak or no connectivity through Flutter offline sync. |
| Evidence matters | Agent execution must verify real code state before claiming Phase 1 or Phase 2 completion. |

# 7. First Release Scope

## 7.1 Mandatory Product Outcomes

- A facility operator can set up sites, facilities, resources, availability, blackouts, maintenance, prices, and operational policies.
- A facility operator can create one-off and recurring bookings for individuals or organizations.
- The system prevents double-booking and over-capacity at the backend/persistence level.
- The system supports block-booking agreements for academies, clubs, or recurring customers.
- The system supports price calculation, deposits, invoices, manual payments, receipts, and receivable status.
- An academy can manage multiple sports and multiple athlete participations.
- An academy can manage guardians, payers, emergency contacts, and authorized pickup people.
- An academy can create programs, offerings, enrollments, groups, sessions, and attendance.
- An academy can link sessions to owned facilities, partner venue reservations, or external non-SCRIPE venues.
- A coach can use mobile workflows for sessions, attendance, and football evidence.
- Football Intelligence supports pitch builder, formations, evaluations, position trials, scoring, review, fixed positions, and development plans.
- The product supports English and Arabic with proper RTL handling.

## 7.2 Deferred Scope

- Public booking marketplace.
- Consumer sports discovery network.
- Full parent portal.
- Full player portal.
- Broad public mobile booking.
- Automated AI coaching decisions.
- Video analysis.
- Wearables.
- Advanced medical/nutrition platform.
- Full ERP finance.
- Payroll and recruitment.
- Full CRM sales pipelines.
- Inventory breadth.
- Equipment marketplace.

# 8. Target Customer Profiles

| Segment | Pain | Why SCRIPE Fits |
| --- | --- | --- |
| Independent sports venue | Manual bookings, WhatsApp chaos, double bookings, poor payment visibility. | SCRIPE Venue organizes resources, bookings, recurrence, payments, and utilization. |
| Football academy | Attendance, player development, coach consistency, parent records, weak evidence for decisions. | SCRIPE Academy plus Football Intelligence turns operations and coaching into structured workflows. |
| Multi-sport academy | Different sports, groups, coaches, enrollments, and schedules spread across spreadsheets. | SCRIPE Academy is sport-neutral and supports multiple sports for the same athlete. |
| Sports club | Venue operations and academy operations are connected but managed in separate tools. | SCRIPE can activate Venue + Academy + Football Intelligence under one tenant or connected tenants. |
| Large academy network | Branches, staff permissions, reports, governance, and standardization. | SCRIPE’s tenant, organization, entitlement, analytics, and permission architecture supports scale. |

# 9. Key Personas

| Persona | Needs |
| --- | --- |
| Owner / Managing Director | Wants revenue visibility, professional operations, reduced chaos, and a product they can confidently show parents, partners, or investors. |
| Facility Manager | Wants resource availability, booking status, recurring agreements, payments, check-in, cancellations, and utilization. |
| Front Desk / Operations Staff | Wants a fast way to register customers, check availability, create bookings, collect deposits, issue receipts, and handle conflicts. |
| Academy Director | Wants enrollment visibility, coach workload, session completion, attendance, fee status, retention, and parent/guardian data. |
| Technical Director / Head Coach | Wants consistent evaluation methodology, player progress evidence, position decisions, and coach accountability. |
| Daily Coach | Wants a mobile app that works on the pitch, even offline, for roster, attendance, pitch layout, and evaluations. |
| Finance/Admin Staff | Wants invoices, payments, receipts, deposits, balances, overdue status, and audit trails. |
| Guardian / Parent | Not a Release 1 portal user, but their data, communication preferences, consent, payments, and relationships are managed. |

# 10. Product Modules in Plain English

| Module / Context | Plain-English Meaning |
| --- | --- |
| Identity | Who can log in, what tenant they are acting in, what role they have, and what devices/sessions are valid. |
| Entitlements | Which SCRIPE packs and limits a tenant has paid for or is allowed to use. |
| Compliance | What data is sensitive, who can access it, how long it is retained, and what gets audited. |
| Communication | Emails, SMS, WhatsApp-ready abstractions, templates, preferences, and delivery logs. |
| Integrations | API keys, webhooks, provider connections, external systems, and machine-to-machine communication. |
| Media | Files, images, evidence attachments, temporary access links, and storage policy. |
| Organization | Legal entities, business units, branches, sites, departments, and teams. |
| Party | People and organizations as customers, guardians, payers, bookers, partners, and contacts. |
| HRMS | Staff business profiles, employment, assignments, availability, qualifications, and competencies. |
| Facility Operations | Operational description of venues, facilities, resources, amenities, and policies. |
| Scheduling & Booking | Time allocation, capacity, reservations, recurrence, conflicts, check-in, and booking states. |
| Catalog & Pricing | What is sold and how the price is calculated. |
| Finance | Invoices, payments, receipts, credits, refunds, balances, and receivables. |
| Academy Operations | Programs, offerings, enrollments, groups, sessions, attendance, and fees. |
| Sports Core | Sport-neutral athlete participation, generic assessments, metrics, and development primitives. |
| Football Intelligence | Football-specific positions, pitch zones, evaluations, trials, scoring, review, and development. |
| WorkManagement | Generic tasks, notes, comments, follow-ups, and activity collaboration. |
| Analytics | Dashboards, reports, KPIs, projections, and exports. |

# 11. SCRIPE Venue

## 11.1 Core Promise

SCRIPE Venue helps a sports facility stop running bookings through scattered calls, WhatsApp messages, spreadsheets, and memory. It gives the operator a structured way to define resources, control availability, avoid conflicts, manage recurring clients, collect money, and understand utilization.

## 11.2 Core Capabilities

- Venue/site/facility setup.
- Bookable resource definition.
- Exclusive, shared-capacity, partitioned, named-unit, composite, and alternative resource models.
- Working hours and availability.
- Blackouts and maintenance.
- One-off booking.
- Temporary hold.
- Recurring booking.
- Block-booking agreement.
- Conflict prevention.
- Customer, booker, and payer references.
- Pricing and contract rates.
- Deposit, invoice, payment, and receipt.
- Check-in, completion, no-show, cancellation, incidents.
- Utilization, revenue, occupancy, and agreement reporting.

## 11.3 Example Venue Story

A padel club receives a WhatsApp request for every Tuesday at 8 PM for the next three months. The operator opens SCRIPE, checks court availability, creates a recurring reservation, applies a customer agreement rate, collects a deposit, issues a receipt, and sees all future occurrences on the calendar. If one court is closed for maintenance, SCRIPE shows impacted bookings and the operator can reschedule or propose an alternative court.

# 12. SCRIPE Academy

## 12.1 Core Promise

SCRIPE Academy helps academies organize athletes, guardians, payers, programs, enrollments, groups, sessions, attendance, fees, and development across multiple sports without duplicating people or relying on disconnected spreadsheets.

## 12.2 Core Capabilities

- Multi-sport registry.
- Athlete profile.
- Multiple sport participations for one athlete.
- Guardian and payer relationships.
- Emergency contacts and authorized pickup.
- Programs and program offerings.
- Enrollment lifecycle.
- Training groups and rosters.
- Coach assignments.
- Training sessions.
- Attendance.
- Academy fees.
- Generic assessments.
- Development plans.
- Owned, rented, partner, and external venue references.
- Academy dashboards and reports.

## 12.3 Example Academy Story

A child joins both football and swimming under the same academy. SCRIPE stores one athlete profile, links the child to guardians and a payer, enrolls the child in two sport-specific offerings, assigns them to different training groups, records attendance in each sport, tracks fees, and keeps sensitive guardian or medical notes restricted by permission.

# 13. SCRIPE Football Intelligence

## 13.1 Core Promise

SCRIPE Football Intelligence turns repeated coach observations into structured football evidence. It helps coaches evaluate players in context, test positions over time, explain position-fit decisions, and build development plans without pretending to replace human coaching judgment.

## 13.2 Core Capabilities

- Football athlete profile.
- Positions and role styles.
- Formations and formation slots.
- Pitch zones.
- Interactive pitch builder.
- Player segments.
- Football metric library.
- Quick evaluations.
- Detailed evaluations.
- Evaluation templates and versions.
- Position Trial lifecycle.
- Evidence completeness.
- Position Fit scoring.
- Confidence and explainability.
- Head coach review.
- Override with reason.
- Fixed position baseline.
- Football development plan.
- Coach reports.
- Offline Flutter capture and sync.

## 13.3 Example Football Story

A coach thinks a player may fit as a defensive midfielder instead of a fullback. Instead of making a one-session decision, SCRIPE starts a Position Trial. Across several sessions, coaches record evidence on scanning, passing, positioning, press resistance, tactical discipline, and physical readiness. SCRIPE calculates a transparent Position Fit snapshot with confidence, then the head coach reviews the evidence and either fixes the position, extends the trial, or suggests an alternative.

# 14. Packaging Logic

## 14.1 Product Packs

| Pack | Who Buys It | What It Unlocks |
| --- | --- | --- |
| SCRIPE Venue | Sports facilities and clubs | Facility setup, resources, bookings, agreements, pricing, payments, utilization. |
| SCRIPE Academy | Academies and clubs | Athletes, guardians, programs, enrollments, groups, sessions, attendance, fees. |
| SCRIPE Football Intelligence | Football academies and clubs | Pitch builder, football evaluations, position trials, scoring, reports, Flutter coach intelligence. |
| SCRIPE Club Bundle | Clubs operating both facilities and academies | Venue + Academy + optional Football Intelligence under one operating model. |

## 14.2 Packaging Axes

- Number of active athletes.
- Number of bookable resources.
- Number of staff/coaches.
- Number of branches/sites.
- Number of active bookings per month.
- Number of academy programs/groups.
- Football Intelligence enabled or not.
- Flutter coach seats.
- Advanced analytics and exports.
- Storage/media limits.
- Integrations and API usage.

# 15. Pricing Guidance

Pricing should remain simple during validation. The first commercial goal is not to create a complex pricing machine; it is to prove that venues and academies will use and pay for the operating system.

Recommended early pricing direction:

- Start with pilot pricing or founder-customer packages.
- Separate Venue, Academy, and Football Intelligence as recognizable value packs.
- Support manual payments and invoices before relying on online payment automation.
- Avoid promising revenue share, marketplace commission, or payment facilitation before legal and operational readiness.
- Use quotas for scale, not as confusing micro-pricing.

# 16. Buyer Messaging

## 16.1 For Facility Operators

Stop losing bookings in WhatsApp and spreadsheets. SCRIPE gives your team one place to manage sports resources, recurring customers, availability, payments, check-ins, and utilization.

## 16.2 For Academy Owners

Run your academy like a professional operation: athletes, guardians, programs, groups, sessions, attendance, fees, coaches, and reports in one system.

## 16.3 For Football Directors

Standardize football development with structured coach evidence, position trials, explainable position fit, and development plans—without replacing the coach.

## 16.4 For Clubs

Operate facilities and academies together without forcing everything into one messy module. SCRIPE connects venue operations, academy programs, payments, and football intelligence through a modular platform.

# 17. Positioning Statements

- Sports operations, not generic ERP.
- Operator-assisted booking first, marketplace later.
- Multi-sport academy core, football intelligence pack.
- Built for real-world sports operations in environments where WhatsApp, manual payments, and offline coaching still matter.
- Enterprise-grade structure without enterprise-level adoption pain.
- Arabic/English and RTL-ready from the foundation.

# 18. Claims Policy

## 18.1 Safe Claims

- SCRIPE is designed for sports venues, academies, and football development workflows.
- SCRIPE supports operator-assisted booking in Release 1.
- SCRIPE Academy is designed to support multiple sports.
- SCRIPE Football Intelligence is designed to structure coach observations and position-trial evidence.
- SCRIPE is built on a multi-tenant modular platform.
- SCRIPE is designed for English/Arabic and RTL/LTR use.

## 18.2 Unsafe Claims Unless Proven

- FIFA-certified.
- Officially endorsed by any federation or club.
- AI automatically discovers professional players.
- Guaranteed player improvement.
- Fully autonomous coaching intelligence.
- Marketplace with available venues if that network is not live.
- Payment facilitator or escrow service unless legal/payment operations are ready.
- Medical, nutrition, or injury-management compliance unless implemented and reviewed.

# 19. Common Misunderstandings

| Misunderstanding | Correction |
| --- | --- |
| SCRIPE is just a football app. | Football Intelligence is one pack. SCRIPE also includes Venue and Multi-Sport Academy operations. |
| Booking is later. | Operator-assisted booking is a Release 1 core capability. |
| Academy means football academy only. | Academy Core is multi-sport; football is specialized. |
| Every person is a user. | Many people are Party, Athlete, Guardian, Payer, or Staff records without login accounts. |
| Finance can live inside Booking. | Finance owns invoices, payments, receipts, and receivables. |
| Training session equals reservation. | They are linked but separate. |
| Marketplace is needed to make booking useful. | A facility can get value from internal/operator-assisted booking before public marketplace. |
| Phase 1 is fully verified because modules exist. | Phase 1 must be audited and carryovers closed by evidence. |

# 20. Product Language Glossary

| Term | Meaning |
| --- | --- |
| Tenant | Independent commercial/security/admin/data boundary in SCRIPE. |
| Capability Pack | A product capability set a tenant can activate, such as Venue, Academy, or Football Intelligence. |
| Party | A person or organization in business context, separate from login identity. |
| Athlete | A sports participant profile, not necessarily a login user. |
| Guardian | A relationship role connected to an athlete, not automatically an account. |
| Payer | The party responsible for payment; may differ from guardian. |
| Booker | The person who creates or requests a booking. |
| StaffMember | Business staff profile in HRMS. |
| CoachSportProfile | Sports-specific profile for a coach, linked to StaffMember. |
| Site | A physical or operational site in the organization/facility model. |
| Facility | An operational facility that contains bookable resources. |
| BookableResource | A resource that can be reserved, such as a court, pitch, lane, room, or hall. |
| Reservation | A booking allocation for a resource and time. |
| ReservationSeries | A scheduling construct for recurring reservations. |
| BlockBookingAgreement | A commercial agreement that may generate or justify recurring reservations. |
| Program | Reusable academy training concept. |
| ProgramOffering | A concrete seasonal/site/level intake of a program. |
| TrainingGroup | Operational cohort of athletes for training. |
| TrainingSession | Actual coaching event with roster, objectives, attendance, and notes. |
| PositionTrial | Football-specific process for gathering evidence before fixing a player position. |
| PositionFit | Snapshot score and explanation for how well a player fits a football position. |

# 21. Mandatory User Journeys

1. Venue operator creates a site, facility, and resource.
2. Venue operator creates a one-off booking for an individual customer.
3. Venue operator creates a recurring booking for an organization.
4. System prevents booking a full pitch and half pitch at overlapping times.
5. Venue operator records payment and receipt for a booking.
6. Venue operator checks in and completes a reservation.
7. Academy creates an athlete with guardian and payer.
8. Academy enrolls one athlete in two sports.
9. Academy creates a program offering and training group.
10. Academy schedules and completes a training session.
11. Coach records attendance.
12. Academy links a session to an internal reservation.
13. Academy records an external venue reference.
14. Football coach opens assigned session on Flutter.
15. Football coach places players on pitch builder.
16. Football coach submits an evaluation offline.
17. Head coach reviews a position trial.
18. System creates fixed-position development plan.

# 22. Release Readiness in Plain English

SCRIPE is release-ready only when the product can be demonstrated through real operational stories, not just screens.

A pilot customer should be able to say:

- I can run my venue booking day through SCRIPE.
- I can run my academy attendance and enrollments through SCRIPE.
- My coaches can capture useful football evidence through SCRIPE.
- My staff understand what to do.
- The system prevents dangerous mistakes.
- Permissions and sensitive data feel trustworthy.
- Arabic and English usage is usable.
- Reports help me understand operations.

# 23. Support and Onboarding Notes

- Early customers may need data import from Excel or manual setup support.
- WhatsApp remains part of real-world operations; SCRIPE should organize data created from WhatsApp interactions instead of pretending WhatsApp does not exist.
- Manual payment is acceptable in early release if properly tracked and audited.
- The first customers should be selected for willingness to collaborate and provide feedback.
- Training should focus on real workflows: create booking, receive payment, enroll athlete, take attendance, run evaluation.
- Avoid presenting every future feature during early onboarding. Sell the operational loop that exists.

# 24. Internal Team Rules

- Do not describe SCRIPE as Football-only.
- Do not describe SCRIPE as generic ERP.
- Do not promise public marketplace in Release 1.
- Do not promise AI decisions.
- Do not mix customer payment logic into booking/enrollment modules.
- Do not create duplicate person models for each use case.
- Do not skip Arabic/RTL.
- Do not call Phase 1 fully complete unless the Agent verifies it by evidence.
- Do not use old project files when they conflict with the current blueprint stack.

# 25. FAQ

| Question | Answer |
| --- | --- |
| Is SCRIPE a venue booking system? | Partly. SCRIPE Venue is one major product pack, but SCRIPE also includes Academy Operations and Football Intelligence. |
| Is SCRIPE only for football? | No. Academy Operations are multi-sport. Football Intelligence is the first specialized intelligence pack. |
| Is public booking included? | Not in Release 1. Release 1 focuses on operator-assisted booking. Public discovery can come later. |
| Can one tenant run a club with facilities and academies? | Yes. A tenant can activate multiple packs if it represents the same commercial/admin/security boundary. |
| Does every athlete need a login? | No. Athlete is an operational profile. Login is optional and deferred depending on portal strategy. |
| Can guardian and payer be different? | Yes. SCRIPE separates guardian, payer, emergency contact, and authorized pickup roles. |
| Does SCRIPE replace coaches? | No. Football Intelligence structures coach evidence and supports review. It does not replace coaching judgment. |
| Can the coach app work offline? | It must support offline-first workflows for assigned sessions and evidence capture. |
| Does SCRIPE handle money? | Release 1 supports operational finance slices such as invoices, payments, deposits, and receipts. Payment-provider depth depends on implementation readiness. |
| What should agents read first? | The Ultimate Master Blueprint, Release 1 Blueprint, specialized MVP blueprints, Phase 1 As-Built report, Revised Phase 2 plan, and Ultimate Implementation Master Plan. |

# 26. File Usage Guidance

| File | Use |
| --- | --- |
| SCRIPE_Ultimate_Master_Blueprint.md | Full product and architecture constitution. |
| SCRIPE_Sports_Operations_OS_Release_1_Master_Execution_Blueprint.md | Release 1 scope and acceptance. |
| SCRIPE_Facility_Operations_and_Booking_MVP_Execution_Blueprint.md | Venue/booking detailed implementation truth. |
| SCRIPE_Multi_Sport_Academy_Operations_MVP_Execution_Blueprint.md | Academy detailed implementation truth. |
| SCRIPE_Football_Intelligence_MVP_Execution_Blueprint.md | Football Intelligence detailed implementation truth. |
| SCRIPE_Phase_1_As_Built_Completion_and_Carryover_Master_Report.md | How to audit and close Phase 1 correctly. |
| SCRIPE_Revised_Phase_2_Sports_Operations_Business_and_Product_Kernel_Super_Plan.md | Phase 2 execution sequence. |
| SCRIPE_Ultimate_Implementation_Master_Plan.md | Engineering operating model. |
| This Product Knowledge Base | Fast human understanding and internal alignment. |

# 27. Final Summary

SCRIPE should be understood as a serious sports operations platform, not a loose collection of modules.

The first release proves the product through three connected pillars:

1. Venues can run resources and bookings.
2. Academies can run multi-sport operations.
3. Football programs can add coach intelligence.

The long-term platform can expand, but Release 1 must win trust through clear, working, operational workflows.

# Appendix A — Approved Short Copy Blocks

## Short homepage-style copy

SCRIPE helps sports venues, academies, and clubs run operations in one connected system: resources, bookings, athletes, programs, sessions, attendance, payments, and football coach intelligence.

## Venue copy

Manage sports facilities with confidence: resources, availability, recurring bookings, payments, check-ins, and utilization in one operator-friendly platform.

## Academy copy

Run a multi-sport academy without spreadsheets: athletes, guardians, programs, enrollments, groups, sessions, attendance, fees, and reports.

## Football copy

Structure football development with pitch-based coaching, evaluations, position trials, explainable position fit, and development plans.

## Investor-style copy

SCRIPE is building a modular Sports Operations OS that starts with a focused Release 1 across venues, academies, and football intelligence, while retaining a reusable enterprise SaaS foundation for future vertical expansion.

# Appendix B — Do / Do Not Language

| Use This | Avoid This |
| --- | --- |
| Sports Operations OS | Generic ERP |
| Operator-assisted booking | Marketplace-first booking |
| Multi-sport academy core | Football-only academy core |
| Football Intelligence Pack | AI coach replacement |
| Structured coach evidence | Guaranteed talent discovery |
| Tenant capability packs | Tenant type hardcoding |
| Party / Athlete / Guardian separation | Everyone is a User |
| Finance owns payments | Booking owns payment truth |

# Appendix C — Quick Onboarding Checklist

- [ ] KB-01: Read the One-Sentence Definition.
- [ ] KB-02: Understand the three product pillars: Venue, Academy, Football Intelligence.
- [ ] KB-03: Understand that Booking is Release 1.
- [ ] KB-04: Understand that Academy is multi-sport.
- [ ] KB-05: Understand that Football is a specialized pack.
- [ ] KB-06: Understand that people are separated from login identities.
- [ ] KB-07: Understand that Finance owns money truth.
- [ ] KB-08: Understand what Release 1 excludes.
- [ ] KB-09: Read the Product Modules in Plain English.
- [ ] KB-10: Read the Mandatory User Journeys.
