# Communication Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/Communication/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Communication/`.

**Status: PARTIAL.** One narrowly-scoped dimension audited so far. The other 6
required dimensions remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` clean, `PASS` for
this dimension

Initial grep scoped to `*Handler.cs` found zero matches for either `.Decrypt(` or
`.TryDecrypt(` in `Communication.Application` — on its own an ambiguous result (does
the module simply not touch encrypted ids, or does decryption happen elsewhere?).
**Widened and resolved directly:**

```
grep -rlP "\.Decrypt\(|\.TryDecrypt\(" --include="*.cs" src/Modules/Communication/Communication.Application
→ zero matches (confirmed: Application layer never touches IIdEncryptionService)

grep -rn "\.Decrypt\(|\.TryDecrypt\(" src/Host/API/Controllers/Communication
→ NotificationsController.cs:129: userId = _idEncryption.TryDecrypt(request.UserId);
```

**Conclusion: genuinely clean, mechanism understood.** `NotificationsController.cs`
is the module's only controller that touches `IIdEncryptionService` at all, and it
already correctly decrypts at the controller boundary using the safe `TryDecrypt`
— not the throwing `Decrypt`. No handler anywhere in this module exhibits the
Decrypt-vs-TryDecrypt defect class. Same clean outcome as Compliance, third module
found clean after CustomFields/Identity/Entitlements' confirmed instances.

**Not yet done:** all 6 other required audit dimensions.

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
covered is a clean, verified `PASS`.
