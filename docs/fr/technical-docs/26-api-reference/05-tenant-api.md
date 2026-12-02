# API de Gestion des Locataires (Multi-Tenancy)

Endpoints pour isoler, créer, étager, limiter les quotas et brasser la hiérarchie commerciale de l'application.

La fondation du Monolithe : SCRIPE traite les entreprises et les branches départementales en tant que locataires (Tenants).

| Setting | Value | Description |
| --- | --- | --- |
| Base URL | /api/v1/Tenants | All tenant management endpoints base path |
| Auth Required | Yes — Bearer Token | Requires authentication and relevant permissions |
| Permission Prefix | tenants.* | Standard actions map to tenants.view, tenants.create, tenants.update, tenants.delete |
| Tenant Gating | Enforced | Admins can only see/manage their own tenant and child/descendant tenants |

## CRUD du Locataire Central

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants` | Exécution de requêtes par l'Administrateur actuel limitées à son niveau de visionnage des locataires enfants et de la racine. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}` | Extraction complète comprenant les statistiques des composants liés. | tenants.view_details | -- |
| `POST` | `/api/v1/Tenants` | Inaugure un conteneur enfant (sous-branche) lié au locataire exécutant la commande. | tenants.create | -- |
| `PUT` | `/api/v1/Tenants/{id}` | Modificatifs des slugs de routage et variables générales de l'instance d'entreprise. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}` | L'option nucléaire de la base de données : arrête et bascule l'entier du locataire et tous ses utilisateurs et droits associés en mode Soft-Delete global. | tenants.delete | -- |

#### Get Tenant (GET)

<!-- GET /api/v1/Tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid-f8e7d6c5",
  "name": "Acme Corporation",
  "code": "ACME",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "description": "Acme Corporation global HQ",
  "address": "123 Main St, New York, NY",
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Tenant (POST)

<!-- POST /api/v1/Tenants — Request & Response -->
```json
// Request Body
{
  "name": "Acme East Branch",
  "code": "ACME_EAST",
  "parentTenantId": "parent-tenant-uuid", // Optional
  "description": "Acme East region branch",
  "address": "456 East Ave, Boston, MA",
  "adminEmail": "east-admin@acme.com",
  "adminUsername": "eastadmin",
  "editionId": "edition-uuid-optional",
  "subscriptionType": "Monthly", // "Monthly" or "Annually" (Identity -> Entitlements bridge)
  "currency": "USD",
  "promotionId": null,
  "promoCode": null,
  "skipPayment": true
}

// Response (201 Created)
{
  "tenantId": "new-tenant-uuid",
  "adminId": "new-admin-uuid",
  "adminUsername": "eastadmin",
  "adminEmail": "east-admin@acme.com",
  "accountSetupUrl": "https://scripe.com/setup-account?token=setup-token-uuid",
  "subscriptionId": "subscription-uuid-from-entitlements",
  "editionAssignmentError": null
}
```

## Métriques et Arbres Hiérarchiques

Le système n'est pas plat. Il maintient une trace en profondeur des parents et petits-enfants (Niveaux / Profondeurs).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/tree` | Traduit la base SQL à l'algorithme d'arbre hiérarchique imbriqué au format JSON. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myChildren` | Actionne une requête basée sur le contexte d'isolation du JWT (les enfants appartenant à MON locataire courant). | tenants.view | -- |
| `GET` | `/api/v1/Tenants/myTenantAndChildren` | Récupérer le locataire actuel et tous ses sous-locataires immédiats avec hiérarchie. | admins.transfer | -- |
| `GET` | `/api/v1/Tenants/{id}/children` | Descend à la première rangée sous l'ID sélectionné. | tenants.view_subTenants | -- |
| `GET` | `/api/v1/Tenants/{id}/stats` | Appels Count() asynchrones rapides sur les tables de métriques de consommation de stockage, et quotas d'administrateurs. | tenants.view_details | -- |
| `GET` | `/api/v1/Tenants/{id}/descendant-count` | Obtenir le nombre total de tous les espaces locataires descendants dans l'arborescence. | tenants.view | -- |

#### Tenant Tree (GET /tree)

<!-- GET /api/v1/Tenants/tree — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "code": "HQ",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "code": "EAST",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "code": "EAST_SUB",
            "level": 2,
            "children": []
          }
        ]
      }
    ]
  }
]
```

#### Tenant Statistics (GET /stats)

<!-- GET /api/v1/Tenants/{id}/stats — Response -->
```json
{
  "adminCount": 12,
  "userCount": 342,
  "roleCount": 8,
  "subTenantCount": 3
}
```

## Endpoints de Gestion des Administrateurs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/admins` | Dérivation des employés isolés par la balise du locataire cible. | tenants.view_admins | -- |
| `GET` | `/api/v1/Tenants/{id}/roles` | Extrait le système RBAC circonscrit au niveau de l'entreprise cible. | tenants.view_roles | -- |

