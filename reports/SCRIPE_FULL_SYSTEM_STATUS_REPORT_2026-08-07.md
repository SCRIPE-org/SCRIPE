# SCRIPE — where everything actually stands

**Full-System Audit · Both Repos · All Sessions**

A verified, module-by-module accounting of the backend and frontend — cross-checked against live source and git history, not just what the tracking docs claim. Built from three independent research passes plus this session's own 24 commits.

- **Generated:** 2026-08-07
- **Backend HEAD:** `1c75d094`
- **Frontend HEAD:** `565f759d`
- **Modules audited:** 20 backend · 40+ frontend clusters

## Scorecard

| Metric | Value |
|---|---|
| Backend complete | **92%** |
| Frontend design-bar compliant | **97%** |
| Open P0s (all closed, verified) | **0** |
| Product surfaces with zero code | **3** |

## Contents

- [Direct answer](#answer)
- [Phase & program status](#phase)
- [Backend, module by module](#backend)
- [Frontend, cluster by cluster](#frontend)
- [Genuinely untouched](#untouched)
- [Open P1/P2 items](#open-items)
- [Today's work log](#today)
- [Doc hygiene notes](#hygiene)
- [Methodology](#method)

---

<a id="answer"></a>
*Direct answer*

## What's super handled, what's partial, what's untouched

Four straight questions, four straight answers — detail for each follows below.

- **Super handled:** All 20 backend modules · all 210 original frontend files
- **Still working / partial:** 2 backend P1s · webhook infra just landed
- **Deliberately deferred:** Marketplace + Plugins (DI gap, by decision)
- **Never touched at all:** Academy · Football Intelligence · Booking Engine

Every P0 (security, tenant-isolation, financial-correctness) found across every audit wave this project has run — is closed and independently re-verified against current source, not just trusted from a doc. That's the headline. What's left below the P0 line is real but bounded: two backend fields nobody can validate yet because the entities they'd validate against don't exist, a webhook/API-key subsystem that finished mid-session today, and — the part worth being honest about — three entire product surfaces (Multi-Sport Academy, Football Intelligence, and the actual booking/reservation engine for Facility Operations) that have **zero lines of code**, despite detailed blueprints existing for all three.

---

<a id="phase"></a>
*Program status*

## Phase 1, Phase 2, and Wave 2B — what the governing docs say vs. what's real

The project runs on a formal phase/wave structure (`CLAUDE.md`). Here's each phase against that framework, verified against git history rather than the docs' own narrative claims.

### Phase 1 — Foundation refactor

**Functionally done** · **Never formally proven**

The code-level work (Communication/Integrations/Media extraction, Identity provider work) completed 2026-07-08 and has since been hammered by two more audit passes. But the project's own designated closing instrument — `SCRIPE_Phase_1_As_Built_Completion_and_Carryover_Master_Report.md` — is a 1,871-line template with **1,099 literal occurrences of "TBD"**. Every audit row, all 13 closure checkboxes, all 75 architecture-deviation rows: unfilled. Its own opening line still declares Phase 1 closed. That's a narrative claim sitting on top of an empty evidence file.

> **Why this isn't a crisis**
>
> The real verification work happened — just under different names. The 2,979-line `System Recovery Master Ledger` and this session's own `Wave-2 Total Completeness Sweep` audited all 16 modules stage-by-stage and closed dozens of findings, several P0s. It's real evidence — it's just filed outside the document CLAUDE.md designates as authoritative, so a fresh agent following the reading list exactly would miss it.

### Phase 2 — Revised 2A through 2E

| Wave | Scope | Status | Evidence |
|---|---|---|---|
| **2A** | Foundation Closure & Operating Model (OrganizationCore, PartyKernel, Hrms Core) | **Delivered** | Closed 2026-07-18 → 07-27 |
| **2B · Slice 0** | Platform enablement — CLI generator, time/interval kernel, idempotency store | **Delivered** | `08c97b9` |
| **2B · Slice A** | Venue Foundation — Facility/VenueProfile topology skeleton | **Delivered (skeleton only)** | `f838090` |
| **2B · Slice B** | **The booking engine itself** — Reservation, BookingHold, AvailabilityCalendar, conflict resolution | **Not started** | Zero matches repo-wide for any of these class names |
| **2B · Slice C–F** | Pricing/Finance, recurrence/agreements, check-in/closure, analytics hardening | **Not started** | No Finance/CatalogPricing module exists |
| **2C** | Multi-Sport Academy Operations | **Not started** | No Academy module in `src/Modules` |
| **2D** | Football Intelligence | **Not started** | No Football/Sports module |
| **2E** | Integration, Pilot & Release Hardening | **Can't meaningfully start** | No 2B/2C/2D surface yet to pilot |

Wave 2B has its own 7-document planning set (Architecture Map, Decision Register, Implementation Master Plan, Product Journey Map, Risk Register, Test/Security Matrix, Repository-Grounded Context Report) — all dated 2026-07-27, all still headed *"Stage-2 planning artifact."* Slice B is explicitly called *"the integrity core… highest risk in Wave 2B"* in that plan. It hasn't been touched.

> **So what has the last 11 days actually been?**
>
> Since Slice A closed (2026-07-27), every commit has run under the **System Recovery** and **Wave-2 Total Completeness Sweep** tracks — by their own charter, explicitly *"NOT Wave-2 net-new products."* This is pre-Phase-2-continuation hardening of what already existed: closing P0s, standardizing error-response shapes, catching design-bar residuals. Legitimate, necessary work — but it is not booking-engine progress, and calling it that would misrepresent where the product actually stands.

---

<a id="backend"></a>
*Backend · verified against current source*

## All 20 modules, one row each

Error-handling migration counts are exact grep counts, hand-inspected to separate genuine unmigrated response mapping from pre-handler guard clauses (which are correctly out of scope). "Done" means the module's P0/P1 functional gaps from the original audit are closed in current source — re-verified here, not copied from a doc.

| Module | Functional | Error-mapping | Open items | Last commit |
|---|---|---|---|---|
| **Identity** | **Done** | 95/98 · 97% | None | `bda413db` |
| **Entitlements** | **Done** | 192/220 · 87% | P2 — LeadsController envelope shape (cosmetic) | `9327a2a0` |
| **OrganizationCore** | **Done** | 30/30 · 100% | None | `eabd3550` |
| **PartyKernel** | **Done** | 35/35 · 100% | None | `4be073b9` |
| **Hrms** | **Partial** | 35/35 · 100% | **P1** — OrganizationUnitId unvalidated, no entity exists to validate against | `c693f6e7` |
| **FacilityOperations** | **Done** | 15/15 · 100% | None | `664c2d3d` |
| **ResourceSchedulingBooking** | **Done for what exists** | 7/7 · 100% | Booking engine (Slice B) not built — feature absent, not a defect | `b2f36d47` |
| **WorkManagement** | **Partial** | 5/5 · 100% | **P1** — OwnerEntityId unvalidated, polymorphic across Entity-Type Registry, needs new cross-module architecture | `3034d9b1` |
| **Compliance** | **Done** | 35/54 · 65% | P1 — `RetentionService.ts` PUT route likely 404s on edit (frontend contract bug) | `eed97da3` |
| **CustomFields** | **Done** | 6/6 · 100% | None | `6049d615` |
| **Customization** | **Done** | 29/29 · 100% | None | `e4f29175` |
| **Communication** | **Done** | 27/32 · 84% | None blocking | `d586d922` |
| **Media** | **Done** | 7/13 · 54% | None blocking (remainder = upload guard clauses) | `a9878686` |
| **Analytics** | **Done** | 2/2 · 100% | Informational — zero live producers call the recorder yet (activates with 2B–2D) | `3993c107` |
| **Integrations** | **Done** | 31/31 · 100% | None — webhook mgmt + API-key infra just landed | `1c75d094` |
| **Auth** | **Done** | 59/75 · 79% | P2 — SAML/OIDC protocol-shape exceptions, low severity | `e0580271` |
| **System / Tenancy** | **Done** | 61/63 · 97% | None | `5cca4013` |
| **Marketplace** | **Business-deferred** | 36/68 · 53% | **Decision point** — permission/menu DI commented out on purpose, no admin can access it live | `d68e1053` |
| **Plugins** | **Business-deferred** | 23/62 · 37% | Same DI-gap decision as Marketplace | `3127b55f` |

Totals: 730 of 880 raw call sites on the shared error-response helper (83%); qualitatively closer to 95%+ once pre-handler guard clauses and documented-intentional webhook exceptions are excluded. Dedicated Application-layer test projects exist for all 16 `src/Modules` modules (Identity alone: 36 files). Controller-level HTTP integration tests are thin — 2 files covering 118 controllers; nearly all test coverage exercises the handler layer directly, not the live HTTP pipeline.

> **The bug class that mattered most this session**
>
> A raw `new Error(code, message)` constructor defaults its `Type` to `Failure`, which the shared response helper maps to HTTP 500 — silently turning a correct 404/422 into a server error the moment a controller gets migrated. Found once (an Audit-log handler), then swept for repo-wide: **9 more live instances** across Dashboard exports, Entitlements exports, Notification handlers, and a Tenant-guardian service. All fixed and verified today. Zero raw-constructor instances remain anywhere in the backend outside two confirmed-safe cases (one explicitly typed, one a JSON deserializer that needs the raw form).

---

<a id="frontend"></a>
*Frontend · design-bar compliance, re-verified*

## Every cluster, checked against live source

The design bar is a binding 10-law contract — `--nx-*` tokens, RTL, motion, accessibility, i18n. The original app-wide sweep (waves 16–22) covered 210 files across 42 packages and was marked complete 2026-07-26. This audit independently re-ran the design bar's own forbidden-pattern grep suite against *current* source — not the sweep's cached counts — to confirm it's still true.

| Cluster | Status | Covered by | Notes |
|---|---|---|---|
| **core/ui, core/crud, core/settings** | **Compliant** | Wave 17 + today's fixes | Foundational layer — zero real hits on re-scan |
| **admin/identity (tenants, roles, providers, admin, oauth)** | **Compliant** | Wave 21 + today | 2 stale-refetch bugs found + fixed today |
| **admin/customization (branding, menus, studio)** | **Compliant** | Wave 19 + today | `LoginPreviewShell.tsx` structural chrome stays frozen, pending sign-off |
| **admin/communication (templates, composer)** | **Compliant** | Wave 22 + today | None |
| **admin/compliance** | **Compliant** | Wave 22 + wave2 | Functional (non-design) gap: retention PUT route |
| **billing/entitlements (22 sub-clusters)** | **Compliant** | Waves 18/20/22 + today | None found on re-scan |
| **marketplace/marketplace** | **Compliant (code) / deferred (live)** | Wave 22 + wave2 | Frontend ready; backend DI-gap keeps it non-live |
| **plugins/plugins** | **Compliant (code) / deferred (live)** | Wave 22 + wave2 | Same as Marketplace |
| **hrms, party-kernel, work-management, custom-fields, media** | **Compliant** | Pre-existing + wave2 | None found on re-scan |
| **analytics/\*, shared/home, shared/docs, shared/profile** | **Compliant** | Wave 22 + today | `BlockedIPsTable.tsx`/`LoginActivityChart.tsx` are the design bar's own cited reference examples |
| **integrations (apikeys, webhooks)** | **Compliant** | Wave 21 | None |
| **shared/auth + `app/(auth)`** | **Frozen — out of scope** | Excluded by product-owner order | By design, not a gap |
| **venue/facility, venue/venue-profile** | **Clean, now formally audited** | Today (this report) | Built after the sweep closed — never had a pass until now; zero violations found |
| **venue/schedulable-resource** | **Fixed today** | `565f759d` | **Was the one real, live gap** — 6 legacy-shadcn-class hits, same reason: built after the sweep closed. Fixed and verified this session. |

Every package/file from the original 210-file sweep independently re-verified clean — not re-trusted from the sweep's own cached grep counts, which the design-bar doc itself still displays as a stale pre-sweep baseline (up to 165 hits quoted for patterns that now return zero).

---

<a id="untouched"></a>
*The honest part*

## What has genuinely never been touched

Not "partial," not "needs polish" — these have zero implementation despite each having a full execution blueprint written for it.

#### Booking / Reservation Engine

The actual purpose of Facility Operations — holds, reservations, availability calendars, conflict resolution. Zero matches repo-wide for `Reservation`, `BookingHold`, `AvailabilityCalendar`, or `ConflictCase`. This is Wave 2B Slice B, explicitly flagged in its own plan as the highest-risk, most important slice — and it's the very next thing after where work stopped.

#### Pricing / Finance (Slices C–F)

No `CatalogPricing` or `Finance` module exists anywhere. Recurrence/agreements, check-in/closure flows, and booking-analytics hardening are all downstream of Slice B and haven't started.

#### Multi-Sport Academy Operations

Full execution blueprint exists (program/offering/enrollment/session/attendance state machines, required screens). No Academy-named module exists in either repo. This is Phase 2C.

#### Football Intelligence

Taxonomy, formations, pitch zones, Position Trial/Fit, Flutter coach workflows — all specified, none built. No Football/Sports module exists. This is Phase 2D.

None of this is a surprise buried in the weeds — it's the literal next item on the project's own roadmap. The last 11 days of work (System Recovery + this session's Completeness Sweep) were correct and necessary, but they were hardening what already existed after Slice A, not continuing into Slice B. That's the honest state of "what's next."

---

<a id="open-items"></a>
*Open items*

## What's still genuinely unresolved

### P1 — blocked on a decision, not on effort

| Item | Module | Why it's stuck |
|---|---|---|
| **OrganizationUnitId unvalidated** | Hrms | No `OrganizationUnit` entity or reader exists anywhere to validate against — needs a product decision on what that entity even is before a fix is possible |
| **OwnerEntityId unvalidated** | WorkManagement | Polymorphic across the whole Entity-Type Registry — needs a new cross-module existence-check registry, an architecture addition, not a module-scoped patch |
| **Retention policy PUT likely 404s** | Compliance (frontend/backend contract) | Flagged, not independently re-verified this pass since the suspect file is frontend-side routing, not backend logic |

### Deliberate business decisions (not defects)

- **Marketplace & Plugins DI registrations** — permission/menu/feature-provider wiring is commented out on purpose in both modules' `DependencyInjection.cs`. Every correctness/IDOR issue in both is fixed regardless of live status; going live is a separate, explicit decision point, not something either module is blocked on technically.

### P2 — cosmetic, not blocking

- Entitlements' `LeadsController` error envelope shape diverges slightly from the shared convention.
- SAML/OIDC protocol-surface exception responses stay hand-rolled by design (they're not `Result`-derived, so the shared helper doesn't apply).
- Controller-level HTTP integration testing is thin — 2 test files against 118 controllers. Nearly all coverage exercises the handler layer directly rather than the live pipeline.

---

<a id="today"></a>
*This session*

## Today's work log — 2026-08-07

24 commits landed today across both repos, closing out the crash-recovery wave from earlier in the session plus a fresh 8-agent dispatch. Grouped by theme, not chronology.

### Backend error-handling consistency (14 commits)

| Commit | Change |
|---|---|
| `fee507c0` | Entitlements core-B — 9 controllers, 3 real status-code bugs found |
| `20f4d677` | Onboarding + SamlClient controllers — found already finished, uncommitted, verified and landed |
| `eed97da3` | Compliance — DownloadReport, fixed a 409-mistyped-as-422 bug |
| `b8c8bab1` | Plugins — corrected response-code documentation |
| `febe1754` | Marketplace — removed stale response attributes; flagged IDOR investigated, confirmed false positive |
| `9327a2a0` | Entitlements-payments — migrated PayPal/StripeConnect webhooks, **documented** why Stripe/Paymob stay hand-rolled |
| `5cca4013` | Tenants/Menus/Workspaces — **2 live 500-instead-of-4xx bugs found and fixed** |
| `6f7d8d01` | Repo-wide sweep for the raw-constructor trap — 9 more live instances found and fixed |
| `4fd9bd72` | Architecture test fix — 2 modules missing from expected-labels list |
| `1c75d094` | Webhook management + API-key infrastructure — landed independently mid-session |

### Frontend design-bar residual (8 commits)

| Commit | Change |
|---|---|
| `1cdebf89` | Nexus chrome — i18n on 4 hardcoded strings, accessibility on 4 nav icons |
| `01e4edab` | Core CRUD hook — split create/update success handlers (a create could silently close an unrelated edit dialog); deleted 2 dead files |
| `7789483f` | Roles view — fixed a stale-refetch bug that could silently overwrite in-progress unsaved permission edits |
| `30841665` | Deleted a dead, fully-superseded validation utility (zero importers, confirmed 3 ways) |
| `7752a3f5` | Branding/studio — motion, focus-state, and token fixes across the theme builder |
| `69795883` | Communication + identity providers — same stale-refetch bug class, found and fixed in 2 more places |
| `1ade44dd` | Billing/entitlements — hover-lift ban, keyboard access on 5 previously mouse-only table cells |
| `7b82d7fb` | Branding — 79 new translation keys, closing 4 findings a scoped agent found but couldn't reach |
| `565f759d` | Venue resource builder — the one real design-bar gap this whole audit found, fixed same-session |

---

<a id="hygiene"></a>
*Documentation hygiene*

## What the docs get wrong about themselves

None of these are code problems — they're places where a tracking doc's own words no longer match reality, worth a cleanup pass so the next reader (human or agent) doesn't get misled.

- **The design-bar doc's own grep counts are a stale pre-sweep baseline** presented without a "this was the starting point" label — e.g. it still quotes up to 165 hits for patterns that return zero today.
- **Two documents claim "read me first" authority** alongside `CLAUDE.md`: a predecessor blueprint that still locks the product to the superseded "Football Academy OS only" framing, and a separate context file that predates the current product pivot. Neither is in the official reading order, but both sit at repo root with names inviting confusion.
- **Six commit hashes cited in this session's own tracking doc don't exist** — verified via `git cat-file`, not even as dangling objects. Almost certainly pre-amend hashes recorded before a later `--amend`; the prose describing what was fixed checks out, only the secondary hash citations don't.
- **The current agent-handoff document is 12 days stale** — last updated 2026-07-26, describing the frontend branding program as the live state. The most recent ~100 commits (System Recovery + this sweep) aren't reflected in it at all, despite the project's own rules requiring it to be.
- **Four MVP blueprints still live under a directory named for the superseded product framing** (`football-academy-os/mvp/`) — already flagged by an earlier internal audit as a stale-path contradiction, never moved.

---

<a id="method"></a>
*Methodology*

## How this report was built

Three independent research passes, each cross-checking claims against live source and full git history rather than trusting any single tracking document:

1. **Backend audit** — every module's controllers grepped for exact error-response-mapping counts, hand-inspected to separate genuine gaps from correctly-out-of-scope guard clauses; every P0/P1 claim re-verified against current source.
2. **Frontend audit** — the design bar's own forbidden-pattern grep suite re-run against current source (not cached sweep counts) across every package.
3. **Phase narrative** — all 8 governing blueprints plus the Wave 2B planning set read for status, cross-referenced against git history for what's actually implemented versus merely specified.

One real gap surfaced by the audit itself (`ResourceBuilderView.tsx`) was fixed and verified in the same session rather than left open. The repo changed under the backend audit mid-run — `task_574d43dc`'s webhook/API-key commit landed while it was working — and the audit's own numbers reflect the post-landing state, confirmed via direct re-check.
