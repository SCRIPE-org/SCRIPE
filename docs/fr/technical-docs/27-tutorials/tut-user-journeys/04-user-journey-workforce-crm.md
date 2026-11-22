# Parcours Gestion du Personnel & CRM

Guide approfondi couvrant l'accueil des employés, plannings d'entraîneurs, calcul des salaires et dossiers clients CRM.

Simplifiez l'administration du personnel sportif, le suivi des certifications d'entraîneurs, les plannings d'équipes et le CRM.

> [!NOTE]
> **Contrôle d'accès basé sur les rôles**
> 
> Les profils du personnel et les données salariales sensibles sont strictement protégés par des permissions PBAC granulaires.

## Étape 1 : Accueil du personnel et création du profil

Créez les fiches du personnel, attribuez contrats de travail, pièces d'identité et configurez les groupes d'autorisations.

## Étape 2 : Matrice de compétences et certifications des entraîneurs

Suivez certifications de secourisme, diplômes d'entraîneur, dates d'expiration et rappels automatiques de renouvellement.

## Étape 3 : Gestion des plannings et calendriers de disponibilité

Établissez les plannings hebdomadaires, gérez les demandes d'échange et couvrez les besoins d'encadrement des installations.

## Étape 4 : Vue client 360 et profils de fidélité

Maintenez des dossiers clients unifiés avec historique des réservations, niveaux d'abonnement, préférences et tickets.

<!-- Party Creation (POST /api/v1/parties) -->
```json
{
  "type": "Person",
  "displayName": "Alexander Hamilton",
  "contactPoints": [
    { "type": "Email", "value": "alex@treasury.gov", "isPrimary": true },
    { "type": "Phone", "value": "+1-212-555-0199", "isPrimary": true }
  ],
  "roles": ["Customer", "Member"],
  "relationships": [
    {
      "relatedPartyId": "org_7721a",
      "type": "EmployeeOf",
      "validFrom": "2024-01-01"
    }
  ]
}
```

## Étape 5 : Paie et calcul des commissions horaires

Calculez les rémunérations mensuelles du personnel d'après les heures de terrain consignées, cours particuliers et commissions.

---

## See Also

- [Module HRMS](../../technical-docs/09-module-hrms)
- [Module Party Kernel](../../technical-docs/10-module-party-kernel)
- [Module Organization Core](../../technical-docs/11-module-organization-core)

