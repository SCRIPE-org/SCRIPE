---
trigger: model_decision
description: "Rules for API design, Result<T> pattern, endpoint conventions, response formats, rate limiting, and CORS."
---

# SCRIPE API Conventions & Patterns

> Rules for API design, response formats, versioning, and infrastructure patterns.

---

## Result Pattern (No Exceptions for Flow Control)

All handlers return `Result<T>` — never throw exceptions for expected errors:
```csharp
// ✅ Correct
if (entity == null)
    return Result<EntityResponse>.Fail("Entity not found");

// ❌ Wrong — never throw for business logic
throw new NotFoundException("Entity not found");
```

Exception handling is ONLY for unexpected errors (caught by `UnhandledExceptionBehavior`).

---

## API Versioning

- Default version: `v1` (applied automatically)
- Controllers do NOT need `[ApiVersion]` unless supporting multiple versions
- Versioned routes: `/api/v1/features`, `/api/v2/features`
- Use query string or URL path versioning (configured in `Program.cs`)

---

## Response Formats

### Success Responses
```json
// Single item
{ "id": "encrypted-id", "name": "...", ... }

// Paginated list
{ "items": [...], "totalCount": 100, "page": 1, "pageSize": 20 }
```

### Error Responses (Structured)
```json
{
  "statusCode": 400,
  "errorCode": "BAD_REQUEST",
  "message": "Invalid input.",
  "errors": ["Name is required"]
}
```

- **NEVER leak stack traces** — global exception handler sanitizes all responses
- Use FluentValidation for input validation (auto-returns 400 with structured errors)
- For controller-level guard clauses (e.g., encrypted ID decryption failures, missing files), ALWAYS use the `ErrorResultExtensions` helpers (`this.BadRequestError(...)`, `this.NotFoundError(...)`, `this.ConflictError(...)`, `this.UnprocessableError(...)`, `this.ForbiddenError(...)`, `this.UnauthorizedError(...)`) instead of anonymous `BadRequest(new { error = ... })` objects.
- Handler `Result<T>` failures use prefix-based mapping via `result.ToErrorResult()` (`NOT_FOUND:`, `FORBIDDEN:`, `CONFLICT:`, `UNPROCESSABLE:`, `VALIDATION:`).

---

## Idempotency Transport & Replay Conventions (ADR-039 / ADR-040)

1. **Header-Only Transport & Request DTO Prohibition:**
   - Idempotency keys MUST be transported exclusively via HTTP header (`Idempotency-Key` or `X-Idempotency-Key`).
   - **Request DTO Prohibition (BE-035):** Request DTOs / body records must NEVER contain an `IdempotencyKey` property or constructor parameter. Arch-check rule `BE-035` strictly flags and rejects any request DTO declaring `IdempotencyKey`.
   - Controllers resolve ambient keys automatically via `IdempotencyContext.Current` or extract them using `this.GetIdempotencyKey(out var idempotencyKey)`.
   - Commands implementing `IIdempotentCommand` resolve the ambient key by default: `public string? IdempotencyKey { get; init; } = IdempotencyContext.ResolveAmbientKey(IdempotencyKey);`.
   - **NEVER** write manual `Request.Headers["X-Idempotency-Key"]` extraction in controllers or use the retired `[IdempotentEndpoint]` attribute.
2. **Replay Signaling & Status Code Normalization:**
   - Handlers return `Result.Replay(response)` (or `result.WithIdempotentReplay()`) when returning a stored idempotent receipt.
   - Create endpoints (`HttpPost`) use `this.ToIdempotentCreatedAtActionResult(...)` or `this.ToIdempotentCreatedResult(...)`:
     * Emits `201 Created` with `Location` header on first execution.
     * Normalizes to `200 OK` with `Idempotency-Replayed: true` HTTP response header on replay.
   - Update/State-transition endpoints (`HttpPut`, `HttpPatch`) use `this.ToIdempotentOkResult(result)`:
     * Emits `200 OK` and attaches `Idempotency-Replayed: true` on replay.
3. **Structured Conflict Error Codes (409 Conflict):**
   - `idempotency.in_progress`: A concurrent request with the same idempotency key is currently executing within its execution lease. The client should retry with exponential backoff.
   - `idempotency.key_payload_mismatch`: The idempotency key was reused with a different canonical request payload or fingerprint (`IdempotencyFingerprint.ComputeSha256Hex`). Reusing keys across different operations is forbidden.
   - `idempotency.non_replayable_secret`: The initial operation produced non-replayable credentials (such as raw API tokens, ephemeral signing keys, or transient export secrets) that cannot be persisted in plaintext. Clients must generate a new operation key.

---

## Controller Patterns

