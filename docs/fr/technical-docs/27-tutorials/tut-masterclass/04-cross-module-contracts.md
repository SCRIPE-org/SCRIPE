# Master Class : Contrats Inter-modules et Événements AstraFlow

Architecture de microservices autonome : découplage des modules avec des GUID logiques, des messages d'outbox transactionnels et des consommateurs idempotents.

Les clés étrangères physiques entre modules détruisent l'autonomie. Apprenez à connecter des modules autonomes à l'aide de GUID logiques et d'événements outbox AstraFlow.

**Master Class : Contrats Inter-modules et Événements AstraFlow**

#### Execute Primary Step

```bash
$ scripe new-event Invoicing InvoicePaid
Architecture de microservices autonome : découplage des modules avec des GUID logiques, des messages d'outbox transactionnels et des consommateurs idempotents.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Architecture de microservices autonome : découplage des modules avec des GUID logiques, des messages d'outbox transactionnels et des consommateurs idempotents.
```

## Master Class : Contrats Inter-modules et Événements AstraFlow

### Step 1: Master Class : Contrats Inter-modules et Événements AstraFlow

Architecture de microservices autonome : découplage des modules avec des GUID logiques, des messages d'outbox transactionnels et des consommateurs idempotents.

<!-- Step 1: Logical Reference -->
```csharp
public class Match : AuditableEntity
{
    // Logical cross-module reference to Venue module
    public Guid LogicalVenueId { get; set; }
}
```

### Step 2: Master Class : Contrats Inter-modules et Événements AstraFlow

Architecture de microservices autonome : découplage des modules avec des GUID logiques, des messages d'outbox transactionnels et des consommateurs idempotents.

<!-- Step 2: Raise Domain Event -->
```bash
match.AddDomainEvent(new MatchScheduledEvent(match.Id, match.LogicalVenueId, match.ScheduledAt));
await _repository.UpdateAsync(match, ct);
```

### Step 3: Master Class : Contrats Inter-modules et Événements AstraFlow

Architecture de microservices autonome : découplage des modules avec des GUID logiques, des messages d'outbox transactionnels et des consommateurs idempotents.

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
> **Master Class : Contrats Inter-modules et Événements AstraFlow**
> 
> Architecture de microservices autonome : découplage des modules avec des GUID logiques, des messages d'outbox transactionnels et des consommateurs idempotents.

---

## See Also

- [Master Class : Génération de Modules de Bout en Bout](../../technical-docs/27-tutorials/tut-masterclass)
- [Master Class : Migrations Multi-BD et Chiffrement d'Enveloppe](../../technical-docs/27-tutorials/tut-masterclass)
- [Master Class : Modélisation Relationnelle Visuelle sur le Canevas Studio](../../technical-docs/27-tutorials/tut-masterclass)

