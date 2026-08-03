# Analytics Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/Analytics/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Analytics/`.

**Status: PARTIAL.** One narrowly-scoped dimension audited. The other 6 required
dimensions remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` clean, `PASS` for
this dimension (structurally clean, not just unchecked)

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/Analytics/Analytics.Application  → 0 files
grep -rn "\.Decrypt\(|\.TryDecrypt\(" --include="*.cs" src/Host/API/Controllers/Analytics          → 0 matches
grep -rln "Decrypt\(" --include="*.cs" src/Modules/Analytics                                        → 0 files (independently re-confirmed)
```

**Conclusion: Analytics has no id-decryption surface at all**, not merely an
unmitigated one. The module's sole controller (`AnalyticsMetricsController.cs`) is a
read-only, admin-only, two-endpoint surface (`GetEvents`, `GetDailyMetrics`) taking
only `page`, `pageSize`, `eventName` (string), and `from`/`to` (`DateTime`) — no
encrypted-id route/query parameters exist to misuse. It's an append-only event/metrics
stream with no entity-id lookups by encrypted id, and no Update/mutation handlers at
all (so the secondary reference-reassignment pattern is also not applicable here —
there's nothing to mutate).

**This dimension is a genuine structural `PASS`** — fourth module (after Compliance,
Communication) found clean, and the first found clean because the surface itself
doesn't touch encrypted ids rather than because it correctly uses `TryDecrypt`.

**Not yet done:** all 6 other required audit dimensions.

## Stage 2 repo-wide guard update

Two of the 7 audit dimensions are now covered by repo-wide Stage 2 automated
drift guards (the 5 dimensions in the classification below are unchanged and
still pending):

- **Encrypted-id classification:** guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) now `PASS`es
  repo-wide except for 10 open sites, all inside Entitlements (see
  `Entitlements.md`); this module's own structural clean result (no
  id-decryption surface at all) above is unaffected.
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

---

## Milestone: encrypted-id classification pass complete across all 12 baseline-active
modules

With Analytics done, every one of the 12 baseline-active backend modules (per
CLAUDE.md's product framing) has had at least the encrypted-id dimension checked:

| Module | Result |
|---|---|
| CustomFields | Fixed (original incident + residuals) |
| Identity | 20/81 sampled, all A, several pre-auth-reachable |
| Entitlements | 20/117 sampled, all A, includes payment-flow handlers |
| Compliance | Clean (0/0, includes DSR/GDPR flow) |
| Communication | Clean (0/0, mechanism verified) |
| Integrations | 3/3 full, all A |
| Media | 3/3 full, all A + a separate P2/P3 fixed (existence-oracle) |
| OrganizationCore | 18/18 full, all A + flagged re-parenting concern |
| PartyKernel | 21/21 full, all A + flagged reference-reassignment concern (2nd instance) |
| Hrms | 21/21 full, all A, clean on secondary pattern |
| WorkManagement | 3/3 full, all A, clean on secondary pattern |
| Analytics | Clean (0/0, no id-decryption surface exists) |

**None of these are full 7-dimension module audits** — every module above still
needs backend inventory beyond this one defect class, frontend inventory/page-chain
tracing, permission parity, tenant isolation, security beyond encrypted-ids, and
module architecture review. This milestone closes out the single highest-value,
narrowly-defined defect-class sweep (per the corrected 442/313/281 scope estimate),
not Stage 3 itself.

**Next:** Wave 2 modules (FacilityOperations, ResourceSchedulingBooking — present but
WIP per CLAUDE.md, not silently expanded), then Marketplace/Plugins deferred-safety
audits (Plugins already has partial coverage from the F-09/F-11/F-12 work this
session).
