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
| SCRIPE-Backend | `codex/venue-academy-backend-stabilization` | [Draft PR #209](https://github.com/SCRIPE-org/SCRIPE-Backend/pull/209) | `bbf26d662` (includes `97711a297`, `ffbd2fdeb`) |
| SCRIPE-Frontend | `codex/venue-academy-frontend-stabilization` | [Draft PR #188](https://github.com/SCRIPE-org/SCRIPE-Frontend/pull/188) | `405c0e5a2` (includes `f3abe2a34`) |
| SCRIPE-Docs-Portal | `codex/venue-academy-docs-evidence` | [Draft PR #17](https://github.com/SCRIPE-org/SCRIPE-Docs-Portal/pull/17) | `45d3501c` (connector-pushed; workspace reset to the root-recorded SHA) |
| SCRIPE root evidence | `codex/venue-academy-evidence` | [Draft PR #67](https://github.com/SCRIPE-org/SCRIPE/pull/67) | latest pushed evidence branch |

## Release gates

Focused code tests and TypeScript pass as listed in the test report. Locale parity passes; `scripe arch-check` reports pre-existing repository-wide violations, and `scripe check` is blocked by pnpm/bootstrap, restore, Docker, and runtime prerequisites. Docker/PostgreSQL/API runtime, browser screenshots, and final readiness remain blocked. The release owner should rerun those gates, attach captures, update this table, and only then approve merge.

## Rollback

Revert the repository-specific remediation commit(s) through normal review. Do not delete data or reverse soft-delete history manually. If the canonical Sports Registry seed is applied incorrectly, stop and restore from the approved database backup/migration procedure.
