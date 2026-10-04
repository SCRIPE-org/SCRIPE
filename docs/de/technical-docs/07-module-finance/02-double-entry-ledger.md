# Doppelte Buchführung & Kontenrahmen

Unveränderliches Buchungsjournal, ausgeglichene Soll/Haben-Invarianz und Mandantenkonten.

Das Hauptbuch zeichnet alle Finanztransaktionen mit mathematischer Soll-Haben-Gleichheit auf.

> [!NOTE]
> **Nullsummen-Invarianz**
> 
> Jede Buchung erzwingt die Bilanzgleichung: Summe aller Soll-Beträge entspricht exakt der Haben-Summe.

## Kontenrahmen-Struktur

Standardgliederung: Aktiva (1000), Passiva (2000), Eigenkapital (3000), Erlöse (4000) und Aufwendungen (5000).

## Mathematische Soll/Haben-Gleichheit

Strikte Regel: Summe der Sollbuchungen minus Habenbuchungen ergibt exakt null.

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

## Revisionssichere Journalhistorie

Buchungssätze können weder gelöscht noch überschrieben werden.

---

## See Also

- [Finanzen & Multi-Channel-Abrechnung](../../technical-docs/07-module-finance)
- [Kundenrechnungen & Zahlungsabgleich](../../technical-docs/07-module-finance)
- [Partner-Abrechnungen & Split-Auszahlungen](../../technical-docs/07-module-finance)

