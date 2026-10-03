# Suivi des certifications & conformité légale

Cartes professionnelles, habilitations PSC1, validité du casier judiciaire et rappels d échéance.

Le suivi des certifications garantit que tous les encadrants en activité disposent d agréments en cours de validité.

> [!WARNING]
> **Conformité sécuritaire continue**
> 
> Des alertes automatisées informent les gestionnaires à 60, 30 et 7 jours de l expiration d un titre.

## Chaîne de vérification des justificatifs

Dépôt des pièces, contrôle administratif et validation auprès des répertoires officiels.

## Avertissements automatisés d expiration

Notifications cadencées et blocages automatiques écartant les encadrants non certifiés des plannings.

## APIs de gestion des certifications

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/certifications` | Lister les certifications du personnel avec statut de validité | Bearer JWT | `hrms.certifications.view` |
| `POST` | `/api/v1/hrms/certifications` | Enregistrer un nouveau titre avec document justificatif | Bearer JWT | `hrms.certifications.manage` |

---

## See Also

- [Module HRMS](../../technical-docs/09-module-hrms)
- [Répertoire du personnel & cadres de compétences](../../technical-docs/09-module-hrms)