## Endpoints des Rôles et Permissions

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/creation-permissions` | Vérifier les droits administratifs de création de sous-locataires et d'allocation de quotas. | tenants.create | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions` | Vérifie les droits que la plateforme a bien voulu transmettre à cette entreprise. | tenants.view | -- |
| `GET` | `/api/v1/Tenants/{id}/permissions/grouped` | Récupérer l'ensemble des permissions groupées par module fonctionnel pour l'attribution de rôles. | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/permissions` | Mettre à jour les délégations de permissions et politiques de fonctionnalités du locataire. | tenants.update | -- |

## Configurations et Réglages du Locataire

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/settings` | Objet massif contenant les tableaux de quotas (-1 valant ressource illimitée), l'esthétique et l'audit. | tenants.view | -- |
| `PUT` | `/api/v1/Tenants/{id}/settings` | Pousse les réglages de gestion d'état sur le moteur (ex : refuser que les locataires invitent des utilisateurs, obliger des mots de passe plus complexes). | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/logo` | Génère et rogne l'emblème de la marque (White label), mis à disposition par la suite par l'API FileSystem public de la plateforme. | tenants.update | -- |

#### GET /settings Response

<!-- GET /api/v1/Tenants/{id}/settings — Response -->
```json
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 8,
  "passwordRequireUppercase": true,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": true,
  "passwordExpiryDays": 90,
  "loginLockoutThreshold": 5,
  "loginLockoutMinutes": 15,
  "require2FA": false,
  "auditRetentionDays": 90,
  "auditEnabled": true,
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "faviconUrl": "/uploads/tenants/favicon.ico",
  "primaryColor": "#1E40AF",
  "secondaryColor": "#1D4ED8",
  "companyName": "Acme Corporation",
  "loginHeadline": "Welcome to Acme Corp",
  "loginSubtitle": "Access the secure admin panel",
  "identityProviderMode": "Single",
  "loginBrandingJson": "{}",
  "dashboardThemeJson": "{}",
  "termsOfServiceUrl": "https://scripe.com/tos",
  "privacyPolicyUrl": "https://scripe.com/privacy"
}
```

#### PUT /settings Request

<!-- PUT /api/v1/Tenants/{id}/settings — Request -->
```json
// Body contains updated fields to override parent defaults or edit values
{
  "maxAdmins": 50,
  "maxRoles": 100,
  "maxSubTenants": 10,
  "passwordMinLength": 10,
  "passwordRequireUppercase": true,
  "passwordRequireNumber": true,
  "passwordRequireSpecial": true,
  "passwordExpiryDays": 30,
  "loginLockoutThreshold": 3,
  "loginLockoutMinutes": 30,
  "require2FA": true,
  "companyName": "Acme Corp Extended",
  "primaryColor": "#1E3A8A"
}
```

## Configuration de Base

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/Tenants/{id}/domains` | Lister tous les noms de domaine personnalisés et jetons de vérification du locataire. | tenants.view | -- |
| `POST` | `/api/v1/Tenants/{id}/domains` | Enregistrer un nouveau domaine personnalisé pour marque blanche avec jeton de défi DNS. | tenants.update | -- |
| `DELETE` | `/api/v1/Tenants/{id}/domains/{domainId}` | Supprimer une configuration de domaine personnalisé du routage du locataire. | tenants.update | -- |
| `PUT` | `/api/v1/Tenants/{id}/domains/{domainId}/primary` | Désigner un domaine vérifié comme hôte principal pour les communications. | tenants.update | -- |
| `POST` | `/api/v1/Tenants/{id}/domains/{domainId}/verify` | Déclencher la vérification asynchrone des enregistrements DNS TXT/CNAME de propriété. | tenants.update | -- |

#### GET /domains Response

<!-- GET /api/v1/Tenants/{id}/domains — Response -->
```json
{
  "tenantId": "tenant-uuid-f8e7d6c5",
  "domains": [
    {
      "id": "domain-uuid-1",
      "domainName": "acme.myplatform.com",
      "isPrimary": true,
      "isCustom": false,
      "isVerified": true
    },
    {
      "id": "domain-uuid-2",
      "domainName": "custom.acme.com",
      "isPrimary": false,
      "isCustom": true,
      "isVerified": false,
      "verificationToken": "scripe-verification-token-xyz123...",
      "dnsRecordType": "TXT",
      "dnsRecordValue": "scripe-verification-token-xyz123..."
    }
  ]
}
```

#### POST /domains Request

<!-- POST /api/v1/Tenants/{id}/domains — Request -->
```json
{
  "domain": "custom.acme.com"
}
```

> [!NOTE]
> Les réglages du locataire sont un mécanisme asymétrique. Un parent peut forcer des conditions que le locataire enfant ne peut écraser, formant une cascade d'obéissance des règles de sécurité.

---

## See Also

- [API de Gestion des Administrateurs](../../technical-docs/26-api-reference)
- [API de Rôles et Permissions (Cœur RBAC)](../../technical-docs/26-api-reference)
- [Protection des Données](../../technical-docs/22-security)

