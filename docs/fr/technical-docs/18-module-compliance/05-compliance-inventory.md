# Inventaire des données

Un registre de toutes les catégories de données personnelles traitées — requis pour les Registres d'activités de traitement (RoPA) Article 30 du RGPD.

L'inventaire des données est un registre structuré de toutes les catégories de données personnelles que la plateforme traite.

> [!NOTE]
> **Registre des Traitements (RoPA)**
> 
> Répertoire exhaustif des catégories de données personnelles cartographiées conformément à l'article 30 du RGPD.

## Parcours de Cartographie des Données

Procédures de détection automatique des champs sensibles, typologies de données et destinations de transferts externes.

```mermaid
graph TD
    module_seed(["Initialisation Module"])
    %% module_seed: Schémas d'inventaire de référence préconfigurés chargés à l'installation.
    discover(["Découverte Automatique"])
    %% discover: Analyse les catalogues et métadonnées pour détecter les champs de données personnelles.
    matching{{"Correspondance de Motifs"}}
    %% matching: Applique des classificateurs heuristiques et regex aux motifs DCP connus.
    classify(["Classification"])
    %% classify: Assigne aux champs identifiés des niveaux de sensibilité et des catégories.
    legal_basis(["Base Légale"])
    %% legal_basis: Attribue les fondements juridiques du traitement (Art. 6 RGPD: Consentement, Contrat).
    policy_link{{"Liaison Politiques"}}
    %% policy_link: Associe les champs de l'inventaire aux calendriers de conservation et destruction applicables.
    ropa(["Génération Registre"])
    %% ropa: Compile la documentation du Registre des Activités de Traitement selon l'Article 30.
    export(["Export & Audit"])
    %% export: Génère des dossiers d'audit infalsifiables et des rapports de conformité.
    module_seed -->|"Initialisation vers Découverte"| discover
    discover -->|"Découverte vers Correspondance"| matching
    matching -->|"Correspondance vers Classification"| classify
    classify -->|"Classification vers Base Légale"| legal_basis
    legal_basis -->|"Base Légale vers Conservation"| policy_link
    policy_link -->|"Liaison vers Compilation Registre"| ropa
    ropa -->|"Registre vers Export Audit"| export
```

## Grille de Confidentialité

Segmentation en Public, Interne, Confidentiel et Secret pour appliquer les mécanismes de chiffrement requis.

| Niveau de Sensibilité | Description | Champs de Données Types |
| --- | --- | --- |
| Public | Informations professionnelles publiques ne présentant aucun risque pour la vie privée. | Raison sociale, email professionnel public, téléphone d'entreprise, adresse. |
| Internal | Données opérationnelles accessibles aux collaborateurs autorisés sans risque élevé. | ID utilisateur interne, badge employé, identifiant d'équipe, métadonnées système. |
| Confidential | Données à caractère personnel (DCP) nécessitant des contrôles d'accès stricts et une base légale. | Email personnel, numéro de mobile, adresse postale, identifiants d'appareils, adresses IP. |
| Restricted | Données hautement sensibles soumises à des obligations de protection renforcées. | Numéro de sécurité sociale / CNI, mots de passe, données bancaires, biométrie. |

## Schéma du Dictionnaire de Données

Description détaillée des champs, conteneurs de persistance, bases légales et calendriers de conservation.

<!-- DataInventoryItem.cs -->
```csharp
public class DataInventoryItem : AuditableEntity<Guid>
{
    public Guid? TenantId { get; set; }

    [Required, MaxLength(100)]
    public string ModuleName { get; set; } = null!;

    [Required, MaxLength(200)]
    public string EntityName { get; set; } = null!;

    [Required, MaxLength(200)]
    public string FieldName { get; set; } = null!;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [MaxLength(2000)]
    public string? Note { get; set; }

    [MaxLength(100)]
    public string DataCategory { get; set; } = "Identity";

    public bool IsAnonymizedOnErasure { get; set; } = true;

    public bool IsIncludedInExport { get; set; } = true;

    [MaxLength(100)]
    public string LegalBasis { get; set; } = "contract";

    public new bool IsActive { get; set; } = true;
}
```

## Entités du Répertoire

| Nom du Champ | Type de Données | Un registre de toutes les catégories de données personnelles traitées — requis pour les Registres d'activités de traitement (RoPA) Article 30 du RGPD. |
| --- | --- | --- |
| TenantId | Guid? | Identifiant unique du locataire propriétaire de l'enregistrement d'inventaire. |
| ModuleName | String | Module source ou contexte délimité où le champ est conservé. |
| EntityName | String | Entité de domaine ou table relationnelle contenant les données personnelles. |
| FieldName | String | Colonne de base de données ou propriété stockant la donnée. |
| Description | String? | Description fonctionnelle de la finalité et de la nécessité opérationnelle du champ. |
| Note | String? | Directives réglementaires, références légales ou notes de l'équipe de conformité. |
| DataCategory | String | Classification principale (ex. Identité, Données Financières, Contact, Télémétrie). |
| IsAnonymizedOnErasure | Boolean | Indique si la donnée est masquée ou écrasée lors de l'effacement DSR. |
| IsIncludedInExport | Boolean | Indique si la donnée est incluse dans l'archive de portabilité (Article 15). |
| LegalBasis | String | Base légale de traitement conformément à l'Article 6 du RGPD. |
| IsActive | Boolean | Indique si la définition d'inventaire est activement contrôlée lors des audits. |

## Endpoints API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/data-inventory` | Récupérer la liste paginée des champs d'inventaire avec options de filtrage. | AdminOnly | `compliance_data_inventory.view` |
| `POST` | `/api/v1/compliance/data-inventory` | Enregistrer une nouvelle définition de donnée personnelle dans l'inventaire. | AdminOnly | `compliance_data_inventory.manage` |
| `PUT` | `/api/v1/compliance/data-inventory/{id}` | Mettre à jour les métadonnées, la sensibilité ou la base légale d'un champ. | AdminOnly | `compliance_data_inventory.manage` |

---

## See Also

- [Module de Conformité](../../technical-docs/18-module-compliance)

