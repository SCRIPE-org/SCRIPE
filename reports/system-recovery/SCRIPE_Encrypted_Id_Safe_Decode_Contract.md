# SCRIPE — Canonical Safe-Decode Contract for Encrypted Identifiers

> **Status:** ACTIVE. Authored 2026-08-02 (Recovery Session 4), before any mass
> remediation, so that ~450 call sites are changed against a written contract
> rather than a reflex.
>
> **Scope:** every *throwing* decode of an encrypted identifier —
> `IIdEncryptionService.Decrypt`, `.DecryptInt`, `.DecryptString`.
>
> **Authority:** subordinate to `AGENTS.md` and the master blueprint stack. Uses
> the repository's existing `Result` / `Error` / `ErrorCodes` / localizer /
> controller-mapping conventions. **No parallel error system is introduced.**

---

## 0. The defect, stated precisely

A direct `Decrypt` call is **not automatically a defect**.

The defect exists when an **invalid, malformed, tampered, stale, or foreign**
encrypted value can cross a trust boundary and produce any of:

- an uncontrolled exception (`CryptographicException` / `FormatException` →
  `GlobalExceptionMiddleware` default arm → HTTP 500);
- incorrect authorization or tenant confusion;
- a partial mutation;
- an existence oracle (different observable outcome for "absent" vs "foreign").

`IdEncryptionService.Decrypt` throws on malformed input; it **never** returns
`Guid.Empty` for it. Therefore the near-universal repository pattern

```csharp
var id = _idEncryption.Decrypt(request.Id);
if (id == Guid.Empty) return Error.NotFound(...);   // dead branch
```

has a **dead guard**: the author believed `Decrypt` behaved like `TryDecrypt`.

## 1. Canonical primitive

Prefer the existing non-throwing sibling. The canonical shape is the one already
shipped in the CustomFields fix
(`CustomFields.Application/Queries/GetCustomFieldByIdQueryHandler.cs:38-45`):

```csharp
var decrypted = _idEncryption.TryDecrypt(request.Id);
if (decrypted is null || decrypted == Guid.Empty)
{
    return Error.NotFound(
        ErrorCodes.InvalidId,
        _l["entity.invalidId", new { entity = _l.Entity("customField") }]);
}
var id = decrypted.Value;
```

Notes that are part of the contract, not incidental:

- `decrypted == Guid.Empty` is kept **in addition to** the null check. A
  well-formed payload that decodes to the zero guid is never a real entity id.
- The `ErrorType` chosen determines the HTTP status via the controller's own
  switch. The *code* (`ErrorCodes.InvalidId`) may differ from
  `ErrorCodes.NotFound` — a malformed id reveals nothing about what exists, so
  distinguishing it is safe and is better for clients. **"Absent" and "foreign"
  must never be distinguishable from each other** (§2.A, §2.C).

A shared helper is introduced **only** where it removes duplication without
hiding endpoint-specific semantics. It must not collapse the seven cases below
into one status code.

## 2. Contract matrix

### A. Singular resource lookup (`GET /{id}`)

| Input | Outcome |
|---|---|
| malformed / tampered / stale | `ErrorType.NotFound`, code `ErrorCodes.InvalidId` → **404** |
| valid, absent | `ErrorType.NotFound`, code `ErrorCodes.NotFound` → **404** |
| valid, foreign tenant | **identical** to "valid, absent" — same status, same code, same message |

Rationale: hiding existence is the product requirement for tenant-scoped
resources. Enumeration-safety is required and is verified by an explicit test
asserting byte-identical responses for absent vs foreign.

### B. Create / update reference fields (a decoded id that is *not* the target resource)

| Input | Outcome |
|---|---|
| malformed / tampered / stale reference | `ErrorType.Validation`, `ErrorCodes.InvalidId` → **400**, naming the *field*, never the resource |
| valid, absent reference | `ErrorType.Validation` or `NotFound` per the endpoint's existing contract — **do not change an already-correct contract while remediating** |
| valid, foreign-tenant reference | must be indistinguishable from "absent reference"; **never** confirm that the referenced row exists elsewhere |

### C. Destructive operations (`DELETE`, deactivate, revoke, transfer-away)

- Malformed, absent and foreign ids **must cause no mutation at all**.
- The failure must be enumeration-safe: absent and foreign collapse to the same
  response as in §2.A.
- No partial delete. If the operation removes a relation *and* adds one, the new
  reference is validated **before** the old relation is touched (§2.H).
- An explicit "no mutation on failure" test is mandatory per remediated site.

### D. Bulk operations (a collection of encrypted ids)

