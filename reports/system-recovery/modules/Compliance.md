# Compliance Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/Compliance/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Compliance/`.

**Status: PARTIAL.** Following the pattern established for Identity/Entitlements: one
narrowly-scoped dimension audited so far. The other 6 required dimensions (full
backend inventory, frontend inventory/page-chain tracing, permission parity, tenant
isolation, security beyond encrypted-ids, module architecture) remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` clean, `PASS` for
this dimension

Unlike CustomFields, Identity (20/81 Category A), and Entitlements (20/117 Category A),
**Compliance has zero throwing-`Decrypt` call sites**:

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/Compliance/Compliance.Application
```

Confirmed two ways: the exact command above (independently re-run, exit code 1 / no
matches), and a broader `--include="*.cs"` sweep across the whole
`Compliance.Application` source tree (subagent's report). Spot-checked example: DSR
handlers, dashboard, data inventory, regulations, reports, and retention
query/command handlers all consistently call `TryDecrypt` instead —
e.g. `Queries/Regulations/GetRegulationByIdQueryHandler.cs:25` uses
`enc.TryDecrypt(request.Id)`.

**This module — including its DSR/GDPR-adjacent flow, which was specifically
flagged for extra scrutiny given its sensitivity — does not exhibit the
Decrypt-vs-TryDecrypt defect class.** This dimension is a genuine `PASS`, not a
partial/skipped result: both the narrow and broadened greps returned zero hits, not
"not yet checked."

**Not yet done:** all 6 other required audit dimensions (backend inventory beyond
this one defect class; frontend inventory and page-chain tracing; permission parity;
tenant isolation — including the canonical `Compliance.Dsr.MaxActivePerTenant` quota
key mentioned in project governance; security beyond encrypted-ids; module
architecture).

## Stage 2 repo-wide guard update

Two of the 7 audit dimensions are now covered by repo-wide Stage 2 automated
drift guards (the 5 dimensions in the classification below are unchanged and
still pending):

- **Encrypted-id classification:** guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) now `PASS`es
  repo-wide except for 10 open sites, all inside Entitlements (see
  `Entitlements.md`); this module's own clean (0/0) result above is
  unaffected.
- **Permission parity:** guard 2.3 — both the backend-internal half
  (`tests/Core.Application.Tests/AllControllersPermissionEnforcementCatalogParityTests.cs`)
  and the backend-vs-frontend half
  (`reports/system-recovery/tools/permission-parity-guard.mjs`) — now `PASS`es
  repo-wide, including this module, with one documented exception elsewhere
  (finding F-08: Venue + OrganizationCore have zero frontend permission
  gating), not applicable here.

## Module classification

**NOT YET PASS overall** (6 of 7 dimensions unaudited), but the one dimension
covered is a clean, verified `PASS` — no fix needed for this module on the
encrypted-id defect class.