### Standard CRUD Endpoint Order
```csharp
[HttpGet]           // 1. List (paginated)
[HttpGet("{id}")]   // 2. Get by ID
[HttpPost]          // 3. Create
[HttpPut("{id}")]   // 4. Update
[HttpDelete("{id}")]// 5. Delete
```

### Pagination Parameters
```csharp
[HttpGet]
public async Task<IActionResult> GetAll(
    int page = 1,
    int pageSize = 20,
    string? search = null,
    string? sortBy = null,
    bool sortDesc = false)
{
    pageSize = Math.Min(pageSize, 100); // Max page size guard
    // ...
}
```

### File Upload Endpoints
```csharp
[HttpPost("{id}/logo")]
[RequestSizeLimit(5_000_000)] // 5MB
public async Task<IActionResult> UploadLogo(Guid id, IFormFile file)
```

---

## CORS Configuration

- Configured in `Program.cs` via `AddCors()`
- Development: allows `localhost:3000` (Next.js dev)
- Production: restrict to actual domain
- Credentials enabled for cookie-based auth
- **NEVER use `AllowAnyOrigin()` with credentials**

---

## Health Checks

| Endpoint | Purpose |
|---|---|
| `/health` | Liveness probe — returns 200 if process is alive |
| `/health/ready` | Readiness probe — checks DB, Redis, external services |

Health checks are registered in `Program.cs` via `AddHealthChecks()`.

---

## ETag Caching

- GET responses include `ETag` header (hash of response body)
- `If-None-Match` header to check freshness — returns 304 if unchanged
- Applied to list/detail GET endpoints
- Reduces bandwidth for unchanged data

---

## Serialization Rules

- JSON serialization via `System.Text.Json` (NOT Newtonsoft)
- Configured in `Program.cs`: camelCase, ignore null values
- DateTime: always UTC (`DateTime.UtcNow`, never `DateTime.Now`)
- Guids: lowercase format
- Enums: serialized as strings (not integers)

---

## Optimistic Concurrency

- All `AuditableEntity` types have `RowVersion` (byte[])
- Update requests MUST include the current `RowVersion`
- If another user modified the entity, returns 409 Conflict
- **ALWAYS include `RowVersion` in update DTOs**

---

## File Management Patterns

### Chunked Upload
```
POST /api/uploads
Content-Type: multipart/form-data
Headers: X-Chunk-Index, X-Total-Chunks, X-File-Id
```

### Download Sessions
```
POST /api/downloads/session  → { sessionId: "..." }
GET  /api/downloads/session/{id}  → file stream (no auth needed)
```

### File Validation Rules
- Extension whitelist (configurable)
- Max file size limits per entity type
- Content-type validation (matches extension)
- **NEVER trust client-provided content type alone**

---

## Webhook System

When creating features that emit events:
1. Define the event type in `WebhookEventType` enum
2. Raise domain event in the handler
3. Webhook dispatcher automatically sends to registered URLs
4. Payload format: JSON with event type, timestamp, and data

---

## Rate Limiting Policies

| Policy | Limit | Window | Used On |
|---|---|---|---|
| `per-user` | 100 requests | 1 minute (sliding) | All authenticated endpoints |
| `login` | 10 requests | 5 minutes | Auth endpoints only |
| `global` | 1000 requests | 1 minute | Per IP (DDoS protection) |

### Adding Custom Rate Limit
```csharp
[EnableRateLimiting("custom-policy")]  // Define policy in Program.cs
```

---

## Idempotency & Mutation Conventions (ADR-039 / ADR-040)

- **Header-Only Transport:** Clients supply idempotency keys exclusively via `Idempotency-Key` or `X-Idempotency-Key` HTTP headers. Request DTOs and JSON body payloads must NEVER include an `IdempotencyKey` field (enforced by `BE-035`). Ambient keys are hydrated into commands automatically via `IdempotencyContext.ResolveAmbientKey()`.
- **Command Policy Governance:** Every mutating command declares its policy directly in its module:
  - `IIdempotentCommand`: Emitted by default across all CRUD commands (`Create`, `Update`, `Delete`). Handlers return `NotFound` when the entity is absent, but duplicate executions with the same key replay the recorded success receipt.
  - `[NaturallyIdempotent("<reason>")]`: Reserved for handlers that genuinely return success on absent targets (like `RemoveTenantGateway`, `RevokeRefreshToken`). Justification must be $\ge 10$ characters and non-boilerplate.
  - `[IdempotencyExempt("<reason>")]`: For append-only telemetry, heartbeats, and high-frequency metrics. Justification must be $\ge 10$ characters.
- **Replay Signaling:** Replayed responses emit `Idempotency-Replayed: true` HTTP header and return HTTP `200 OK` (even on duplicate create or delete).

