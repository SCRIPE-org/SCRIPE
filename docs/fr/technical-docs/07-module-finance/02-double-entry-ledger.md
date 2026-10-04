# Grand Livre en Partie Double & Plan Comptable

Journal d'écritures immuable, équilibre débit/crédit et comptabilité étanche par tenant.

Le grand livre consigne l'ensemble des opérations financières dans le respect strict de l'équilibre comptable.

> [!NOTE]
> **Invariance à Somme Nulle**
> 
> Chaque écriture comptable vérifie l'équation fondamentale : Total Débit égal exactement Total Crédit.

## Structure du Plan Comptable Général

Plan standardisé : Actif (1000), Passif (2000), Capitaux propres (3000), Produits (4000) et Charges (5000).

## Règle de Partie Double

Règle absolue : Débits moins Crédits égale zéro sur toute écriture.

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

## Historique d'Écritures Inaltérable

Les enregistrements comptables ne peuvent être ni modifiés ni supprimés.

---

## See Also

- [Finances et Rapprochement Multi-Canaux](../../technical-docs/07-module-finance)
- [Facturation Clients & Suivi des Règlements](../../technical-docs/07-module-finance)
- [Règlements Multipartites & Reversements](../../technical-docs/07-module-finance)

