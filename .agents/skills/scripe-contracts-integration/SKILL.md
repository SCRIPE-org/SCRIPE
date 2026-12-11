---
name: scripe-contracts-integration
description: Inter-module synchronous contract interfaces, transactional Outbox/Inbox asynchronous events, and physical decoupling enforcement.
---

# SCRIPE Cross-Module Contracts & Outbox Integration

> **CLI-FIRST. ARCHITECTURE-ALWAYS. EVIDENCE-REQUIRED.**  
> Governs inter-module communication, synchronous contract interfaces, and transactional Outbox/Inbox event choreography.

---

## 1. Cross-Module Communication Law

In the SCRIPE Modular Monolith, modules are physically decoupled. Modules MUST communicate using only two sanctioned channels:

### 1. Synchronous Channel (Read-Only Contracts & Shared Document/Exchange Ports)
- For synchronous data queries and service invocations across module boundaries (e.g., Venue module needing athlete name from Academy module, or Billing generating a PDF via `IDocumentGenerationService`).
- **Interface Location (`BE-001`):** `Core.Application/Abstractions/` (e.g., `IAdminReader`, `IPartyReader`, `IFinanceContract`, `ISportsCoreContract`), `Core.Application/DataExchange/` (`IEntityDataExchangeProvider`), and `Core.Application/Documents/` (`IDocumentGenerationService`, `IReportDatasetProvider`).
- **Superseded Legacy Pattern:** Separate `Scripe.Module.{Name}.Contracts` projects are **superseded and prohibited** under `BE-001` (every module must contain strictly `.Domain`, `.Application`, and `.Infrastructure`).
- **Implementation Location:** `Scripe.Module.{Name}.Infrastructure/` (for `IEntityDataExchangeProvider` and `IReportDatasetProvider` per `BE-049`, and cross-module readers/contracts) or `DataTransfer.Infrastructure` (for `IDocumentGenerationService`).
- **Constraint:** Synchronous contracts MUST return lightweight DTOs or `Result<T>` without exposing peer `DbContext` or `Domain` entities. Synchronous cross-module state mutation is strictly prohibited.

### 2. Asynchronous Channel (Transactional Outbox Pattern)
- For cross-module state changes and event propagation (e.g., `BookingConfirmedEvent` triggering invoice creation in Billing).
- **Domain Event:** Defined in `Domain/Events/` inheriting from AstraFlow `INotification`.
- **Outbox Persistence:** Serialized and saved into the module's dedicated `outbox_messages` table in the SAME database transaction as the business entity.
- **Relay Worker:** Background worker (`IAutoRegisteredJob`) polls `outbox_messages`, publishes to AstraFlow in-memory mediator or message bus, and records execution in the target module's `inbox_messages`.
- **Idempotency:** Consumers check `inbox_messages` to guarantee exactly-once processing.

---

## 2. CLI Tooling Commands

Manage contracts and Outbox event lifecycles via CLI:

```bash
# Scaffold an inter-module synchronous contract interface
scripe new-contract <Module> <InterfaceName>

# Inspect unprocessed, pending, or failed Outbox/Inbox messages
scripe db outbox status
scripe db outbox status -m Venue

# Replay failed or poisoned Outbox messages
scripe db outbox replay
scripe db outbox replay -m Venue

# Purge processed Outbox messages past retention period (Requires confirmation)
scripe db outbox purge -m Venue --confirm
```

---

## 3. Integration Invariants & Anti-Patterns

| Permitted Pattern | Prohibited Anti-Pattern |
|---|---|
| Logical foreign key: `public Guid AthleteId { get; set; }` | Physical EF navigation: `public Athlete Athlete { get; set; }` |
| Reading via `Core.Application.Abstractions` (`ISportsCoreContract`, `IPartyReader`, `IDocumentGenerationService`) | Directly querying `AcademyDbContext.Athletes` from Venue, or creating `{Name}.Contracts` projects (`BE-001`) |
| Publishing `BookingCreatedEvent` via Outbox | Calling `BillingService.CreateInvoiceAsync()` inside Venue handler |
| Schema-isolated outbox: `venue.outbox_messages` | Shared outbox table in `dbo.outbox_messages` |
