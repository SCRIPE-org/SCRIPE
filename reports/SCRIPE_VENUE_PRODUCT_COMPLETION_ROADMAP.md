# SCRIPE Venue Product Completion Roadmap

| Work package | State | Dependencies | Commit | Tests / evidence | Remaining gaps |
|---|---|---|---|---|---|
| Operational Data Scope | GREEN | Identity context, Organization site hierarchy, Facility resource profile reader, RSB resource truth | Backend `b863544a0`; superproject pointer/docs commit pending | 2026-09-15: Identity 295/295, Facility Operations 87/87, RSB 389/389; API host build 0 errors; SQL Server/PostgreSQL/Oracle Identity models have no pending changes | Docker/provider execution and authenticated browser workflow remain external evidence; list pages are safely post-filtered but may be undersized for Restricted operators until a later bulk-scoping optimization |
| Wave 1 — Maintenance / Blackout Authoring | GREEN | Operational Data Scope GREEN | Backend `818124a04`; Frontend `94d4914a3`; root plan `c9485206` | RSB 396/396; Facility Operations 87/87; Identity 295/295; runtime architecture 48/48; API build 0 errors; SQL Server/PostgreSQL/Oracle models have no pending changes; `pnpm build` and targeted ESLint clean | Docker/provider integration and authenticated browser/RTL evidence remain external. |
| Wave 2 — Attention Center | GREEN | Wave 1 GREEN | Backend `82fe24eeb`; Frontend `87b9707db`; root pointer/docs commit pending | 2026-09-16: approved three-signal RSB-only projection; RSB 402/402 (including 3 relational source-truth tests and 3 handler security tests); Facility 87/87; Identity 295/295; API build 0 errors; focused frontend service 1/1; targeted ESLint clean; no RSB pending model change | Docker/provider integration, authenticated browser/RTL evidence, and full frontend TypeScript compilation remain external. The latter exhausts the current Node memory ceiling before diagnostics; it is not claimed as passed. |
| Wave 3 — Pricing + Money / Finance foundation | IN PROGRESS | Wave 2 GREEN | — | 2026-09-16 discovery: CatalogPricing has a pure evaluator and persisted primitives but no application/API/frontend workflow; RSB has an intentionally unbound price-snapshot ID; Finance does not yet exist; Entitlements billing is excluded | Product-policy gate: confirmation/payment, price lock/expiry, currency/tax, discount override, manual-payment, change/refund, and finance-scope decisions are recorded in `SCRIPE_VENUE_WAVE_3_PRICING_FINANCE_DISCOVERY_AND_ARCHITECTURE_PLAN_2026-09-16.md`. No Wave 3 product code started. |
| Wave 4 — Agreements | NOT STARTED | Wave 3 GREEN | — | — | Commercial agreement distinct from scheduling series |
| Wave 5 — Operational + Financial Reports | NOT STARTED | Wave 4 GREEN | — | — | Authoritative projections only |
| Wave 6 — Advanced Venue Control Tower | NOT STARTED | Wave 5 GREEN | — | — | Projection/orchestration only |
| Wave 7 — Public Booking | NOT STARTED | Wave 6 GREEN | — | — | Public/internal authorization boundary required |
| Final Venue Delivery Audit & Hardening | NOT STARTED | Waves 1–7 GREEN | — | — | Audit, remediate, re-audit, final signoff required |

## Current evidence constraints

- Docker-backed PostgreSQL integration evidence is unavailable in this environment and is recorded as external evidence, not passed evidence.
- NuGet's vulnerability metadata feed was unavailable during the final restore/build. Package resolution used the local cache successfully; the build is green with `NU1900` warnings only.
- The scope package is ready for its focused commit. The Restricted-mode list-page completeness limitation is a UX/query-shaping follow-up, not an authorization bypass: unauthorized data is never returned or counted.
- Wave 1 backend proof and frontend production build are complete; its targeted frontend lint was subsequently run clean after pnpm cache access became available.
- Wave 2 has no schema change. RSB's no-pending-model-change command reported no changes; provider execution remains external evidence.
