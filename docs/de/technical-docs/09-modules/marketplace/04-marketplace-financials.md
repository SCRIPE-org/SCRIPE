# Marktplatz-Finanzen

Marktplatzkaufabwicklung, Guthabenberechnung und Entwicklerauszahlungen.

Das Finanzteilsystem verfolgt App-Käufe, verwaltet Entwicklerguthaben, zieht Plattformprovisionen ein und plant Auszahlungen.

## Finanz-Endpunkte

Marktplatzfinanzen werden von AppFinancialsController und automatisierten Hintergrundaufgaben abgewickelt.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/financials/earnings` | Entwicklerguthaben, Gesamteinnahmen und unbezahltes Guthaben abrufen | AdminOnly | `marketplace.financials.view` |
| `GET` | `/api/v1/marketplace/financials/payouts` | Auszahlungsverlauf für den angemeldeten Entwickler auflisten | AdminOnly | `marketplace.financials.view` |
| `POST` | `/api/v1/marketplace/financials/payouts/request` | Eine manuelle Auszahlungsanforderung für unbezahlte Einnahmen auslösen | AdminOnly | `marketplace.financials.request_payout` |
| `POST` | `/api/v1/marketplace/financials/payouts/process` | Admin-Endpunkt zum Ausführen der Batch-Auszahlungsverarbeitung | AdminOnly | `marketplace.financials.process_payouts` |

## Auszahlungsverarbeitungs-Workflow

Die Auszahlungsabwicklung rechnet Einnahmen und Auszahlungen sicher ab.

### Step 1: Transaktionsaufzeichnung

Wenn ein Mandant eine App kauft, wird ein Kaufbuchdatensatz erstellt. Die Plattformprovision wird aufgeteilt und der Rest dem Entwicklerguthaben gutgeschrieben.

### Step 2: Auszahlungs-Batching

Der PayoutBatchJob wird planmäßig ausgeführt, um alle genehmigten Auszahlungsanforderungen zu sammeln und in einem Abrechnungslauf zusammenzufassen.

### Step 3: Abrechnungsfreigabe

Zahlungen werden über Stripe Connect abgewickelt, wobei abgerechnete Guthaben auf das Bankkonto des Entwicklers überwiesen werden und das unbezahlte Guthaben zurückgesetzt wird.

---

## See Also

- [Marktplatz-Übersicht](../../technical-docs/09-modules/marketplace)
- [App-Katalog](../../technical-docs/09-modules/marketplace)
- [App-Einreichungen](../../technical-docs/09-modules/marketplace)

