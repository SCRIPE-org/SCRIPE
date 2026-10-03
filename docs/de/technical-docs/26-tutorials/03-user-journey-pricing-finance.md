# Dynamische Preisgestaltung & Doppelte Buchführung

Praxisleitfaden zur Einrichtung von Preistabellen, Spitzenzeitzuschlägen, signierten Angeboten und Hauptbuch-Abrechnungen.

Verbinden Sie Katalogartikel mit Preisalgorithmen, generieren Sie manipulationssichere Angebote und führen Sie ein ausgeglichenes Hauptbuch.

> [!TIP]
> **Finanzielle Integrität**
> 
> Die strikte Soll-Haben-Gleichheit gewährleistet vollständige Revisionssicherheit bei allen Finanztransaktionen.

## Schritt 1: Preistabellen & Währungsbücher

Legen Sie Stundensätze, Währungsbücher und Staffelungen für alle buchbaren Ressourcen fest.

## Schritt 2: Dynamische Regeln & Stoßzeitzuschläge

Wenden Sie bedingte Regeln basierend auf Tageszeit, Kundengruppe und Auslastung an.

<!-- Rate Card Definition (POST /api/v1/pricing/rate-cards) -->
```json
{
  "name": "Standard Prime-Time Rate Card",
  "resourceKind": "Court.Tennis",
  "baseHourlyRate": 75.00,
  "currency": "USD",
  "modifiers": [
    {
      "name": "Peak Evening Surcharge",
      "type": "Percentage",
      "value": 25.0,
      "conditions": {
        "daysOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday"],
        "startTime": "18:00",
        "endTime": "22:00"
      }
    },
    {
      "name": "Member Tier Discount",
      "type": "Percentage",
      "value": -15.0,
      "conditions": {
        "customerTier": "GoldMember"
      }
    }
  ]
}
```

## Schritt 3: Kryptografische Preisangebote

Erzeugen Sie HMAC-SHA256-signierte Angebote, die Preise während des Bezahlvorgangs vor Manipulation schützen.

## Schritt 4: Doppelte Buchführung & Kontenrahmen

Buchen Sie Soll und Haben in getrennte Hauptbuchkonten mit automatischer Saldenprüfung.

## Schritt 5: Rechnungen, Zahlungen & Partner-Splits

Erstellen Sie Steuerrechnungen, verbuchen Sie Zahlungen und führen Sie automatisierte Partnerauszahlungen durch.

<!-- Double-Entry Transaction Balance Sheet -->
```text
Transaction: TX-2026-8812 (Reservation Confirmation)
├── Debit:  Accounts Receivable (Asset 1100)        $93.75
└── Credit: Venue Booking Revenue (Revenue 4100)    $85.23
└── Credit: Sales Tax Payable (Liability 2200)       $8.52
─────────────────────────────────────────────────────────────
SUM DEBITS = $93.75 | SUM CREDITS = $93.75 (BALANCED: OK)
```

---

## See Also

- [Katalog & Dynamische Preisfindung](../../technical-docs/06-module-catalog-pricing)
- [Finanzen & Multi-Channel-Abrechnung](../../technical-docs/07-module-finance)
- [Sportstätten-Hierarchie & Buchungssperren](../../technical-docs/26-tutorials)

