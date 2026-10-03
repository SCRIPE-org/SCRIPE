# Kundenrechnungen & Zahlungsabgleich

Automatische MwSt-Berechnung, PDF-Erzeugung, Zahlungsausgleich und Gutschriften.

Das Fakturierungsmodul steuert den Rechnungslebenszyklus und gleicht Zahlungseingänge ab.

> [!TIP]
> **Steuer- & MwSt-Konformität**
> 
> Konfigurierbare Steuerberechnungs-Engines unterstützen länderspezifische USt- und MwSt-Vorschriften.

## Statusübergänge & Mahnwesen

Automatisierte Überwachung von Fälligkeiten und Mahnstufen.

## Zahlungszuordnungs-Engine

Präzise Verrechnung von Einzahlungen mit einzelnen Rechnungspositionen.

## Rechnungs- und Zahlungs-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/finance/customer-invoices` | Kundenrechnungen mit Statusfiltern durchsuchen | Bearer JWT | `finance.invoices.view` |
| `POST` | `/api/v1/finance/recorded-payments` | Eingegangene Zahlung auf offene Rechnung anrechnen | Bearer JWT | `finance.payments.create` |

---

## See Also

- [Finanzen & Multi-Channel-Abrechnung](../../technical-docs/07-module-finance)
- [Doppelte Buchführung & Kontenrahmen](../../technical-docs/07-module-finance)

