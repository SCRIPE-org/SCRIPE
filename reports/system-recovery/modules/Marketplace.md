# Marketplace Module — Forensic Audit (PARTIAL, business-deferred)

**Scope:** `SCRIPE-Backend/src/Modules/Marketplace/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Marketplace/`.

**Deferred-module status:** Marketplace is business-deferred per CLAUDE.md. This
audit does not propose activating or expanding it — it classifies what already
exists in code for safety, per the master mandate's `SAFE-DEFERRED` exit criteria
(disabled, non-leaking, non-unlimited, incapable of affecting active product truth).

**Status: PARTIAL.** One dimension audited (full coverage, at a layer not
previously checked — see methodology note below). The other 6 required dimensions
remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` (35 sites across 6
files, full coverage) — **found at the controller layer, not the handler layer**

`Marketplace.Application`'s `*Handler.cs` files have **zero** throwing-`Decrypt`
calls — a genuinely different architecture from every other module audited this
session. Instead, **the controllers themselves decrypt route/query/body-supplied ids
directly**, before ever calling `mediator.Send(...)`:

| File | Lines | Actions | Class | Reason |
|---|---|---|---|---|
| `DeveloperProfileController.cs` | 52, 65, 78, 96, 113 | GetById, GetByTenant, Register, Update, Verify | A | Route/body id decrypted with throwing `Decrypt` |
| `AppFinancialsController.cs` | 51, 70, 71, 93, 111 | GetPurchases, Purchase, GetPayouts, ProcessPayout | A | Same; L51 is an optional `[FromQuery] tenantId`, only null/whitespace-checked, not validity-checked |
| `AppSubmissionController.cs` | 53, 66, 67, 83, 96, 109 | GetById, Submit, Approve, Reject, RequestRevisions | A | Same pattern |
| `AppReviewController.cs` | 36, 48, 49, 50, 69 | GetByListing, Create, Delete | A | Same pattern |
| `AppCategoryController.cs` | 47, 77, 94 | GetById, Update, Delete | A | Same pattern |
| `AppCatalogController.cs` | 45, 70, 83, 84, 91, 113, 130, 143, 156, 169, 182, 183 | GetAll, GetById, Create, Update, Publish, Unpublish, Feature, Delete, SetPricing | A | Same pattern; line 91 decrypts each id inside a loop over a caller-supplied category-id list |

**Result: 35 Category A sites across 6 files, 0 B, 0 C, 0 D — full coverage.**
Independently spot-verified: `DeveloperProfileController.cs:52,65,78,96,113` all
confirmed exact `idEncryption.Decrypt(id)`/`Decrypt(tenantId)`/`Decrypt(request.TenantId)`
calls. **Not fixed this session.**

**Reachability despite deferred status:** `IRequireFeature`-gated commands (e.g.
`ProcessPayoutCommand`) exist, but that gate is a Mediator pipeline behavior that
only runs *inside* `mediator.Send(...)` — which executes AFTER the controller body
has already called the throwing `Decrypt`. **`Marketplace.Enabled` being false does
NOT prevent these actions from being hit and throwing a 500** — the feature gate is
too late in the pipeline to protect against this specific defect class. This is the
same shape of gap that F-11 (Plugins) had before it was fixed this session, except
F-11 was a *missing* feature-gate; this is a feature-gate that exists but runs too
late to matter for this specific bug.

## Methodology correction: the repo-wide "442 sites / 313 files" estimate was
scoped only to `*Handler.cs`, not controllers

Finding this pattern in Marketplace prompted a repo-wide check:
`grep -rlP "(?<!Try)\.Decrypt\(" --include="*.cs" src/Host/API/Controllers` returns
**16 controller files, 78 total call sites** — none of which were counted in the
session's earlier "442 call sites / 313 files" `*Handler.cs`-scoped estimate. See
the Master Ledger's corrected total. Affected controllers span Entitlements,
Identity, Marketplace, Plugins, and System (`AuditController`, `MenusController`,
`WorkspacesController`) — not just deferred modules.

## Stage 2 repo-wide guard update

Two of the 7 audit dimensions are now covered by repo-wide Stage 2 automated
drift guards (the 5 dimensions in the classification below are unchanged and
still pending):

- **Encrypted-id classification:** guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) now `PASS`es
  repo-wide except for 10 open sites, all inside Entitlements (see
  `Entitlements.md`) — this module contributes none of them. The 35
  controller-layer sites documented above as "not fixed this session" were
  subsequently converted to `TryDecrypt` and committed
  (`fix(marketplace,plugins): Decrypt to TryDecrypt, closes Batch 5`, commit
  `c68ead4b` in the backend submodule).
- **Permission parity:** guard 2.3 — both the backend-internal half
  (`tests/Core.Application.Tests/AllControllersPermissionEnforcementCatalogParityTests.cs`)
  and the backend-vs-frontend half
  (`reports/system-recovery/tools/permission-parity-guard.mjs`) — now `PASS`es
  repo-wide, including this module, with one documented exception elsewhere
  (finding F-08: Venue + OrganizationCore have zero frontend permission
  gating), not applicable here.

## Module classification

**NOT YET PASS; not `SAFE-DEFERRED` yet either** — a genuine P1-class defect exists
in live, reachable (if `Marketplace.Enabled` is ever true, which depends on edition
seeding not re-verified in this pass) controller code. 6 of 7 audit dimensions
unaudited. Recommend: (a) confirm `Marketplace.Enabled`'s actual seeded value across
editions before asserting current exploitability, (b) apply the same
`TryDecrypt`-based fix pattern already proven in CustomFields once Stage 4's
encrypted-id remediation wave begins.