Default in this codebase is **atomic**: one invalid, absent, or foreign id fails
the entire request with no mutation.

- Invalid ids are **never silently skipped**. Skipping turns a client bug into
  silent data loss.
- Partial results are permitted **only** where the API already documents and
  tests a per-item result shape. Remediation must not invent one.
- The failure response must not enumerate which specific ids were foreign vs
  absent.

### E. Authorization / tenant-context identifiers

- Fail **closed**. A decode failure must never widen scope and must never fall
  back to the home tenant, to "no filter", or to `Guid.Empty`.
- The typed outcome is **403** with the endpoint's existing forbidden code (e.g.
  `TENANT_CONTEXT_INVALID` in `TenantContextMiddleware`), never 500 and never a
  silent pass-through.
- Applies to `X-Tenant-Context`, impersonation targets, scoped-access grants and
  any id whose value selects an authorization scope.

### F. Internal, invariant-protected values

A throwing `Decrypt` is acceptable **only** when all of the following are proven
and written down in the allowlist entry:

1. the source is demonstrably internal (not reachable from any request field);
2. the value is integrity-protected (server-generated in the same process, or
   protected by a signature checked earlier);
3. staleness is impossible (not persisted across a key rotation).

Every such site requires an allowlist entry with `file`, `member`, `reason`,
`trustedSource`, `invariant`, `owner` and, where applicable, `removalCondition`.
An entry missing any field grants nothing and fails the guard
(`tools/encrypted-id-guard.mjs`).

### G. Persisted encrypted references and persisted secrets

Values read back out of the database (`Encrypted*` columns, stored ids on old
rows) must survive:

- **encryption-key rotation** — the payload was encrypted under a previous key;
- **historical/stale rows** written by an older schema.

Contract: a failed decode of a persisted value must degrade, not crash.

- Background jobs: skip the row, log a **non-sensitive** identifier (the row's
  primary key — never the decoded value, never the ciphertext), continue the run.
- User-facing reads: return the record with the undecodable field omitted or the
  feature disabled, not a 500.
- Payment/identity gateway credentials: fail the *specific* gateway operation
  with a typed configuration error; never leak the ciphertext or the decoded
  secret into logs or responses.

### H. Reference reassignment (cross-cutting, applies on top of B/C)

For any update that changes a referenced entity id:

1. decode safely (§1);
2. load the new reference through the **tenant-filtered** boundary;
3. validate the effective tenant and the scope/ownership;
4. treat absent and foreign identically (§2.B);
5. **do not detach the old relation until the new one is validated**;
6. no partial mutation on failure.

## 3. Logging rules (all cases)

- Never log the decoded identifier.
- Never log details of a foreign resource.
- Logging the *supplied* (still-encrypted) value is permitted only at
  `LogWarning` and only where it is needed to support a client; prefer logging
  the length/shape instead.

## 4. Layer placement

Preferred: the controller accepts the encrypted string and dispatches a
command/query carrying the **opaque string**; the application boundary performs
the authorization-aware decode. Domain behaviour never moves into controllers.

Where the repository deliberately decodes at the controller boundary (existing,
widespread), remediation:

- uses a non-throwing decode;
- returns the repository-standard safe error for that controller;
- leaks no decryption-failure detail;
- preserves authorization ordering and tenant-context evaluation;
- adds a controller/action test.

`EncryptedGuidModelBinder` (`Host/API/Extensions/EncryptedGuidModelBinder.cs`)
is an existing non-throwing wrapper and is an acceptable target pattern for
controller parameters — **with two caveats recorded as separate findings**: it
accepts a plain unencrypted `Guid` (`:56`), and on failure of a *nullable*
parameter it binds `null` rather than a model error (`:84-87`), which can widen
an optional filter. Neither is the crash class; both are tracked separately.

## 5. Test obligations per remediated pattern

Where applicable to the site's case (A–H), tests must cover:

malformed base64 · valid base64 with invalid protected payload · tampered value ·
wrong key/purpose · stale id · encrypted `Guid.Empty` · valid-but-absent ·
valid foreign-tenant · valid same-tenant · system admin with `ContextTenantId`
≠ home `TenantId` · missing tenant context · duplicate submit · bulk with one
invalid id · bulk with one foreign id · no mutation on failure · no partial
mutation where atomic · identical external result for absent vs foreign ·
correct audit behaviour · logging without leaking the decoded identifier.

**The real `IdEncryptionService` is used for malformed/tampered regression
tests.** A mock configured to return the desired value proves the mock, not the
defect — that is precisely why the original CustomFields bug shipped. Mocks are
permitted only for dependencies unrelated to the behaviour under test.
