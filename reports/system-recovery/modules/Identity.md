# Identity Module — Forensic Audit (PARTIAL — encrypted-id dimension CLOSED)

**Scope:** `SCRIPE-Backend/src/Modules/Identity/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Identity/` and `Controllers/Auth/`,
`SCRIPE-Frontend/src/modules/admin/identity/`.

**Status: PARTIAL, NOT YET PASS.** Two attempts at a full 7-dimension audit (backend
inventory, frontend inventory, encrypted-id classification, permission parity, tenant
isolation, security, module architecture) stalled at the 600-second subagent watchdog
with zero output — no `Identity.md` existed before this file, and neither attempt
produced any file changes or findings to recover. A third, deliberately narrow attempt
scoped to a single dimension (encrypted-id classification only, capped at ~40 tool
calls) succeeded and is recorded below. **The other 6 dimensions remain unaudited.**
This file exists so the one genuine result isn't lost, and so a resuming session sees
an honest "partial" state rather than either a missing file or a false completion
claim.

---

## Dimension: Encrypted-id call-site classification (§Stage-4/§5.2 of the current
mandate) — `VERIFIED`, partial (20 of 81 files)

Identity has the second-largest concentration of the systemic Decrypt-vs-TryDecrypt
defect class after Entitlements: **81 `*Handler.cs` files** under
`Identity.Application` contain a direct (throwing) `.Decrypt(` call, found via:

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/Identity/Identity.Application
```

The first 20 (alphabetically, under `Commands/Admin`, `Commands/Auth`,
`Commands/DashboardPreset`, `Commands/IdentityContext`) were read and classified
individually (not sampled by filename — the actual `.Decrypt(` call site and ~20
surrounding lines were read for each):

| File | Line | Handler method | Class | Reason |
|---|---|---|---|---|
| `Commands/Admin/ChangeAdminPasswordCommandHandler.cs` | 56 | `Handle` | A | `request.AdminId` is a Command DTO field from controller input; followed by a `Guid.Empty` check (not try/catch) — matches the exact broken pattern from CustomFields. |
| `Commands/Admin/CreateAdminCommandHandler.cs` | 141, 160 | `Handle` | A | Decrypts every entry of external `request.RoleIds`/`request.UserGroupIds` in a loop with **no** `Guid.Empty` or try/catch guard at all — worst instance found in this sample. |
| `Commands/Admin/DeleteAdminCommandHandler.cs` | 48 | `Handle` | A | `request.Id` external Command field. |
| `Commands/Admin/ImpersonateAdminCommandHandler.cs` | 68 | `Handle` | A | `request.AdminId` external; decrypted value passed straight to repo lookup, no guard at all. |
| `Commands/Admin/ResetAdminPasswordCommandHandler.cs` | 49 | `Handle` | A | `request.AdminId` external Command field. |
| `Commands/Admin/SetAdminActiveCommandHandler.cs` | 46 | `Handle` | A | `request.Id` external Command field. |
| `Commands/Admin/TransferAdminCommandHandler.cs` | 57, 85 | `Handle` | A | Both `request.AdminId` and `request.TargetTenantId` are external Command fields decrypted directly. |
| `Commands/Admin/TransferProtectionCommandHandler.cs` | 49 | `Handle` | A | `request.ToAdminId` external Command field. |
| `Commands/Admin/UpdateAdminCommandHandler.cs` | 39 | `Handle` | A | `request.Id` external Command field. |
| `Commands/Auth/AdminLoginCommandHandler.cs` | 114 | `Handle` | A | `request.TenantId` from an **unauthenticated** login request — a malformed value throws pre-auth. |
| `Commands/Auth/AdminRequestPasswordResetCommandHandler.cs` | 62 | `Handle` | A | `request.TenantId` from an unauthenticated password-reset request. |
| `Commands/Auth/AdminResetPasswordWithOtpCommandHandler.cs` | 90, 96 | `Handle` | A | LINQ `.Select` decrypts every entry of external `request.TenantIds` twice, no guard. |
| `Commands/Auth/RequestMagicLinkLoginCommandHandler.cs` | 69 | `Handle` | A | `request.TenantId` from an unauthenticated magic-link request. |
| `Commands/Auth/ResendAccountSetupEmailCommandHandler.cs` | 57 | `Handle` | A (mitigated) | `request.AdminId` external, but the call sits inside a local try/catch (lines 55-63) that already returns a clean Validation error — no live 500 today, but it hand-rolls what `TryDecrypt` exists for. |
| `Commands/Auth/RevokeSessionCommandHandler.cs` | 41 | `Handle` | A | `request.TokenId` external Command field. |
| `Commands/Auth/Verify2FACommandHandler.cs` | 81 | `Handle` | A | `request.TenantId` from a pre-completion 2FA request (still unauthenticated context). |
| `Commands/Auth/VerifyMagicLinkLoginCommandHandler.cs` | 86 | `Handle` | A | `request.TenantId` from a magic-link verification request. |
| `Commands/DashboardPreset/ApplyDashboardPresetCommandHandler.cs` | 50 | `Handle` | A | `request.PresetId` external Command field. |
| `Commands/DashboardPreset/DeleteDashboardPresetCommandHandler.cs` | 47 | `Handle` | A | `request.PresetId` external Command field. |
| `Commands/IdentityContext/GrantScopedAccessCommandHandler.cs` | 56 | `Handle` | A | `request.AdminId` external Command field. |

**Result: 20 Category A (external/untrusted), 19 completely unmitigated, 1 already
locally mitigated (`ResendAccountSetupEmailCommandHandler.cs`), 0 B, 0 C, 0 D.**

**Pattern note (`VERIFIED`).** Nearly every A-case follows
`var id = _idEncryption.Decrypt(request.X); if (id == Guid.Empty) return NotFound/Validation(...)`
— the exact same authoring mistake found and fixed in CustomFields: the author
believed `Decrypt` returns `Guid.Empty` on failure (i.e., behaves like `TryDecrypt`),
but it actually throws `CryptographicException`/`FormatException` on malformed/stale
input, so the `Guid.Empty` branch is dead code.

**Severity, elevated above the CustomFields precedent (`P1`, not yet fixed):** several
of these 20 are reachable from **pre-authentication** endpoints — login
(`AdminLoginCommandHandler`), password reset request
(`AdminRequestPasswordResetCommandHandler`), password reset completion
(`AdminResetPasswordWithOtpCommandHandler`), magic-link request/verify, and 2FA
verification. An unauthenticated caller sending a malformed encrypted `TenantId` (or
similar) to any of these public endpoints can trigger an uncontrolled HTTP 500 before
any authentication occurs — the same defect class as the original user-reported
CustomFields incident, but on unauthenticated public surface rather than
authenticated admin tooling. Not classified P0: this is a crash/availability-noise
defect (malformed input → 500), not a cross-tenant data exposure, auth bypass, or
secret leak — but it is real, `VERIFIED` reachable by any unauthenticated request, and
is the highest-priority concrete Identity fix once Stage 3 remediation begins.

**Update (Session 4, recovery Batch 1): the 7 pre-authentication sites above are
now `FIXED`, `VERIFIED`.** The corrected total scope (machine-scanned, not
grep-estimated) is **101 sites across 87 files**, not "81 files" — see
`reports/system-recovery/manifests/encrypted-id-boundaries.json`
(`module == "Identity"`) for the authoritative current list. All 7 pre-auth
handlers named in the table above (`AdminLoginCommandHandler`,
`AdminRequestPasswordResetCommandHandler`,
`AdminResetPasswordWithOtpCommandHandler`, `RequestMagicLinkLoginCommandHandler`,
`VerifyMagicLinkLoginCommandHandler`, `Verify2FACommandHandler`,
`ResendAccountSetupEmailCommandHandler`) are fixed and covered by
`tests/Identity.Application.Tests/IdentityPreAuthEncryptedIdTests.cs` (16 tests,
RED confirmed via `git stash` isolation, GREEN after). See
`reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md` §0.8 for full
evidence.

**Update (Session 4, continued): all remaining 93 sites are now `FIXED`,
`VERIFIED` too — 101/101 sites closed.** The authenticated admin-tooling surface
(Admin CRUD, Role, UserGroup, Tenant/TenantDomain, IdentityProvider/
OAuthApplication, DashboardPreset/IdentityContext/RecycleBin, 2 controller-layer
sites) is fixed with the same `TryDecrypt` pattern. The one `UNCERTAIN`
persisted-secret site (`OidcClientService.cs`, `DecryptString` — no
non-throwing sibling exists) is wrapped in a local try/catch converting the
throw into the same `InvalidOperationException` the caller already handles,
and recorded as a justified `SAFE_INTERNAL` allowlist entry in
`manifests/encrypted-id-allowlist.json`. Two of the no-guard sites found during
this pass (`InitiateOidcChallengeCommand`, `ProcessOidcCallbackCommand`) are
themselves pre-authentication SSO login/callback endpoints — same severity
tier as the original 7 pre-auth sites, caught in this later pass rather than
the earlier one. Full evidence in
`reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md` §0.9.
Committed `9b551225`.

**Not yet done:**
- All 6 other required audit dimensions (backend inventory beyond this one defect
  class; frontend inventory and page-chain tracing; permission parity; tenant
  isolation; security beyond encrypted-ids; module architecture).

## Stage 2 repo-wide guard update

Two of the 7 audit dimensions are now covered by repo-wide Stage 2 automated
drift guards (the 5 dimensions in the classification below are unchanged and
still pending):

- **Encrypted-id classification:** guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) now `PASS`es
  repo-wide except for 10 open sites, all inside Entitlements (see
  `Entitlements.md`) — this module contributes none of them.
- **Permission parity:** guard 2.3 — both the backend-internal half
  (`tests/Core.Application.Tests/AllControllersPermissionEnforcementCatalogParityTests.cs`)
  and the backend-vs-frontend half
  (`reports/system-recovery/tools/permission-parity-guard.mjs`) — now `PASS`es
  repo-wide, including this module, with one documented exception elsewhere
  (finding F-08: Venue + OrganizationCore have zero frontend permission
  gating), not applicable here.

## Module classification

**NOT YET PASS overall** (6 of 7 audit dimensions not yet covered) **— the
encrypted-id dimension itself is CLOSED: 101/101 sites (100 fixed, 1 justified
SAFE_INTERNAL allowlist entry).** This is the first of the 12 originally-affected
baseline-active modules to reach full closure on this dimension. Do not treat
any other dimension of this module as audited.
