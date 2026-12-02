# Meisterklasse: Modulübergreifende Verträge & AstraFlow-Events

Autonome Microservice-Architektur: Entkopplung von Modulen mit logischen GUIDs, transaktionalen Outbox-Nachrichten und idempotenten Event-Consumern.

Physische Fremdschlüssel über Modulgrenzen hinweg zerstören die Autonomie. In dieser Meisterklasse lernen Sie, autonome Module über logische GUIDs und AstraFlow Outbox-Events zu verbinden.

**Meisterklasse: Modulübergreifende Verträge & AstraFlow-Events**

#### Execute Primary Step

```bash
$ scripe new-event Invoicing InvoicePaid
Autonome Microservice-Architektur: Entkopplung von Modulen mit logischen GUIDs, transaktionalen Outbox-Nachrichten und idempotenten Event-Consumern.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Autonome Microservice-Architektur: Entkopplung von Modulen mit logischen GUIDs, transaktionalen Outbox-Nachrichten und idempotenten Event-Consumern.
```

## Meisterklasse: Modulübergreifende Verträge & AstraFlow-Events

### Step 1: Meisterklasse: Modulübergreifende Verträge & AstraFlow-Events

Autonome Microservice-Architektur: Entkopplung von Modulen mit logischen GUIDs, transaktionalen Outbox-Nachrichten und idempotenten Event-Consumern.

<!-- Step 1: Logical Reference -->
```csharp
public class Match : AuditableEntity
{
    // Logical cross-module reference to Venue module
    public Guid LogicalVenueId { get; set; }
}
```

### Step 2: Meisterklasse: Modulübergreifende Verträge & AstraFlow-Events

Autonome Microservice-Architektur: Entkopplung von Modulen mit logischen GUIDs, transaktionalen Outbox-Nachrichten und idempotenten Event-Consumern.

<!-- Step 2: Raise Domain Event -->
```bash
match.AddDomainEvent(new MatchScheduledEvent(match.Id, match.LogicalVenueId, match.ScheduledAt));
await _repository.UpdateAsync(match, ct);
```

### Step 3: Meisterklasse: Modulübergreifende Verträge & AstraFlow-Events

Autonome Microservice-Architektur: Entkopplung von Modulen mit logischen GUIDs, transaktionalen Outbox-Nachrichten und idempotenten Event-Consumern.

<!-- Step 3: Idempotent Consumer -->
```csharp
public class MatchScheduledConsumer : INotificationHandler<MatchScheduledEvent>
{
    public async Task Handle(MatchScheduledEvent notification, CancellationToken ct)
    {
        // Idempotent venue reservation logic
    }
}
```

> [!NOTE]
> **Meisterklasse: Modulübergreifende Verträge & AstraFlow-Events**
> 
> Autonome Microservice-Architektur: Entkopplung von Modulen mit logischen GUIDs, transaktionalen Outbox-Nachrichten und idempotenten Event-Consumern.

---

## See Also

- [Meisterklasse: End-to-End Modul-Generierung](../../technical-docs/27-tutorials/tut-masterclass)
- [Meisterklasse: Multi-DB-Migrationen & Umschlagverschlüsselung](../../technical-docs/27-tutorials/tut-masterclass)
- [Meisterklasse: Visuelle relationale Modellierung auf dem Studio-Canvas](../../technical-docs/27-tutorials/tut-masterclass)

