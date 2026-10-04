# Répertoire du personnel & cadres de compétences

Profils d employés et d entraîneurs, matrices de compétences, vérifications d antécédents et affectations.

Le répertoire du personnel centralise les profils, qualifications et rattachements opérationnels aux sites.

> [!TIP]
> **Gestion des effectifs basée sur les rôles**
> 
> Des profils unifiés associent comptes d accès, contrats de travail et attributs d aptitude opérationnelle.

## Profil collaborateur & matrice de compétences

Suivi des diplômes fédéraux, brevets de secourisme, compétences linguistiques et disciplines encadrées.

## Affectations aux complexes et succursales

Affectation du personnel aux centres principaux et secondaires avec droits de planification localisés.

## APIs du répertoire du personnel

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/staff-members` | Lister le personnel avec filtres de compétences et de succursales | Bearer JWT | `hrms.staff.view` |
| `POST` | `/api/v1/hrms/staff-members` | Créer un nouveau profil de collaborateur avec paramètres contractuels | Bearer JWT | `hrms.staff.manage` |

---

## See Also

- [Module HRMS](../../technical-docs/09-module-hrms)
- [Planification des vacations & matrices de disponibilité](../../technical-docs/09-module-hrms)
- [Suivi des certifications & conformité légale](../../technical-docs/09-module-hrms)

