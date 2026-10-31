# Preisgestaltung & Finanzen Reise

Masterclass zur Konfiguration dynamischer Preismatrizen, Zahlungsgateway-Verarbeitung und doppelter Buchführung.

Verfolgen Sie Finanzoperationen von nachfragebasierten Tarifberechnungen bis zum Abgleich über Mehrwährungs-Kontenrahmen.

> [!TIP]
> **Garantie der doppelten Buchführung**
> 
> Jede Hauptbuchtransaktion erzwingt strikt den Ausgleich von Soll und Haben ohne Rundungsfehler.

## Schritt 1: Dynamische Tarifregeln & Spitzenzeiten-Konfiguration

Legen Sie Spitzenzeiten-Multiplikatoren, Wochenendzuschlagstabellen und Mitgliederrabattstufen fest.

## Schritt 2: Checkout & Erstellung von Zahlungsabsichten

Initiieren Sie sichere Zahlungssitzungen über Stripe, Fawry oder HyperPay mit kryptografischer Signaturprüfung.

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

## Schritt 3: Webhook-Erfassung & Transaktionsbestätigung

Verarbeiten Sie asynchrone Zahlungsanbieter-Webhooks idempotent unter Verwendung des transaktionalen Outbox-Musters.

## Schritt 4: Hauptbuchung im Doppelten Buchungssystem

Buchen Sie ausgeglichene Soll- und Haben-Journaleinträge automatisch auf Erlös-, Steuer- und Forderungskonten.

## Schritt 5: Automatisierte Rechnungsstellung & MwSt-Compliance

Stellen Sie ZATCA-konforme elektronische Steuerrechnungen mit eingebetteten kryptografischen QR-Digests und Audit-Tracking aus.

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
- [Veranstaltungsort-Buchungsreise](../../technical-docs/27-tutorials/tut-user-journeys)

