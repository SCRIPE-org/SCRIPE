# Plugins Module — Forensic Audit (PARTIAL, business-deferred)

**Scope:** `SCRIPE-Backend/src/Modules/Plugins/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Plugins/`.

**Deferred-module status:** Plugins is business-deferred per CLAUDE.md. This module
has had more attention this session than any other deferred module — three real
findings (F-09, F-11, F-12) were found and fixed, plus the 3.1 P0-check
investigation. This file consolidates everything into one module record.

---

## Findings fixed this session (see Master Ledger §0 for full detail, commits cited)

- **F-09** (`FIXED`, commit `1f8459e3`+`e23e26a2`): two Plugins quota keys
  (`Plugins.MaxApiCallsPerMinute`, `Plugins.DataStoreSizeBytes`) were enforced via
  `GetLimitAsync` but never declared in any provider catalog, silently resolving to
  `-1` (unlimited) for every tenant. Fixed: declared as `Numeric`, seeded as literal
  `0` (not a real limit) in every base edition while `Plugins.Enabled` stays
  deferred. Added a Plugins-scoped regression guard
  (`PluginsFeatureEnforcementCatalogParityTests.cs`).
- **F-11** (`FIXED`, commit `6431ca46`): `PluginGatewayController.Forward` called
  `IPluginGateway.ForwardAsync` directly, bypassing the Mediator pipeline entirely —
  `FeatureCheckBehavior` never ran, so there was no `Plugins.Enabled` check at all on
  the plugin-forwarding action. Fixed: added an explicit `IFeatureChecker.IsEnabledAsync`
  check before forwarding, returning 403 when disabled.
- **F-12** (`FIXED`, commit `6431ca46`): `PluginSandbox.IsAllowedAsync`'s rate
  limiter only checked `maxPerMinute` against the Redis counter when a cache entry
  already existed — the first call in every fresh ~60s window bypassed the check
  entirely, so the `Plugins.MaxApiCallsPerMinute = 0` value F-09 now seeds never
  actually blocked anything. Fixed: explicit `maxPerMinute == 0` short-circuit.
- **§3.1 investigation** (`RESOLVED`, not exploitable): `SetPluginDataCommand`/
  `DeletePluginDataCommand`'s `TenantId` property is populated exclusively from
  `currentUser.EffectiveTenantId` server-side; the client body carries no `TenantId`
  field at all. Not a trust-boundary defect.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` (24 sites across 4
files, controller layer; 3 previously known, 21 new)

Like Marketplace, `Plugins.Application`'s `*Handler.cs` files have **zero** throwing-
`Decrypt` calls — the pattern lives entirely at the controller layer:

| File | Lines | Actions | Class | Reason |
|---|---|---|---|---|
| `PluginDataStoreController.cs` | 42, 60, 77 | List, Set, Delete | A | **Previously known** (found during the §3.1 investigation this session) — route param `installationId`, throwing `Decrypt`, still unfixed. Count confirmed unchanged at 3. |
| `PluginWebhookController.cs` | 37, 55 | Subscribe, Unsubscribe | A | Body/route id (`InstallationId`, `subscriptionId`) decrypted unguarded |
| `PluginGatewayController.cs` | 79 | Forward | A | Route param `installationId` decrypted unguarded — **separate defect from the already-fixed F-11** (F-11 was the missing feature-gate; this is the pre-existing encrypted-id handling in the same action, not yet fixed) |
| `PluginCatalogController.cs` | 60, 92, 111, 128, 145, 162, 163, 180, 196, 221, 238, 263, 286, 303, 320 | GetDetails, Install, Uninstall, Activate, Deactivate, Upgrade, GetLogs, UpdateSettings, GetDefinitionById, Register, UpdateDefinition, DeleteDefinition, PublishDefinition, DeprecateDefinition | A | Same pattern across nearly every id-bearing action; line 238 (`Register`) is an optional body field only null-checked |
| `PluginAuthController.cs` | 38 | Exchange | — (clean) | Uses `TryDecrypt(request.InstallationId)` correctly — **not a finding** |

**Result: 21 new Category A sites + 3 previously-known = 24 total, across 4 files
(PluginAuthController is clean).** **Not fixed this session** (beyond confirming the
3 known sites are unchanged).

**Reachability despite deferred status:** Same shape as Marketplace — `IRequireFeature`
gates on commands (`SubscribePluginWebhookCommand`, `UpdatePluginSettingsCommand`,
`RegisterPluginDefinitionCommand`) only run inside `mediator.Send(...)`, after the
controller has already called the throwing `Decrypt`. `Plugins.Enabled` being false
does not prevent these specific 500s.

## Stage 2 repo-wide guard update

Two of the 7 audit dimensions are now covered by repo-wide Stage 2 automated
drift guards (the 5 dimensions in the classification below are unchanged and
still pending):

- **Encrypted-id classification:** guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) now `PASS`es
  repo-wide except for 10 open sites, all inside Entitlements (see
  `Entitlements.md`) — this module contributes none of them. The 24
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

**NOT YET PASS; not `SAFE-DEFERRED` yet** — three real defects fixed this session
(F-09, F-11, F-12) closed the most severe deferred-module-safety gaps (silent
unlimited quotas, missing feature gate, broken rate limiter), which is real
forward progress toward `SAFE-DEFERRED`. But 24 encrypted-id sites remain unfixed at
the controller layer, and 6 of 7 full audit dimensions remain unaudited. This module
has the most concentrated fix activity of any deferred module this session and
should be the first candidate for a full 7-dimension audit pass once the current
encrypted-id sweep concludes.
