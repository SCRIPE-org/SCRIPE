# Clase Maestra: Contratos Entre Módulos y Eventos AstraFlow

Arquitectura de microservicios autónoma: Desacoplamiento de módulos con GUID lógicos, mensajes de outbox transaccionales y consumidores idempotentes.

Las claves foráneas físicas entre módulos destruyen la autonomía. En esta clase maestra aprenderá a conectar módulos autónomos utilizando GUID lógicos y eventos de outbox AstraFlow.

**Clase Maestra: Contratos Entre Módulos y Eventos AstraFlow**

#### Execute Primary Step

```bash
$ scripe new-event Invoicing InvoicePaid
Arquitectura de microservicios autónoma: Desacoplamiento de módulos con GUID lógicos, mensajes de outbox transaccionales y consumidores idempotentes.
```

#### Run Quality Gate

```bash
$ scripe check --quick
Arquitectura de microservicios autónoma: Desacoplamiento de módulos con GUID lógicos, mensajes de outbox transaccionales y consumidores idempotentes.
```

## Clase Maestra: Contratos Entre Módulos y Eventos AstraFlow

### Step 1: Clase Maestra: Contratos Entre Módulos y Eventos AstraFlow

Arquitectura de microservicios autónoma: Desacoplamiento de módulos con GUID lógicos, mensajes de outbox transaccionales y consumidores idempotentes.

<!-- Step 1: Logical Reference -->
```csharp
public class Match : AuditableEntity
{
    // Logical cross-module reference to Venue module
    public Guid LogicalVenueId { get; set; }
}
```

### Step 2: Clase Maestra: Contratos Entre Módulos y Eventos AstraFlow

Arquitectura de microservicios autónoma: Desacoplamiento de módulos con GUID lógicos, mensajes de outbox transaccionales y consumidores idempotentes.

<!-- Step 2: Raise Domain Event -->
```bash
match.AddDomainEvent(new MatchScheduledEvent(match.Id, match.LogicalVenueId, match.ScheduledAt));
await _repository.UpdateAsync(match, ct);
```

### Step 3: Clase Maestra: Contratos Entre Módulos y Eventos AstraFlow

Arquitectura de microservicios autónoma: Desacoplamiento de módulos con GUID lógicos, mensajes de outbox transaccionales y consumidores idempotentes.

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
> **Clase Maestra: Contratos Entre Módulos y Eventos AstraFlow**
> 
> Arquitectura de microservicios autónoma: Desacoplamiento de módulos con GUID lógicos, mensajes de outbox transaccionales y consumidores idempotentes.

---

## See Also

- [Clase Maestra: Generación de Módulos de Extremo a Extremo](../../technical-docs/27-tutorials/tut-masterclass)
- [Clase Maestra: Migraciones Multi-BD y Cifrado de Sobre](../../technical-docs/27-tutorials/tut-masterclass)
- [Clase Maestra: Modelado Relacional Visual en el Lienzo de Studio](../../technical-docs/27-tutorials/tut-masterclass)

