# Gestion du consentement

Description

La gestion du consentement fournit un enregistrement immuable des états de consentement. Pour prendre en charge des recherches ultra-performantes tout en conservant un journal d'audit légalement défendable, SCRIPE utilise une architecture à double table divisée entre un registre de transactions en ajout uniquement et une vue matérialisée mise en cache.

> [!NOTE]
> **Gouvernance des Consentements**
> 
> Les approbations et retraits de consentement sont consignés sous forme de clichés immuables avec empreinte machine et version de politique.

## Flux d'enregistrement et de vérification du consentement

Supervise le consentement préalable, l'impact des révisions de chartes et la répercussion des retraits en cascade.

```mermaid
graph TD
    submit(["Soumission du consentement"])
    %% submit: L'utilisateur met à jour ses préférences ou soumet un formulaire de consentement.
    validate{{"Contrôle FluentValidation"}}
    %% validate: Valide les contraintes réglementaires et la syntaxe de la clé de finalité.
    ledger(["Ajouter au registre"])
    %% ledger: Écrit une transaction ConsentRecord immuable contenant l'adresse IP, le client utilisateur, la version et l'action.
    upsert(["Mettre à jour l'instantané"])
    %% upsert: Matérialise l'état actuel dans le cache ConsentSnapshot pour des contrôles d'autorisation ultra-rapides.
    events["Événements de domaine"]
    %% events: Publie ConsentGrantedEvent ou ConsentWithdrawnEvent via MediatR.
    expiry["Tâche d'expiration du consentement"]
    %% expiry: La tâche hebdomadaire en arrière-plan analyse les écarts de version et marque les enregistrements obsolètes pour ré-consentement.
    submit -->|"soumet les détails à"| validate
    validate -->|"ajoute la transaction si elle est valide"| ledger
    ledger -->|"met à jour l'état du cache depuis"| upsert
    upsert -->|"distribue les événements en cas de succès"| events
    expiry -->|"marque RequiresReConsent = true dans"| upsert
```

## Finalités du consentement et paramètres

Le suivi du consentement est régi par des profils globaux et des finalités de consentement structurelles alimentées au démarrage de l'application :

| Clé de finalité | Base juridique | Obligatoire | Ordre de tri | Actif |
| --- | --- | --- | --- | --- |
| essential | Contrat | True | 1 | True |
| marketing | Consentement | False | 2 | True |
| analytics | Consentement | False | 3 | True |

<!-- AddConsentPurposeCommandValidator.cs -->
```csharp
RuleFor(x => x.RegulationProfileId).NotEmpty().WithMessage("Regulation profile ID is required.");
RuleFor(x => x.Key)
    .NotEmpty().WithMessage("Purpose key is required.")
    .MaximumLength(100).WithMessage("Purpose key must not exceed 100 characters.")
    .Matches(@"^[a-z0-9_\.\-]+$").WithMessage("Purpose key must use lowercase letters, digits, underscores, dots or hyphens.");
RuleFor(x => x.Name)
    .NotEmpty().WithMessage("Purpose name is required.")
    .MaximumLength(200).WithMessage("Purpose name must not exceed 200 characters.");
RuleFor(x => x.LegalBasis)
    .NotEmpty().WithMessage("Legal basis is required.")
    .MaximumLength(100).WithMessage("Legal basis must not exceed 100 characters.");
RuleFor(x => x.SortOrder)
    .GreaterThanOrEqualTo(0).WithMessage("Sort order cannot be negative.");
```

## Architecture de base de données à double table

Pour garantir à la fois les performances de la base de données et l'intégrité de l'audit de conformité, le suivi du consentement sépare les transactions à écriture intensive des contrôles d'autorisation à lecture intensive :

<!-- ConsentSnapshotRepository.cs -->
```csharp
public async Task UpsertAsync(ConsentSnapshot snapshot, CancellationToken ct = default)
{
    var existing = await context.Set<ConsentSnapshot>()
        .FirstOrDefaultAsync(s => s.SubjectId == snapshot.SubjectId
                               && s.PurposeId == snapshot.PurposeId
                               && s.TenantId == snapshot.TenantId, ct);
    if (existing is null)
        await context.Set<ConsentSnapshot>().AddAsync(snapshot, ct);
    else
    {
        existing.CurrentAction = snapshot.CurrentAction;
        existing.ConsentVersion = snapshot.ConsentVersion;
        existing.RequiresReConsent = snapshot.RequiresReConsent;
        existing.LastUpdatedAt = snapshot.LastUpdatedAt;
    }
}
```

