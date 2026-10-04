# Gestion du Personnel & Fiche Client 360

Guide pour administrer compétences du personnel, plannings de vacations, graphes relationnels et déduplication.

Optimisez l'allocation de vos ressources humaines et la relation client à travers toutes les filiales de votre réseau.

> [!NOTE]
> **Identité Polymorphe**
> 
> L'architecture polymorphe permet à une entité d'agir simultanément comme client, coach sportif ou contact d'entreprise.

## Étape 1 : Répertoire du Personnel & Compétences

Intégrez vos collaborateurs, suivez leurs certifications, rôles et diplômes d'encadrement.

## Étape 2 : Plannings de Vacations & Disponibilités

Créez des modèles de rotation, gérez les absences et évitez les dépassements de temps de travail.

## Étape 3 : Fiche Client 360 & Tiers Polymorphes

Rassemblez fiches personnelles, comptes d'entreprises, échanges et historiques de réservations dans une vue unifiée.

## Étape 4 : Graphe Relationnel & Comptes B2B

Modélisez les liens familiaux, tuteurs légaux et rattachements d'entreprises partenaires.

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

## Étape 5 : Déduplication Automatisée & Fusion

Identifiez les doublons par correspondance phonétique et fusionnez les dossiers en toute sécurité sans perte de données.

---

## See Also

- [Module HRMS](../../technical-docs/09-module-hrms)
- [Module Party Kernel](../../technical-docs/10-module-party-kernel)
- [Module Organization Core](../../technical-docs/11-module-organization-core)

