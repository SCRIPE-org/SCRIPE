# Libro Mayor por Partida Doble y Plan Contable

Diario contable inmutable, invariante débito/crédito equilibrada y asientos contables aislados.

El libro mayor registra todas las operaciones económicas con estricto balance matemático entre debe y haber.

> [!NOTE]
> **Invarianza de Suma Cero**
> 
> Cada asiento contable cumple la ecuación fundamental: Total Debe debe ser exactamente igual a Total Haber.

## Estructura del Plan General Contable

Jerarquía reglamentaria: Activo (1000), Pasivo (2000), Patrimonio Neto (3000), Ingresos (4000) y Gastos (5000).

## Matemática de Partida Doble

Regla inquebrantable: La resta entre cargos y abonos debe ser exactamente cero.

<!-- src/Modules/Finance/Finance.Domain/Entities/JournalEntry.cs -->
```csharp
public sealed class JournalEntry : TenantAggregateRoot
{
    private readonly List<JournalLine> _lines = new();
    public IReadOnlyCollection<JournalLine> Lines => _lines.AsReadOnly();
    public DateTimeOffset PostedAtUtc { get; private set; }
    public string TransactionReference { get; private set; } = string.Empty;

    public Result ValidateBalancing()
    {
        var sumDebits = _lines.Where(l => l.EntryType == EntryType.Debit).Sum(l => l.Amount);
        var sumCredits = _lines.Where(l => l.EntryType == EntryType.Credit).Sum(l => l.Amount);

        if (sumDebits != sumCredits)
            return Result.Failure($"Ledger out of balance: Debits={sumDebits}, Credits={sumCredits}");

        return Result.Success();
    }
}
```

## Historial de Asientos Inmutable

Los registros contables no pueden ser editados ni eliminados.

---

## See Also

- [Finanzas y Conciliación Multicanal](../../technical-docs/07-module-finance)
- [Facturación a Clientes y Cobros](../../technical-docs/07-module-finance)
- [Liquidaciones Multipartitas y Reparto de Ingresos](../../technical-docs/07-module-finance)

