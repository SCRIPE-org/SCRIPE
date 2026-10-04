# Planification des vacations & matrices de disponibilité

Grilles de roulement, prévention des heures supplémentaires, permutations et conformité légale.

La planification coordonne la mobilisation des équipes entre sites, alignant diplômes requis et séances programmées.

> [!NOTE]
> **Droit du travail & conformité réglementaire**
> 
> Des règles automatisées évitent les conflits horaires, dépassements d amplitude et repos obligatoires.

## Génération du planning hebdomadaire

Grille visuelle croisant disponibilités des intervenants, plages d ouverture et réservations confirmées.

## Permutations de vacations & gestion des congés

Espace libre-service pour la pose de congés, la déclaration de disponibilités et l échange de créneaux.

## APIs de planification des vacations

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/staff-availabilities` | Consulter les disponibilités du personnel sur la plage requise | Bearer JWT | `hrms.shifts.view` |
| `POST` | `/api/v1/hrms/staff-assignments` | Affecter un collaborateur à un créneau ou une séance | Bearer JWT | `hrms.shifts.manage` |

---

## See Also

- [Module HRMS](../../technical-docs/09-module-hrms)
- [Répertoire du personnel & cadres de compétences](../../technical-docs/09-module-hrms)

