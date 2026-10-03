# Profils Réglementaires

Configurez les lois de protection des données (RGPD, CCPA, LGPD, PDPA) de votre plateforme : délais DSR, périodes de rétention et versions des consentements.

Les profils réglementaires forment le socle du module de conformité de SCRIPE, automatisant les échéances légales DSR et l'archivage.

## Qu'est-ce qu'un Profil Réglementaire ?

Chaque profil formalise les obligations légales en matière de délais de traitement des demandes et d'archivage des données.

## Entité RegulationProfile

Chaque entrée consigne l'ensemble des règles requises pour faire appliquer une législation donnée.

| Field | Type | Description |
| --- | --- | --- |
| Code | string (max 20) | Short code identifier, e.g. "GDPR", "CCPA", "LGPD", "PDPA". |
| Name | string (max 200) | Full regulation name, e.g. "General Data Protection Regulation". |
| Jurisdiction | string? (max 50) | Region/country code, e.g. "EU", "US-CA", "BR", "TH". Null if global. |
| DsrDeadlineDays | int | Legal deadline for DSR response in days. Default 30 (GDPR). CCPA = 45. |
| DefaultRetentionJson | string? | JSON map of default retention periods per category (days). -1 = indefinite. e.g. {"UserProfile": 1095}. |
| ReferenceUrl | string? (max 500) | URL to the official regulation text or summary page shown in the compliance dashboard. |
| CurrentConsentVersion | string? (max 50) | Semantic version of the active consent text (e.g. "1.0", "2.1"). Changing this triggers re-consent for all active consents (GDPR Art. 7). |
| IsActive | bool | Whether this profile is available for tenants to select. Inactive profiles are hidden from the compliance UI. |

## Profils Préinstallés

SCRIPE injecte les principales réglementations mondiales dès l'installation, modifiables via la console dédiée.

| Code | Name | Jurisdiction | DSR SLA |
| --- | --- | --- | --- |
| GDPR | General Data Protection Regulation | EU/EEA | 30 days |
| CCPA | California Consumer Privacy Act | US-CA | 45 days |
| LGPD | Lei Geral de Proteção de Dados | BR | 15 days |
| POPIA | Protection of Personal Information Act | ZA | 30 days |
| PDPA | Personal Data Protection Act | SG/TH | 30 days |

## Gestion des Versions de Consentement

CurrentConsentVersion porte la version de la charte de confidentialité ; toute mise à jour oblige les usagers à reconfirmer leur accord.

> [!WARNING]
> Modifier CurrentConsentVersion annule tous les consentements enregistrés ; à coordonner impérativement avec votre service juridique.

## Politiques de Rétention en JSON

DefaultRetentionJson définit les durées de conservation par défaut en jours ; -1 correspond à une conservation illimitée.

<!-- DefaultRetentionJson example -->
```json
{
  "UserProfile": 1095,
  "AuditLogs": 1825,
  "LoginHistory": 365,
  "ConsentRecords": 2190,
  "DsrRequests": 2190,
  "TransactionLogs": 2555
}
```

Ce champ sert de modèle initial ; la valeur opposable découle des règles RetentionPolicy personnalisées par locataire.

## Points de Terminaison de Conformité

Points d'accès d'API pour consulter et configurer les profils réglementaires actifs.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliances/regulations` | Lister tous les profils réglementaires applicables au locataire. | JWT | `compliance.view` |
| `GET` | `/api/v1/compliances/regulations/{id}` | Consulter les détails et exigences légales d'un profil réglementaire. | JWT | `compliance.view` |
| `POST` | `/api/v1/compliances/regulations` | Créer un profil réglementaire personnalisé pour une juridiction. | JWT | `compliance.manage` |
| `PUT` | `/api/v1/compliances/regulations/{id}` | Mettre à jour les seuils de délai et les alertes d'un profil existant. | JWT | `compliance.manage` |
| `DELETE` | `/api/v1/compliances/regulations/{id}` | Supprimer ou archiver un profil réglementaire personnalisé. | JWT | `compliance.manage` |

## Bonnes Pratiques Réglementaires

> [!TIP]
> Incrémentez la version de consentement lors de modifications majeures pour maintenir une conformité juridique irréprochable.

---

## See Also

- [Module de Conformité](../../technical-docs/18-module-compliance)
- [Droits des personnes concernées (DSR)](../../technical-docs/18-module-compliance)
- [Gestion du consentement](../../technical-docs/18-module-compliance)
- [Politiques de conservation des données](../../technical-docs/18-module-compliance)

