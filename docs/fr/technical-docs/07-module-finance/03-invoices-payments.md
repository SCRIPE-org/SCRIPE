# Facturation Clients & Suivi des Règlements

Calcul automatique de la TVA, édition de PDF certifiés, lettrage des paiements et avoirs.

Pilote le cycle de facturation, encaisse les règlements et effectue le lettrage avec les comptes clients.

> [!TIP]
> **Conformité Fiscale & TVA**
> 
> Moteurs fiscaux paramétrables respectant les taux de TVA et régimes de taxes territoriaux.

## Gestion des Statuts & Relance

Suivi des échéances et automatisation des relances d'impayés.

## Moteur d'Affectation des Encaissements

Rapprochement précis des règlements partiels avec les lignes d'articles.

## APIs de Facturation & Règlements

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/finance/customer-invoices` | Lister les factures clients avec filtres de statut | Bearer JWT | `finance.invoices.view` |
| `POST` | `/api/v1/finance/recorded-payments` | Affecter un règlement reçu à une facture impayée | Bearer JWT | `finance.payments.create` |

---

## See Also

- [Finances et Rapprochement Multi-Canaux](../../technical-docs/07-module-finance)
- [Grand Livre en Partie Double & Plan Comptable](../../technical-docs/07-module-finance)

