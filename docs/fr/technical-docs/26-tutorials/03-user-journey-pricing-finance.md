# Tarification Dynamique & Comptabilité en Partie Double

Guide pour configurer grilles tarifaires, suppléments d'heures de pointe, devis cryptographiques et règlements du grand livre.

Reliez votre catalogue aux algorithmes de tarification dynamique, générez des devis infalsifiables et équilibrez vos comptes.

> [!TIP]
> **Intégrité Financière**
> 
> L'équilibre invariable débit-crédit garantit une conformité d'audit totale sur toutes les écritures comptables.

## Étape 1 : Grilles Tarifaires & Livres Multi-Devises

Définissez les tarifs horaires de base, devises régionales et paliers pour vos espaces et prestations.

## Étape 2 : Règles Dynamiques & Heures Pleines

Appliquez des majorations ou remises conditionnelles selon l'heure, le statut client et l'anticipation.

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

## Étape 3 : Devis Cryptographiques & Paiement

Générez des devis scellés par signature HMAC-SHA256 protégeant les tarifs contre toute falsification pendant l'achat.

## Étape 4 : Grand Livre & Plan Comptable

Enregistrez les débits et crédits dans des comptes généraux ségrégués avec contrôle d'équilibre automatique.

## Étape 5 : Facturation, Encaissements & Reversements

Émettez des factures fiscales certifiées, encaissez les paiements et procédez au partage de revenus automatisé.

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
- [Hiérarchie des Complexes & Réservations Parallèles](../../technical-docs/26-tutorials)

