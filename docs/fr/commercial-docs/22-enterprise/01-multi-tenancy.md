# Architecture Multi-Tenant d'Entreprise

Architecture multi-tenant d'entreprise de niveau militaire offrant une isolation stricte des lignes, un héritage hiérarchique infini et des surcharges de configuration massives par locataire.

SCRIPE a été conçu pour l'échelle B2B. Il fournit une véritable architecture multi-tenant hiérarchique qui vous permet d'héberger en toute confiance des clients du Fortune 500 au sein du même déploiement mondial tout en garantissant une isolation cryptographique absolue.

## Isolation Mathématiquement Prouvable

Nous avons abandonné l'approche risquée 'base de données partagée, soft-delete'. SCRIPE implémente une multi-location (multi-tenancy) stricte basée sur un discriminateur au niveau des lignes, imposée physiquement par les filtres de requêtes globaux d'Entity Framework. Les développeurs ne peuvent littéralement pas interroger les données d'un autre locataire, éliminant ainsi la classe la plus dévastatrice de vulnérabilités SaaS.

<!-- Hierarchical Multi-Tenancy Model -->
```text
┌──────────────────────────────────────────────────┐
│               Root Tenant (Platform)             │
│                                                  │
│  ┌────────────────┐    ┌────────────────┐       │
│  │  Enterprise A  │    │  Enterprise B  │       │
│  │   (Parent)     │    │   (Parent)     │       │
│  │                │    │                │       │
│  │ ┌──────┐ ┌────┐│    │ ┌──────┐       │       │
│  │ │Dept 1│ │D. 2││    │ │Branch│       │       │
│  │ │(child)│ │    ││    │ │  1   │       │       │
│  │ └──────┘ └────┘│    │ └──────┘       │       │
│  └────────────────┘    └────────────────┘       │
└──────────────────────────────────────────────────┘
```

## La Garantie d'Isolation

| Isolation Aspect | Implementation | Guarantee |
| --- | --- | --- |
| Data isolation | Row-level tenant filtering via global query filters | Zero cross-tenant data leakage |
| Storage isolation | Tenant-scoped file paths and blob containers | Files inaccessible across tenants |
| Cache isolation | Tenant-prefixed cache keys | Cache entries never cross tenants |
| Session isolation | JWT claims include TenantId | API requests scoped to tenant |
| Audit isolation | All audit entries tagged with TenantId | Tenant-specific audit trails |
| Menu isolation | Per-tenant menu overrides via MenuOverrideResolver | Unique navigation per tenant |

## Surcharges Autonomes des Locataires

La multi-location va bien au-delà de la séparation des données. Chaque locataire (tenant) du système fonctionne comme une application virtuelle autonome. Ils peuvent définir indépendamment les paramètres linguistiques par défaut, les indicateurs de fonctionnalités (feature flags), les thèmes de l'interface utilisateur et les abonnements aux webhooks sans impacter le cluster global.

### globe Marque Blanche (White-Label) Profonde

Les locataires peuvent injecter des variables CSS personnalisées, des éléments de marque et des domaines d'e-mail personnalisés de manière transparente.

### shield Cryptographie Spécifique au Locataire

Permettez aux locataires de dicter leurs propres complexités de mots de passe, durées de vie JWT et exigences MFA.

### zap Bascules de Fonctionnalités Dynamiques

Activez ou désactivez de manière granulaire des modules de plateforme spécifiques sur une base strictement par locataire.

### key Gestion des Plans Basée sur les Éditions

Attribuez des locataires à des éditions (plans) via le module des Droits, avec des surcharges de fonctionnalités par locataire, une gestion du cycle de vie des abonnements et une application automatique des quotas.

## Marque Blanche Sans Friction

Offrez une expérience premium et sur mesure. Notre architecture permet à chaque route, modèle d'e-mail et composant React de s'adapter de manière transparente aux exigences spécifiques de l'image de marque du locataire actuellement authentifié.

