---
name: scripe-contracts-integration
description: SCRIPE Cross-Module Contracts & Outbox Integration. Synchronous inter-module read contracts (Contracts/), asynchronous event-driven Outbox/Inbox patterns, and strict physical decoupling.
---

# SCRIPE Cross-Module Contracts & Outbox Integration (`scripe-contracts-integration`)

> **LOGICAL REFERENCES ONLY. ZERO CROSS-MODULE EF NAVIGATION. OUTBOX AT LEAST ONCE.**  
> Authoritative guidance for inter-module communication and event-driven data synchronization across SCRIPE modules (`Identity`, `Venue`, `Academy`, `FootballIntelligence`).

---

## 1. Golden Law of Module Independence

```
  ========================================================================
     NO CROSS-MODULE FOREIGN KEYS. NO CROSS-MODULE NAVIGATION PROPERTIES.
  ========================================================================
   Modules MUST remain physically independent. If Module A needs data from
   Module B, it queries via `Contracts/` or listens via Outbox domain events.
  ========================================================================
```

1. **Logical Foreign Keys Only:**
   - In `CourtMaintenance`, `CourtId` is stored as `Guid CourtId { get; set; }`.
   - `.HasForeignKey()` or `public Court Court { get; set; }` across modules is strictly forbidden.
2. **Schema Isolation:**
   - Every module maintains its own isolated database schema (`venue.*`, `identity.*`, `academy.*`).
   - Modules never share tables or collapse into `dbo`/`public`.

---

## 2. Synchronous Reads: The `Contracts/` Pattern

When Module A synchronously needs read-only data from Module B (e.g. `Venue` needs to check user status in `Identity`):
1. Module B defines a contract in `Scripe.Module.Identity.Contracts`:
   ```csharp
   namespace Scripe.Module.Identity.Contracts;

   public interface IIdentityUserReader
   {
       Task<Result<UserSummaryDto>> GetUserSummaryAsync(Guid userId, CancellationToken ct = default);
   }
   ```
2. Module B implements it in its `Infrastructure` or `Application` layer.
3. Module A references ONLY `Scripe.Module.Identity.Contracts` (never `Application` or `Infrastructure`).
4. Generate contracts via:
   ```bash
   scripe new-contract Identity IUserStatusReader
   ```

---

## 3. Asynchronous Updates: The Outbox/Inbox Pattern

For any state change that impacts another module (e.g. `VenueBookedEvent`, `CoachEvaluatedEvent`):
1. **Producer Side (Outbox):**
   - The command handler saves business state and writes an `OutboxMessage` in the **same database transaction**.
   - Outbox worker polls `venue.outbox_messages` and publishes to the AstraFlow message broker.
2. **Consumer Side (Inbox):**
   - The consumer saves the event to its dedicated `inbox_messages` table to guarantee idempotency.
   - If `MessageId` has already been processed, the duplicate is ignored.

### Outbox Operational Commands
```bash
# Check unprocessed or dead-letter outbox messages
scripe db outbox status -m Venue

# Replay failed or poisoned outbox messages
scripe db outbox replay -m Venue

# Purge processed messages past retention (requires confirmation)
scripe db outbox purge -m Venue --confirm
```
