# Media Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/Media/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Media/`.

**Status: PARTIAL.** One narrowly-scoped dimension audited (full coverage), plus a
security side-observation that turned into a real, fixed P2/P3. The other 6 required
dimensions remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` (3 of 3 files, full
coverage)

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/Media/Media.Application
```

| # | File | Line | Handler method | Class | Reason |
|---|---|---|---|---|---|
| 1 | `Queries/GetMediasByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param `id` (`MediasController.cs:67-69`) |
| 2 | `Commands/UpdateMediasCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param `id` (`MediasController.cs:115-120`) |
| 3 | `Commands/DeleteMediasCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param `id` (`MediasController.cs:149-151`) |

**Result: 3 Category A, 0 B, 0 C, 0 D — full coverage.** Same `Decrypt` + dead
`Guid.Empty`-check pattern as every other confirmed module.

**`FIXED`, `VERIFIED` (Session 4, recovery Batch 1).** All 3 sites swapped
`Decrypt`→`TryDecrypt` with an explicit `is null || == Guid.Empty` guard, matching the
canonical CustomFields shape. TDD: new
`tests/Media.Application.Tests/MediaMalformedIdTests.cs` (16 tests using the REAL
`IdEncryptionService`, not a mock — malformed base64, `"undefined"`, empty string,
valid-base64/invalid-payload, an id encrypted under a **rotated key**, and a
well-formed encrypted `Guid.Empty`) — RED confirmed 13 failures pre-fix (uncaught
exception instead of the typed `InvalidId` result), GREEN after. The 3 pre-existing
test files (`DeleteMediasCommandHandlerTests.cs`, `UpdateMediasCommandHandlerTests.cs`,
`GetMediasByIdQueryHandlerTests.cs`) mocked the old `.Decrypt(...) → Guid.Empty` shape
— the same "tests the mock, not the bug" trap already documented for CustomFields —
updated to mock `TryDecrypt` instead. Full `Media.Application.Tests`: **36/36**,
fresh. See `reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md` §0.7.

## Finding: `FIXED` — `CreateSession` existence-oracle gap on protected downloads
(P2/P3, closed this session)

While reviewing `DownloadsController.cs` (surfaced as a side-observation during the
encrypted-id sweep), found and closed a real gap:

`Download` (`GET /api/v1/downloads/{*filePath}`) enforces tenant ownership via
`CanAccessFileQuery` — the global EF Core tenant query filter denies rows outside the
caller's tenant, and the controller deliberately maps a denial to a **bare** 404 (not
403) specifically so the response doesn't confirm the path exists. This matters
because Media files are stored flat as `{guid}.{ext}` with no per-tenant folder — an
unguessable name is the only thing protecting a download.

`CreateSession` (`POST /api/v1/downloads/session`) — which mints a session token
later redeemable **anonymously** via `DownloadBySession` — never called
`CanAccessFileQuery` at all. It only checked file existence on disk via
`GetDownloadInfoQuery` → `DownloadService.GetDownloadInfoAsync` (a pure filesystem
`File.Exists` check, no tenant awareness whatsoever). **Any authenticated user of any
tenant** (no specific `medias.*` permission required — `CreateSession` has no
`[PermissionRequired]`, only the controller-level `[Authorize]`) could learn whether
an arbitrary guessed/leaked file path exists on the server (200+`sessionId` vs 404)
for a file belonging to **another tenant** — reopening exactly the existence-oracle
`Download()`'s own doc comment says was deliberately closed.

**Severity determination — traced the full exploit chain before classifying, not
just the entry point:**
- Confirmed `BaseDbContext.CurrentTenantId => _currentUser?.TenantId` (null-safe,
  resolves to `null` for an anonymous/unauthenticated request, does not throw).
- Confirmed the global tenant filter is `entity.TenantId == null || entity.TenantId
  == CurrentTenantId`.
- Therefore: for the anonymous `DownloadBySession → Download` redemption path,
  `CurrentTenantId` is `null`, so the filter only admits `TenantId == null` (globally-
  owned) rows — a stolen/leaked session token for another tenant's file would still
  hit `CanAccessFileQuery` = false at redemption time and 404.
- **Conclusion: the actual file CONTENT of another tenant was never disclosable
  through this gap** — only its *existence*, and only to an already-authenticated
  user of some tenant (not a fully anonymous attacker). Classified P2/P3, not P0.

**Fix:** merged the file-existence check and a new `CanAccessFileQuery` check into
one indistinguishable bare `NotFound()` — matching `Download()`'s own pattern
exactly, so "file doesn't exist" and "file exists but you can't access it" remain
genuinely unified responses, not just a relocated distinguishable-response oracle.

**TDD evidence:** RED confirmed against the real defect (`OkObjectResult` returned
for a file the caller's tenant can't access) before the fix; GREEN after
(`NotFoundResult`, matching `Download()`'s bare-`NotFound()` convention). Full
non-container backend suite: 733/733 passing across 18 projects (up from 731/731).
Committed `6d2628c3`.

**Not yet done:** all 6 other required audit dimensions, including the deferred
webhook/OAuth/credential-storage security pass flagged in Integrations (Media has no
such surface, but hasn't had its own dedicated security-dimension pass either).

## Stage 2 repo-wide guard update

Two of the 7 audit dimensions are now covered by repo-wide Stage 2 automated
drift guards (the 5 dimensions in the classification below are unchanged and
still pending):

- **Encrypted-id classification:** guard 2.6
  (`reports/system-recovery/tools/encrypted-id-guard.mjs`) now `PASS`es
  repo-wide except for 10 open sites, all inside Entitlements (see
  `Entitlements.md`) — unrelated to this module's own fixed-and-verified
  result above.
- **Permission parity:** guard 2.3 — both the backend-internal half
  (`tests/Core.Application.Tests/AllControllersPermissionEnforcementCatalogParityTests.cs`)
  and the backend-vs-frontend half
  (`reports/system-recovery/tools/permission-parity-guard.mjs`) — now `PASS`es
  repo-wide, including this module, with one documented exception elsewhere
  (finding F-08: Venue + OrganizationCore have zero frontend permission
  gating), not applicable here.

## Module classification

**NOT YET PASS overall** (6 of 7 dimensions unaudited — encrypted-id is now closed).
Two real defects found and fixed across two sessions: the encrypted-id class (P1,
3/3 sites, fixed Session 4) and the `CreateSession` existence-oracle gap (P2/P3,
fixed Session 3).