- Custom logo and branding per tenant
- Custom color schemes and themes
- Custom domain mapping (tenant-specific URLs)
- Tenant-specific email templates and branding
- Custom login page branding
- Tenant-specific notification templates

## Plan de Contrôle Hiérarchique

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenants` | [List all tenants] | Required | `Tenants.View` |
| `POST` | `/api/tenants` | [Create new tenant] | Required | `Tenants.Create` |
| `PUT` | `/api/tenants/{id}` | [Update tenant settings] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/activate` | [Activate tenant] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/deactivate` | [Deactivate tenant] | Required | `Tenants.Update` |

## Gestion de Domaines Personnalisés

Chaque locataire reçoit automatiquement un sous-domaine de marque lors de la création (ex. acme.yourplatform.com), et peut ajouter des domaines personnalisés illimités (ex. app.acme.com) avec vérification complète de propriété DNS. L'ensemble du système de domaines est piloté uniquement par la configuration — changer le domaine de la plateforme, la cible CNAME et le préfixe de vérification ne nécessite aucun changement de code.

### globe Sous-domaines Auto-Générés

Chaque locataire reçoit instantanément un sous-domaine de marque ({code}.{PlatformDomain}) lors de la création — toujours vérifié, toujours actif, aucune configuration manuelle requise.

### link Mappage de Domaines Personnalisés

Les locataires peuvent apporter leurs propres domaines (ex. app.acme.com) pour une expérience marque blanche complète. Les domaines personnalisés sont ajoutés via l'API ou le panneau d'administration.

### shield Vérification de Propriété DNS

Vérification cryptographique de propriété de domaine via des enregistrements DNS CNAME et TXT. Les jetons de vérification inviolables garantissent qu'aucun domaine ne peut être détourné.

### settings Configuration Zéro-Code

L'ensemble du système de domaines est piloté par appsettings.json — domaine de plateforme, cible CNAME, préfixe de vérification et format de jeton. Aucune recompilation nécessaire.

### zap Sélection du Domaine Primaire

Les administrateurs peuvent désigner n'importe quel domaine vérifié comme primaire. Le domaine primaire est utilisé pour les URLs canoniques, le branding des e-mails et la résolution des redirections OAuth.

### key Rebranding Instantané de la Plateforme

Renommez l'ensemble de la plateforme en changeant 4 valeurs de configuration. Tous les locataires existants, les instructions DNS et les jetons de vérification s'adaptent automatiquement.

### Architecture de Domaines Marque Blanche pour Entreprises

Le système de domaines personnalisés permet un véritable white-labeling B2B où vos clients de plateforme présentent votre produit SaaS sous leur propre domaine de marque. Le panneau d'administration fournit des instructions guidées de configuration DNS avec des actions de copier-coller, et le flux de vérification est en libre-service — aucun ticket de support requis.

**Custom Domain Setup**

```mermaid
graph TD
    add["Tenant Admin adds custom domain"]
    verify(["DNS Verification (CNAME + TXT)"])
    active(["Domain Active & Verified ✓"])
    primary(["Set as Primary Domain"])
    add --> verify
    verify --> active
    active --> primary
```

### API de Gestion de Domaines

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all tenant domains with DNS config metadata] | Required | `Tenants.View` |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain with auto verification token] | Required | `Tenants.Update` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification check] | Required | `Tenants.Update` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set domain as primary for the tenant] | Required | `Tenants.Update` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains protected)] | Required | `Tenants.Update` |

> [!TIP]
> Super-pouvoir SaaS B2B : Vos clients entreprises peuvent apporter leurs propres domaines personnalisés, les définir comme primaires et présenter votre plateforme à leurs utilisateurs finaux sous leur propre marque d'entreprise — tout en libre-service depuis le panneau d'administration.

---

## See Also

- [Contrôle d'Accès Granulaire](../../commercial-docs/22-enterprise)
- [Moteur d'Audit & Conformité](../../commercial-docs/22-enterprise)

