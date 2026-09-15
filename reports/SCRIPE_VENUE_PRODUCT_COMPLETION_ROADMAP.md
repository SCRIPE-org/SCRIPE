# SCRIPE Venue Product Completion Roadmap

| Work package | State | Dependencies | Commit | Tests / evidence | Remaining gaps |
|---|---|---|---|---|---|
| Operational Data Scope | GREEN | Identity context, Organization site hierarchy, Facility resource profile reader, RSB resource truth | Backend `b863544a0`; superproject pointer/docs commit pending | 2026-09-15: Identity 295/295, Facility Operations 87/87, RSB 389/389; API host build 0 errors; SQL Server/PostgreSQL/Oracle Identity models have no pending changes | Docker/provider execution and authenticated browser workflow remain external evidence; list pages are safely post-filtered but may be undersized for Restricted operators until a later bulk-scoping optimization |
| Wave 1 — Maintenance / Blackout Authoring | NOT STARTED | Operational Data Scope GREEN | — | — | Must use RSB as availability truth and enforce operational scope |
| Wave 2 — Attention Center | NOT STARTED | Wave 1 GREEN | — | — | Projection/orchestration only; no duplicate truth |
| Wave 3 — Pricing + Money / Finance foundation | NOT STARTED | Wave 2 GREEN | — | — | Pricing and Finance bounded contexts only |
| Wave 4 — Agreements | NOT STARTED | Wave 3 GREEN | — | — | Commercial agreement distinct from scheduling series |
| Wave 5 — Operational + Financial Reports | NOT STARTED | Wave 4 GREEN | — | — | Authoritative projections only |
| Wave 6 — Advanced Venue Control Tower | NOT STARTED | Wave 5 GREEN | — | — | Projection/orchestration only |
| Wave 7 — Public Booking | NOT STARTED | Wave 6 GREEN | — | — | Public/internal authorization boundary required |
| Final Venue Delivery Audit & Hardening | NOT STARTED | Waves 1–7 GREEN | — | — | Audit, remediate, re-audit, final signoff required |

## Current evidence constraints

- Docker-backed PostgreSQL integration evidence is unavailable in this environment and is recorded as external evidence, not passed evidence.
- NuGet's vulnerability metadata feed was unavailable during the final restore/build. Package resolution used the local cache successfully; the build is green with `NU1900` warnings only.
- The scope package is ready for its focused commit. The Restricted-mode list-page completeness limitation is a UX/query-shaping follow-up, not an authorization bypass: unauthorized data is never returned or counted.
