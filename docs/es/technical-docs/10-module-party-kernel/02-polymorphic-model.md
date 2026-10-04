# Modelo polimórfico de partes y gestión de contactos

Identidad unificada para personas, empresas y proveedores con gestión multicanal de puntos de contacto.

El Party Kernel ofrece una identidad centralizada para personas y organizaciones a lo largo de todo el sistema.

> [!NOTE]
> **Separación de identidad y roles**
> 
> Una misma entidad puede desempeñar simultáneamente roles de cliente, entrenador y proveedor corporativo.

## Arquitectura Persona vs. Organización

Clase base polimórfica que separa datos demográficos individuales de estructuras societarias mercantiles.

<!-- src/Modules/PartyKernel/PartyKernel.Domain/Entities/Party.cs -->
```csharp
public abstract class Party : TenantAggregateRoot
{
    public PartyType Type { get; protected set; }
    public string DisplayName { get; protected set; } = string.Empty;
    public List<ContactPoint> ContactPoints { get; } = new();
    public List<PartyRole> Roles { get; } = new();

    public void AddContactPoint(ContactPointType type, string value, bool isPrimary = false)
    {
        if (isPrimary) ContactPoints.ForEach(cp => cp.ClearPrimary());
        ContactPoints.Add(new ContactPoint(Id, type, value, isPrimary));
    }
}

public sealed class PartyPerson : Party
{
    public string FirstName { get; private set; } = string.Empty;
    public string LastName { get; private set; } = string.Empty;
    public DateOnly? BirthDate { get; private set; }
}

public sealed class PartyOrganization : Party
{
    public string LegalName { get; private set; } = string.Empty;
    public string TaxRegistrationNumber { get; private set; } = string.Empty;
}
```

## Gestión de puntos de contacto multicanal

Datos de contacto omnicanal (correo, teléfono, SMS, WhatsApp) con indicadores de canal principal y verificación.

## APIs del modelo de partes

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/parties` | Buscar partes en tipos Persona y Organización | Bearer JWT | `parties.view` |
| `POST` | `/api/v1/party-kernel/parties/person` | Registrar perfil individual de persona | Bearer JWT | `parties.create` |

---

## See Also

- [Módulo Party Kernel](../../technical-docs/10-module-party-kernel)
- [Grafo de relaciones y cuentas corporativas B2B](../../technical-docs/10-module-party-kernel)
- [Motor de deduplicación y fusión de registros](../../technical-docs/10-module-party-kernel)

