# Finances de la Place de Marché

Traitement des achats, calcul des soldes et transferts aux développeurs.

Le sous-système financier enregistre les achats, gère les soldes des développeurs et traite les paiements.

## Endpoints Financiers

Les finances de la place de marché sont contrôlées par AppFinancialsController et des tâches en arrière-plan.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/financials/earnings` | Obtient le solde du développeur et l'historique des revenus | AdminOnly | `marketplace.financials.view` |
| `GET` | `/api/v1/marketplace/financials/payouts` | Liste l'historique des transferts effectués | AdminOnly | `marketplace.financials.view` |
| `POST` | `/api/v1/marketplace/financials/payouts/request` | Demande un paiement manuel pour les revenus accumulés | AdminOnly | `marketplace.financials.request_payout` |
| `POST` | `/api/v1/marketplace/financials/payouts/process` | Endpoint d'administration pour traiter les paiements par lots | AdminOnly | `marketplace.financials.process_payouts` |

## Flux de Traitement des Paiements

Le traitement des transferts liquide les soldes de manière sécurisée.

### Step 1: Enregistrement de Transaction

Lorsqu'un locataire achète une application, la transaction est enregistrée, la commission est séparée et le solde restant est crédité au développeur.

### Step 2: Traitement par Lots

La tâche PayoutBatchJob rassemble les demandes de paiement approuvées et les regroupe pour liquidation.

### Step 3: Transfert de Fonds

Les paiements sont traités via Stripe Connect, transférant les soldes sur le compte du développeur.

---

## See Also

- [Présentation de la Place de Marché](../../technical-docs/09-modules/marketplace)
- [Catalogue d'Apps](../../technical-docs/09-modules/marketplace)
- [Soumissions d'Apps](../../technical-docs/09-modules/marketplace)

