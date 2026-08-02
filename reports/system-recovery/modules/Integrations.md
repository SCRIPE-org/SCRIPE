# Integrations Module — Forensic Audit (PARTIAL)

**Scope:** `SCRIPE-Backend/src/Modules/Integrations/` (Domain, Application, Infrastructure),
`SCRIPE-Backend/src/Host/API/Controllers/Integrations/`.

**Status: PARTIAL.** One narrowly-scoped dimension audited so far, plus a brief
secret-handling side-check. The other 6 required dimensions remain unaudited.

---

## Dimension: Encrypted-id call-site classification — `VERIFIED` (3 of 3 files, full
coverage — module is small)

```
grep -rlP "(?<!Try)\.Decrypt\(" --include="*Handler.cs" src/Modules/Integrations/Integrations.Application
```

Independently re-run: exactly 3 files, matching the subagent's list exactly.

| # | File | Line | Handler method | Class | Reason |
|---|---|---|---|---|---|
| 1 | `Commands/DeleteIntegrationCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param `id` (`IntegrationsController.cs:149`) — **spot-verified directly**: read lines 25-44, confirmed exact `_idEncryption.Decrypt(request.Id)` + dead `Guid.Empty` check pattern. |
| 2 | `Commands/UpdateIntegrationCommandHandler.cs` | 35 | `Handle` | A | `request.Id` from route param `id` (`IntegrationsController.cs:118`) |
| 3 | `Queries/GetIntegrationByIdQueryHandler.cs` | 38 | `Handle` | A | `request.Id` from route param `id` (`IntegrationsController.cs:70`) |

**Result: 3 Category A (external/untrusted), 0 B, 0 C, 0 D — full coverage, this
module is small enough that all files were classified, not just a sample.** Same
defect pattern as every other confirmed module: `Decrypt` + dead `Guid.Empty` check
instead of `TryDecrypt`.

## Side-check: secret handling in the 3 flagged handlers — no finding

Since Integrations manages third-party API keys, webhooks, and OAuth connections,
the 3 flagged handlers were checked for raw secret/API-key/webhook-signing-secret
exposure (logging, response DTOs, unencrypted storage) while already open. Nothing
found — these 3 handlers (Delete/Update/GetById on the integration record itself)
don't touch credential material directly. **This was a narrow side-check only, not a
targeted audit** — webhook signature verification, OAuth token storage, and
credential DTOs elsewhere in the module have NOT been checked and remain open work
for a future security-dimension pass.

**Not yet done:** all 6 other required audit dimensions, including the deferred
secret-handling deep-dive noted above.

## Module classification

**NOT YET PASS overall** (6 of 7 dimensions unaudited). The encrypted-id dimension
has full coverage (3/3 files) and confirms a real P1 defect — same fix pattern
already proven safe in CustomFields, not yet applied here.