## Référence des entités

Les tableaux suivants définissent les propriétés du schéma pour le registre en ajout uniquement et pour les instantanés d'état actuels mis en cache :

### ConsentRecord (Registre en ajout uniquement)

| Champ | Type | Description |
| --- | --- | --- |
| Id | Guid | Identifiant unique de l'enregistrement. |
| TenantId | Guid | Clé étrangère référençant le contexte du locataire. |
| SubjectId | Guid | Clé étrangère référençant la personne concernée (utilisateur). |
| PurposeId | Guid | Clé étrangère référençant la configuration ConsentPurpose. |
| Action | Enum (Granted/Withdrawn) | Action de consentement enregistrée (Accordé ou Retiré). |
| RecordedAt | DateTime | Horodatage représentant le moment de la transaction du registre. |
| ConsentVersion | String | Version du document de politique de consentement active lors de la soumission. |
| IpAddress | String | Adresse IP du client capturée au moment de l'enregistrement. |
| UserAgent | String | Client utilisateur du navigateur capturé au moment de l'enregistrement. |
| RegulationBasis | String | Contexte réglementaire (GDPR, CCPA) actif lors de la soumission. |
| CollectionMethod | String | Méthode de collecte du consentement (Formulaire Web, App Mobile, API). |

### ConsentSnapshot (Instant matérialisé mis en cache)

| Champ | Type | Description |
| --- | --- | --- |
| Id | Guid | Identifiant unique de l'enregistrement. |
| TenantId | Guid | Clé étrangère référençant le contexte du locataire. |
| SubjectId | Guid | Clé étrangère référençant la personne concernée (utilisateur). |
| PurposeId | Guid | Clé étrangère référençant la configuration ConsentPurpose. |
| CurrentAction | Enum (Granted/Withdrawn) | Dernier statut de consentement mis en cache pour le sujet et la finalité. |
| LastUpdatedAt | DateTime | Horodatage représentant la dernière modification de l'instantané. |
| RequiresReConsent | Boolean | Drapeau indiquant que l'utilisateur doit renouveler son consentement suite à une mise à jour de version. |
| ConsentVersion | String | Version du document de politique de consentement active lors de la soumission. |

## Bonnes pratiques

| Pratiques recommandées | Pratiques à éviter |
| --- | --- |
| ✅ Vérifier que la clé de finalité respecte la contrainte regex alphanumérique en minuscules. | ❌ Ne jamais modifier directement les lignes de ConsentRecord pour éviter de rompre l'historique immuable. |
| ✅ Exécuter systématiquement la tâche ConsentExpiryJob hebdomadaire pour imposer le ré-consentement lors des mises à jour de version. | ❌ Ne jamais exécuter de requêtes SQL directes sur ConsentRecord pour les vérifications d'autorisations du frontend ; lire toujours ConsentSnapshot. |
| ✅ Consommer les événements MediatR ConsentWithdrawnEvents pour limiter les traitements de données en aval. | ❌ Ne jamais exposer de points d'accès bruts non authentifiés pour l'enregistrement du consentement. |

## Points d'accès API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/consent` | Enregistrer un événement de consentement ou de refus avec horodatage et preuve IP. | AdminOrUser | `compliance_consent.manage` |
| `POST` | `/api/v1/compliance/consent/withdraw` | Retirer un consentement précédemment accordé | AdminOrUser | `compliance_consent.manage` |
| `GET` | `/api/v1/compliance/consent/me` | Récupérer les choix de consentement actifs de l'utilisateur authentifié. | UserOnly | `compliance_consent.view_self` |
| `GET` | `/api/v1/compliance/consent` | Lister les transactions de consentement du locataire avec filtres de finalité. | AdminOnly | `compliance_consent.view` |
| `GET` | `/api/v1/compliance/consent/analytics` | Consulter les statistiques d'adhésion, taux d'opt-in et répartition par finalité. | AdminOnly | `compliance_consent.view_analytics` |

---

## See Also

- [Module de Conformité](../../technical-docs/18-module-compliance)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/23-infrastructure)

