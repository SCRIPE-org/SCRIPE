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

### 1. Synchronous Channel (Read-Only Contracts)
- For synchronous data queries across module boundaries (e.g., Venue module needing athlete name from Academy module).
- **Interface Location:** `Scripe.Module.{Name}.Contracts` (e.g., `IAthleteContract`).
- **Implementation Location:** `Scripe.Module.{Name}.Application/Contracts` or `Infrastructure`.
- **Constraint:** Synchronous contracts MUST be read-only and return lightweight DTOs or `Result<T>`. Synchronous cross-module state mutation is strictly prohibited.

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
| Reading via `IAthleteContract.GetSummaryAsync(athleteId)` | Directly querying `AcademyDbContext.Athletes` from Venue |
| Publishing `BookingCreatedEvent` via Outbox | Calling `BillingService.CreateInvoiceAsync()` inside Venue handler |
| Schema-isolated outbox: `venue.outbox_messages` | Shared outbox table in `dbo.outbox_messages` |
