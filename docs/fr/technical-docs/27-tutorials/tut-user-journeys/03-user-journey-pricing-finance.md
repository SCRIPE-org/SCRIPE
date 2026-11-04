# Parcours Tarification & Finances

Masterclass sur la configuration de matrices de prix dynamiques, traitement des passerelles de paiement et comptabilité en partie double.

Suivez les opérations financières du calcul des tarifs selon la demande jusqu'au rapprochement dans le plan comptable multidevise.

> [!TIP]
> **Garantie de partie double**
> 
> Chaque transaction du grand livre impose rigoureusement l'égalité débits/crédits sans aucune erreur d'arrondi.

## Étape 1 : Règles tarifaires dynamiques et heures de pointe

Définissez coefficients d'heures de pointe, majorations de week-end et remises pour abonnés.

## Étape 2 : Paiement et création de l'intention de paiement

Initiez des sessions de paiement sécurisées via Stripe, Fawry ou HyperPay avec vérification de signature cryptographique.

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

## Étape 3 : Ingestion des webhooks et confirmation

Traitez les webhooks asynchrones de prestataires de paiement de manière idempotente avec le pattern outbox transactionnel.

## Étape 4 : Écriture au grand livre en partie double

Comptabilisez automatiquement les écritures équilibrées de débit et crédit dans les comptes de produits, taxes et créances.

## Étape 5 : Facturation automatisée et conformité TVA

Émettez des factures fiscales électroniques conformes avec empreinte cryptographique QR intégrée et suivi d'audit.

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

- [Catalogue et Moteur de Tarification Dynamique](../../technical-docs/06-module-catalog-pricing)
- [Finances et Rapprochement Multi-Canaux](../../technical-docs/07-module-finance)
- [Parcours Réservation de Terrains](../../technical-docs/27-tutorials/tut-user-journeys)

