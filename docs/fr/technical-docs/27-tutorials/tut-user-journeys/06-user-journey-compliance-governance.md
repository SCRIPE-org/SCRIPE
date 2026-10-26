# Parcours Conformité & Gouvernance

Masterclass opérationnelle pour délégués à la protection des données sur le droit à l'oubli RGPD, l'analyse légale et les audits SOC2.

Garantissez une conformité stricte aux exigences internationales de confidentialité, journalisation d'audit immuable et export légal.

> [!WARNING]
> **Registre d'audit immuable**
> 
> Les écritures d'audit sont cryptographiquement chaînées dans un stockage en ajout seul pour garantir la non-répudiation.

## Étape 1 : Surveillance en temps réel des incidents de sécurité

Surveillez échecs d'authentification, dépassements de quotas d'appels et tentatives d'élévation de privilèges en temps réel.

## Étape 2 : Analyse médico-légale des journaux d'audit

Interrogez les pistes d'audit structurées avec filtrage par locataire, attribution des auteurs et diffs avant/après.

## Étape 3 : Demande d'effacement des données RGPD (DSR)

Exécutez des demandes automatisées de droit à l'effacement avec anonymisation en cascade sur tous les schémas modulaires.

<!-- Submit DSR Erasure Request (POST /api/v1/compliance/dsr) -->
```bash
curl -X POST http://localhost:5000/api/v1/compliance/dsr \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "subjectEmail": "user@example.com",
    "requestType": "RightToErasure",
    "verificationMethod": "MagicLinkConfirmed",
    "cascadePurge": true
  }'
```

## Étape 4 : Tableaux de bord décisionnels BI et streaming d'événements

Diffusez la télémétrie de conformité et de performance vers ClickHouse et visualisez les KPI sur tableaux de bord exécutifs.

---

## See Also

- [Module de Conformité](../../modules/compliance/compliance-overview)
- [Analytique des Revenus et Décisionnel](../../modules/analytics/analytics-overview)
- [Vue d'ensemble de la Sécurité](../../technical-docs/22-security)

