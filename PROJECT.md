# Project: Monorepo-Wide Idempotency-Key Handling & In-Module Policy Governance

## Architecture
- **Backend**: .NET 10 Modular Monolith (C#), Clean Architecture (Domain, Application, Infrastructure), AstraFlow CQRS, Result<T> pattern, Multi-DB persistence (SQL Server, Oracle, PostgreSQL `SCRIPE_UAT`).
- **Frontend**: Next.js 16 (App Router), React 19, Tailwind CSS, Nexus Design Token System (`--nx-*`), `@core/ui/*` primitives, strict MVVM data flow (`View -> ViewModel -> Repository -> Service -> IApiService`).
- **In-Module Idempotency Architecture (Zero Central Allowlist Law)**:
  - **No Central Registry**: There is NO central dictionary or name-based registry of commands. Modules own their command contracts completely.
  - **Transport**: HTTP Header `Idempotency-Key` (or `X-Idempotency-Key`) is the sole transport authority. Request bodies NEVER carry `IdempotencyKey`.
  - **Declared In-Module Policy (Every mutating command MUST declare one of three policies)**:
    1. `IIdempotentCommand`: Deduplicated with key + durable receipts (default for Create/Action and Update).
    2. `[NaturallyIdempotent("reason")]`: Safe-to-retry operations (such as Deletes) annotated directly in the module. The reason argument is MANDATORY.
    3. `[IdempotencyExempt("reason")]`: High-frequency append-only telemetry/audit operations annotated directly in the module. The reason argument is MANDATORY.
  - **Ingress & Hydration**: `IdempotencyMiddleware` extracts headers into `IIdempotencyContext` and ambient `AsyncLocal`. `IdempotencyPreProcessor` and `ValidationBehavior` hydrate commands via `IdempotencyKeyHydrator` *before* validation.
  - **Concurrency Tokens**: All Update commands carry `RowVersion` / `ExpectedRowVersion` tokens.
  - **Replay Semantics**: `Result.IsReplay()` + `IdempotencyResultFilter` automatically normalize `201 Created` to `200 OK` and append `Idempotency-Replayed: true`.
  - **Generic Governance**: Rule `BE-035` in `scripe arch-check` and generic reflection tests in `Core.Application.Tests` scan all module assemblies to verify that 100% of mutating commands declare a valid policy with a mandatory reason.
  - **Toolchain Alignment**: `scripe-cli` generators (`new-feature`, `new-cqrs`, `new-module`, `evolve-entity`) automatically emit the correct policy annotations by command type.

---

## Feature Inventory
| # | Feature | Description | Milestone | Source |
|---|---------|-------------|-----------|--------|
| 1 | In-Module Policy Marker Attributes & Contracts | Delete `IdempotencyAllowlist.cs`; create `[NaturallyIdempotent("reason")]` and `[IdempotencyExempt("reason")]` attributes with mandatory reason in `Core.Application/Idempotency/`; unify `IIdempotentCommand` and `MaxKeyLength = 120` | M1 | Founder Directive |
| 2 | Controller Result Mapping Standardization | Streamline `ErrorResultExtensions` (`ToIdempotentCreatedAtActionResult`, `ToIdempotentOkResult`) and `IdempotencyResultFilter` with automatic `Result.IsReplay()` inspection | M1 | Survey Exp 2 |
| 3 | Backend Request DTO IdempotencyKey Removal | Remove `IdempotencyKey` property from all 18 request DTOs across Venue, Finance, and CatalogPricing | M2 | Survey Exp 1 |
| 4 | Controller Header-Only Refactoring | Remove `request.IdempotencyKey` arguments from all 17 controller action methods across Venue, Finance, and CatalogPricing | M2 | Survey Exp 1 |
| 5 | Eliminate Inline Checks in `GuestBookingsController` | Delete manual extraction and body comparisons in lines 132–145; implement `CancelGuestReservationCommandValidator` | M2 | Survey Exp 1, 2 |
| 6 | Frontend Header Transport Alignment | Strip `idempotencyKey` from request bodies in `BookingService.ts`, `CommercialPricingService.ts`, `MoneyService.ts`, `GuestPortalService.ts`; update `api.service.ts` | M2 | Survey Exp 1 |
| 7 | In-Module Delete Annotations & Behavioral Truthfulness Audit | Audit all 95 Delete handlers across modules; ensure retried deletes return success (idempotent); update handlers or designate as `IIdempotentCommand`; annotate naturally idempotent deletes with `[NaturallyIdempotent("...")]` | M3 | Founder Directive |
| 8 | Telemetry Exemption & Survey Reconciliation | Annotate genuine telemetry `TrackEventCommand` with `[IdempotencyExempt("...")]`; reconcile 14 survey candidates (4 Logo + 8 Auth commands routed to `IIdempotentCommand`, 1 DTO excluded) | M3 | Founder Directive |
| 9 | Mutating Command Upgrade, Concurrency Tokens & Deduplication Tests | Implement `IIdempotentCommand` across all Create/Action and Update commands with ambient resolution; add `RowVersion` concurrency tokens; verify durable receipts/`IdempotencyBehavior` deduplication with per-module duplicate key tests (same payload -> replay, different payload -> 409 Conflict) | M3 | Survey Exp 3 & Caller Directive |
| 10 | Generic Reflection Architecture Test (Upfront Gate) | Implement generic reflection test in `SCRIPE-Backend/tests/Core.Application.Tests/IdempotencyGovernanceTests.cs` scanning all module assemblies asserting every mutating command declares a valid policy with non-empty justification | M3 / M4 | Founder Directive |
| 11 | Extend Arch-Check Rule `BE-035` (Upfront Gate) | Enhance `arch-check-scanner.ts` in `SCRIPE-Dev-Tools/scripe-cli` to prohibit body `IdempotencyKey` and enforce declared in-module policy | M3 / M4 | Founder Directive |
| 12 | CLI Toolchain Generator Alignment & Tests | Update `scripe new-feature`, `new-cqrs`, `new-module`, `evolve-entity` in `scripe-cli` to emit policy markers; update CLI tests in `scripe-cli/tests` | M4 | Founder Directive |
| 13 | Record ADR & Documentation Parity | Record ADR in `.agents/memory/DECISION_LEDGER.md`; update `.agents/rules/api-conventions.md`, `backend-architecture.md`, `cli-tools.md`, and docs in `SCRIPE-Docs-Portal` | M4 | Founder Directive |
| 14 | Universal Verification Gates | Verify `scripe build backend`, `scripe build frontend`, `scripe arch-check`, and all backend & CLI test suites pass with 0 errors | M5 | Monorepo Law |

---

## Milestones
| # | Name | Scope | Dependencies | Status |
|---|------|-------|-------------|--------|
| M1 | Core Framework, Marker Attributes & Clean Result Mapping | Features 1, 2 (Delete `IdempotencyAllowlist.cs`, create `[NaturallyIdempotent]`, `[IdempotencyExempt]`, constants, result extensions) | none | **DONE** (Attributes & Result mapping verified, 29/29 tests passed, arch-check 0 errors) |
| M2 | Request DTO & Controller Cleanup + Frontend Header Alignment | Features 3, 4, 5, 6 (18 DTOs, 7 Controllers, `CancelGuestReservationCommandValidator`, frontend services) | M1 | **DONE** (18 DTOs, 17 Controllers, Validator, Frontend aligned, 6,706 backend unit tests passed, 367 frontend tests passed, Gate PASS) |
| M3 | Monorepo In-Module Policy Annotations, Command Upgrades & Durable Receipts | Features 7, 8, 9, 10, 11 (Audit 95 Deletes for behavioral truthfulness, Option B implemented, 15 modules + Core receipt migrations across 3 DB providers, 3-transaction protocol with ExecutionStrategy and AES-GCM encryption, 51/51 model snapshot consistency, pilot verified) | M1, M2 | **DONE** (Durable receipt architecture rolled out across 17 contexts x 3 DB engines, 15/15 condition tests passed, 8/8 pilot tests passed, Gate PASS) |
| M4 | CLI Generator Alignment & Documentation Parity | Features 12, 13 (`scripe-cli` generators auto-emitting `IIdempotentCommand` with Option B ambient resolution, CLI tests, Studio templates, ADR-040 recorded, rule docs) | M1, M2, M3 | **DONE** (Generators aligned, 458/458 CLI tests pass, ADR-040 documented, Gate PASS) |
| M5 | Universal Verification Gates & Monorepo Test Suites | Feature 14 (`scripe build backend` 86 projects 0 errors, `scripe build frontend` 189 routes 0 errors, `scripe build docs` 15 routes 0 errors, `scripe arch-check` 0 errors 95/100, 5800+ backend tests pass) | M1, M2, M3, M4 | **DONE** (Full solution builds 0 errors, 51/51 snapshot consistency verified, Reviewer APPROVE, Gate PASS) |


---

## Interface Contracts
### In-Module Policy Markers (`Core.Application/Idempotency/`)
```csharp
namespace Core.Application.Idempotency;

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Struct, Inherited = false, AllowMultiple = false)]
public sealed class NaturallyIdempotentAttribute : Attribute
{
    public string Reason { get; }
    public NaturallyIdempotentAttribute(string reason)
    {
        if (string.IsNullOrWhiteSpace(reason))
            throw new ArgumentException("A non-empty architectural justification reason is mandatory.", nameof(reason));
        Reason = reason;
    }
}

[AttributeUsage(AttributeTargets.Class | AttributeTargets.Struct, Inherited = false, AllowMultiple = false)]
public sealed class IdempotencyExemptAttribute : Attribute
{
    public string Reason { get; }
    public IdempotencyExemptAttribute(string reason)
    {
        if (string.IsNullOrWhiteSpace(reason))
            throw new ArgumentException("A non-empty architectural justification reason is mandatory.", nameof(reason));
        Reason = reason;
    }
}
```

### Ingress & Pipeline Transport Contract
- **HTTP Header**: `Idempotency-Key: <key>` (case-insensitive, max 120 alphanumeric + hyphen/underscore characters).
- **Request Body**: MUST NOT contain `IdempotencyKey`. Any DTO declaring `IdempotencyKey` violates `BE-035`.
- **Command Binding**: All `IIdempotentCommand` implementations define:
  ```csharp
  public string? IdempotencyKey { get; init; } = IdempotencyContext.ResolveAmbientKey(IdempotencyKey);
  ```
- **Validation**: If `IdempotencyKey` is required for a command, its FluentValidator must declare:
  ```csharp
  RuleFor(x => x.IdempotencyKey)
      .NotEmpty().WithMessage("A non-empty Idempotency-Key header is required.")
      .MaximumLength(IdempotencyConstants.MaxKeyLength);
  ```
- **Response Replay**:
  - `Result<T>.WithIdempotentReplay(true)` marks replay on domain result.
  - `IdempotencyResultFilter` normalizes HTTP `201 Created` to `200 OK` and appends `Idempotency-Replayed: true` header.

### Frontend API Service Contract
- In `api.service.ts`:
  ```typescript
  post<T>(endpoint: string, data?: unknown, options?: MutationRequestOptions): Promise<T>
  postPublic<T>(endpoint: string, data?: unknown, signal?: AbortSignal, options?: MutationRequestOptions): Promise<T>
  ```
- In calling services:
  ```typescript
  return this.api.post(ENDPOINT, payload, { idempotencyKey });
  ```
  *(Never pass `idempotencyKey` inside `payload`).*

---

## Code Layout & File Boundaries
- **Milestone 1 Exclusive Files**:
  - `SCRIPE-Backend/src/Core/Core.Application/Idempotency/NaturallyIdempotentAttribute.cs` (new)
  - `SCRIPE-Backend/src/Core/Core.Application/Idempotency/IdempotencyExemptAttribute.cs` (new)
  - `SCRIPE-Backend/src/Core/Core.Application/Idempotency/IIdempotentCommand.cs`
  - `SCRIPE-Backend/src/Core/Core.Application/Idempotency/IdempotencyConstants.cs`
  - `SCRIPE-Backend/src/Core/Core.Application/Idempotency/IdempotencyKey.cs`
  - `SCRIPE-Backend/src/Host/API/Extensions/ErrorResultExtensions.cs`
  - `SCRIPE-Backend/src/Host/API/Filters/IdempotencyResultFilter.cs`
  - **DELETE**: `SCRIPE-Backend/src/Core/Core.Application/Idempotency/IdempotencyAllowlist.cs`
  - **DELETE**: `SCRIPE-Backend/tests/Core.Application.Tests/Idempotency/IdempotencyAllowlistTests.cs`
- **Milestone 2 Exclusive Files**:
  - `SCRIPE-Backend/src/Host/API/Controllers/Venue/ReservationsController.cs`
  - `SCRIPE-Backend/src/Host/API/Controllers/Venue/BookingHoldsController.cs`
  - `SCRIPE-Backend/src/Host/API/Controllers/Venue/GuestBookingsController.cs`
  - `SCRIPE-Backend/src/Host/API/Controllers/Finance/RecordedPaymentsController.cs`
  - `SCRIPE-Backend/src/Host/API/Controllers/Finance/CustomerInvoicesController.cs`
  - `SCRIPE-Backend/src/Host/API/Controllers/CatalogPricing/PriceQuotesController.cs`
  - `SCRIPE-Backend/src/Host/API/Controllers/CatalogPricing/ResourceRentalPricingController.cs`
  - `SCRIPE-Backend/src/Modules/Venue/Venue.Application/DTOs/**`
  - `SCRIPE-Backend/src/Modules/Venue/Venue.Application/Validators/CancelGuestReservationCommandValidator.cs` (new)
  - `SCRIPE-Backend/src/Modules/Finance/Finance.Application/DTOs/**`
  - `SCRIPE-Backend/src/Modules/CatalogPricing/CatalogPricing.Application/DTOs/**`
  - `SCRIPE-Frontend/src/modules/venue/booking/src/data/services/BookingService.ts`
  - `SCRIPE-Frontend/src/modules/venue/commercial/src/data/services/CommercialPricingService.ts`
  - `SCRIPE-Frontend/src/modules/venue/money/src/data/services/MoneyService.ts`
  - `SCRIPE-Frontend/src/modules/venue/guest-portal/src/data/services/guest-portal.service.ts`
  - `SCRIPE-Frontend/src/core/services/api.service.ts`
  - `SCRIPE-Frontend/src/core/common/interfaces/api.interface.ts`
- **Milestone 3 Exclusive Files**:
  - Command records across all modules: `SCRIPE-Backend/src/Modules/**/Commands/**`
- **Milestone 4 Exclusive Files**:
  - `SCRIPE-Dev-Tools/scripe-cli/src/commands/arch-check-scanner.ts`
  - `SCRIPE-Dev-Tools/scripe-cli/src/generators/**`
  - `SCRIPE-Dev-Tools/scripe-cli/tests/**`
  - `SCRIPE-Backend/tests/Core.Application.Tests/IdempotencyGovernanceTests.cs` (new)
  - `.agents/memory/DECISION_LEDGER.md`
  - `.agents/rules/api-conventions.md`
  - `.agents/rules/backend-architecture.md`
  - `.agents/rules/cli-tools.md`
  - `SCRIPE-Docs-Portal/src/content/docs/**`
- **Milestone 5 Shared Verification**:
  - Monorepo compilation, lint, arch-check, backend and CLI test suites.
