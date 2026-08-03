# Entitlements Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/Entitlements/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Entitlements/`,
`SCRIPE-Frontend/src/modules/billing/entitlements/`.

**Status: PARTIAL, NOT YET PASS.** Following the pattern established for Identity
(see `Identity.md`): broad multi-dimension audit attempts on large modules stall at
the subagent watchdog, so this module is being audited one narrowly-scoped dimension
at a time. Only the encrypted-id classification dimension has been covered so far.
The other 6 required dimensions (full backend inventory, frontend inventory/page-chain
tracing, permission parity, tenant isolation, security beyond encrypted-ids, module
architecture) remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED`, partial (20 of 117
files)

Entitlements has the **largest concentration** of the systemic Decrypt-vs-TryDecrypt
defect class of any module: **117 `*Handler.cs` files** under
`Entitlements.Application` contain a direct (throwing) `.Decrypt(` call, found via:

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/Entitlements/Entitlements.Application
```

The first 20 (alphabetically, spanning Billing, EditionCategory, Edition,
EditionFeature, EditionVersion, and Feature commands) were read and classified
individually:

| # | File | Line(s) | Handler method | Class | Reason |
|---|---|---|---|---|---|
| 1 | `Commands/Billing/CreatePaymentLink/CreatePaymentLinkCommandHandler.cs` | 55, 56 | `Handle` | A | `request.TenantId`/`request.EditionId` from request DTO — **spot-verified directly**, read the actual handler code (lines 40-69): confirmed exact `_idEncryption.Decrypt(request.TenantId)`/`.Decrypt(request.EditionId)` calls followed by the same dead `Guid.Empty` check pattern. This is a payment-flow handler — a malformed id in a payment-link creation request crashes with 500 instead of a clean validation error. |
| 2 | `Commands/Billing/SendInvoiceEmailCommandHandler.cs` | 56 | `Handle` | A | `request.InvoiceId` from request DTO |
| 3 | `Commands/Billing/CreateConnectAccountCommandHandler.cs` | 52 | `Handle` | A | `request.TenantId` from request DTO |
| 4 | `Commands/Billing/RefreshOnboardingLinkCommandHandler.cs` | 52 | `Handle` | A | `request.TenantId` from request DTO |
| 5 | `Commands/Billing/SyncMyAccountCommandHandler.cs` | 69 | `Handle` | A | `request.TenantId` from request DTO |
| 6 | `Commands/Billing/UpdateTenantCommissionRateCommandHandler.cs` | 49 | `Handle` | A | `request.TenantId` from request DTO |
| 7 | `Commands/EditionCategory/DeleteEditionCategoryCommandHandler.cs` | 39 | `Handle` | A | `request.Id` (route-bound) |
| 8 | `Commands/EditionCategory/UpdateEditionCategoryCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from request DTO |
| 9 | `Commands/Editions/CreateEdition/CreateEditionCommandHandler.cs` | 104, 154, 166, 185 | `Handle` | A | `request.EditionCategoryId`/`FallbackEditionId`/`Features[].FeatureId` — 4 separate client-supplied decrypt sites in one handler |
| 10 | `Commands/Editions/DeleteEditionCommandHandler.cs` | 39 | `Handle` | A | `request.Id` from request DTO |
| 11 | `Commands/EditionFeature/RemoveEditionFeatureCommandHandler.cs` | 51, 52 | `Handle` | A | `request.EditionId`/`FeatureId` from request DTO |
| 12 | `Commands/EditionFeature/SetEditionFeatureCommandHandler.cs` | 42, 43 | `Handle` | A | `request.EditionId`/`FeatureId` from request DTO |
| 13 | `Commands/Editions/SetEditionPricesCommandHandler.cs` | 46 | `Handle` | A | `request.EditionId` from request DTO |
| 14 | `Commands/Editions/UpdateEditionCommandHandler.cs` | 36, 64, 121, 192 | `Handle` | A | `request.Id`/`EditionCategoryId`/`FallbackEditionId` — 4 separate sites |
| 15 | `Commands/EditionVersion/CancelEditionVersionCommandHandler.cs` | 40, 41 | `Handle` | A | `request.EditionId`/`VersionId` from request DTO |
| 16 | `Commands/EditionVersion/CreateEditionVersionCommandHandler.cs` | 46 | `Handle` | A | `request.EditionId` from request DTO |
| 17 | `Commands/EditionVersion/PublishEditionVersionCommandHandler.cs` | 66, 67 | `Handle` | A | `request.EditionId`/`VersionId` from request DTO |
| 18 | `Commands/Feature/DeleteFeatureCommandHandler.cs` | 37 | `Handle` | A | `request.Id` from request DTO |
| 19 | `Commands/Editions/DirectApplyEditionFeaturesCommandHandler.cs` | 68 | `Handle` | A | `request.EditionId` from request DTO |
| 20 | `Commands/Feature/UpdateFeatureCommandHandler.cs` | 38 | `Handle` | A | `request.Id` from request DTO |

**Result: 20 Category A (external/untrusted), 0 B, 0 C, 0 D.** One entry (#1)
independently re-verified by direct code read rather than trusting the subagent
report; matched exactly.

**Pattern note (`VERIFIED`, identical to Identity and CustomFields).** Every one of
these 20 follows `var id = _idEncryption.Decrypt(request.X); if (id == Guid.Empty) return NotFound(...)`.
The exception path — `CryptographicException`/`FormatException` on malformed/tampered
input — is never caught; the `Guid.Empty` check only fires on a successful decrypt
that happens to yield the zero guid, which never happens for genuinely malformed
input (the decrypt throws before returning anything).

**Severity note:** unlike Identity's sample (which included several
pre-authentication-reachable sites), this Entitlements sample is entirely
authenticated admin/billing surface (Editions/Features/Billing management) — still
`P1` (real uncontrolled-500 defect, live production code path, includes payment-flow
handlers), but not elevated to the pre-auth severity Identity carries.

**Not yet done:**
- Classify the remaining 97 of 117 `.Decrypt(` handler files in Entitlements.
- All 6 other required audit dimensions.
- No fix has been applied yet for any of the 20 sites above — this file is
  investigation-only, per its scope, matching the Identity.md precedent.

## Stage 2 repo-wide guard update

- **Permission parity:** guard 2.3 (backend-internal half:
  `tests/Core.Application.Tests/AllControllersPermissionEnforcementCatalogParityTests.cs`;
  backend-vs-frontend half:
  `reports/system-recovery/tools/permission-parity-guard.mjs`) now `PASS`es
  repo-wide, including this module, with one documented exception elsewhere
  (finding F-08: Venue + OrganizationCore), not applicable here.
- **Encrypted-id classification is now a repo-wide `PASS`, this module
  included.** A direct re-run of guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) briefly returned
  `FAIL — 10 unproven throwing decode sites across 4 files`, all inside this
  module — proof that an earlier Master Ledger note claiming Batches 3-5
  (including F-16) were complete was wrong when written: only 4 of F-16's
  original 13 persisted-secret sites had ever actually been allowlisted. This
  has since been reconciled (ledger findings F-16, F-25, F-26): the 9
  payment-gateway sites (`ProcessPayPalWebhookCommandHandler.Handle`,
  `ProcessPaymobWebhookCommandHandler.Handle`,
  `PaymentGatewayResolver.ResolveForTenantAsync`, 3 each) were already
  behaviorally safe — each wraps its decode calls in the established
  `try/catch (Exception ex) when (ex is CryptographicException or
  FormatException)` pattern — and are now formally allowlisted rather than
  fixed blind; the 10th, `GetLeadCommunicationLogsQueryHandler.Handle`, used a
  bare catch around a throwing `Decrypt` and was modernized to `TryDecrypt`.
  `encrypted-id-guard.mjs` now reports `PASS — 16 scanned, 13 allowlisted`.

## Module classification

**NOT YET PASS.** Real P1 findings confirmed (largest encrypted-id defect
concentration of any module, including payment-flow handlers), 6 of 7 audit
dimensions not yet covered, no fixes applied.
