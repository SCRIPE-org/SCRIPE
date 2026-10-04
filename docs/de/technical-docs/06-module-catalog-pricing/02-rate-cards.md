# Preistabellen & Währungsmatrizen

Basisstundensätze, Währungsbücher, saisonale Faktoren und Mengenstaffeln.

Preistabellen definieren einheitliche Standardpreise für Plätze, Trainerstunden und Leihgeräte.

> [!TIP]
> **Multi-Währungs-Preisbücher**
> 
> Preistabellen unterstützen Landeswährungen mit automatischer Umrechnung oder Festpreisen je Region.

## Preistabellen-Matrixarchitektur

Matrixkonfiguration für Basistarife, Wochenendzuschläge und Feiertagsanpassungen.

## Einheitssätze & Taktung

Stunden-, Halbstunden- und Tagessätze für Ressourcen präzise konfigurieren.

## Preistabellen-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/pricing/rate-cards` | Aktive Preistabellen nach Sportanlage und Ressourcentyp auflisten | Bearer JWT | `pricing.ratecards.view` |
| `POST` | `/api/v1/pricing/rate-cards` | Neue Preistabelle mit Tarifplan erstellen | Bearer JWT | `pricing.ratecards.create` |

---

## See Also

- [Katalog & Dynamische Preisfindung](../../technical-docs/06-module-catalog-pricing)
- [Dynamische Preisregeln & Zuschläge](../../technical-docs/06-module-catalog-pricing)
- [Kryptografische Preisangebote & Checkout](../../technical-docs/06-module-catalog-pricing)

