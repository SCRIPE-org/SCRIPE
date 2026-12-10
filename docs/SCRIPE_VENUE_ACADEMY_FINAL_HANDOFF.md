# SCRIPE Venue & Academy Final Handoff

## Delivered

- Venue booking retry coverage, concurrent sign-in persistence hardening, safe facility/resource deletion lifecycle, policy-correct slot grids, and actionable delete errors.
- Venue profile, Academy location, Sports Registry, and Academy season feedback/empty-state improvements with EN/AR parity.
- Test-only CORS fixture hardening and the five evidence artifacts.
- Archify `/archify` explainer published in the Docs Portal as the single-source-of-truth companion.

## Review handoff

Backend, frontend, Docs Portal, and root evidence changes are kept in logical commits on review branches. Draft PR URLs and commit SHAs are recorded here at push time; no PR is merged and no deployment is performed by this task.

| Repository | Branch | Draft PR | Head SHA |
|---|---|---|---|
| SCRIPE-Backend | `codex/venue-academy-backend-stabilization` | pending push | pending |
| SCRIPE-Frontend | `codex/venue-academy-frontend-stabilization` | pending push | pending |
| SCRIPE-Docs-Portal | `codex/venue-academy-docs-evidence` | pending push | pending |
| SCRIPE root evidence | `codex/venue-academy-evidence` | pending push | pending |

## Release gates

Focused code tests and TypeScript pass as listed in the test report. Docker/PostgreSQL/API runtime, browser screenshots, full `scripe check`, and final readiness remain blocked by host disk/runtime prerequisites. The release owner should rerun those gates, attach captures, update this table, and only then approve merge.

## Rollback

Revert the repository-specific remediation commit(s) through normal review. Do not delete data or reverse soft-delete history manually. If the canonical Sports Registry seed is applied incorrectly, stop and restore from the approved database backup/migration procedure.
