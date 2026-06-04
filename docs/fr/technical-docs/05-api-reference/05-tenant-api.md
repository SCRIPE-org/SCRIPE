# API de Gestion des Locataires (Multi-Tenancy)

Endpoints pour isoler, créer, étager, limiter les quotas et brasser la hiérarchie commerciale de l'application.

La fondation du Monolithe : SCRIPE traite les entreprises et les branches départementales en tant que locataires (Tenants).

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/tenants |
| Auth Required | Yes — Bearer Token |
| Permission Prefix | tenants.* |
| Tenant-Scoped | Parent tenant sees children |

## CRUD du Locataire Central

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants` | Exécution de requêtes par l'Administrateur actuel limitées à son niveau de visionnage des locataires enfants et de la racine. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}` | Extraction complète comprenant les statistiques des composants liés. | tenants.view | -- |
| `POST` | `/api/v1/tenants` | Inaugure un conteneur enfant (sous-branche) lié au locataire exécutant la commande. | tenants.create | -- |
| `PUT` | `/api/v1/tenants/{id}` | Modificatifs des slugs de routage et variables générales de l'instance d'entreprise. | tenants.update | -- |
| `DELETE` | `/api/v1/tenants/{id}` | L'option nucléaire de la base de données : arrête et bascule l'entier du locataire et tous ses utilisateurs et droits associés en mode Soft-Delete global. | tenants.delete | -- |

#### Get Tenant

<!-- GET /tenants/{id} — Response -->
```json
{
  "id": "tenant-uuid",
  "name": "Acme Corporation",
  "slug": "acme-corp",
  "logoUrl": "/uploads/tenants/acme-logo.png",
  "parentTenantId": null,
  "isActive": true,
  "settings": {
    "allowUserRegistration": true,
    "defaultLanguage": "en",
    "maxAdmins": 50,
    "maxUsers": 1000,
    "maxStorageMB": 5120,
    "passwordPolicy": {
      "minLength": 8,
      "requireUppercase": true,
      "requireDigit": true,
      "requireSpecialChar": true,
      "historyCount": 5
    }
  },
  "statistics": {
    "adminCount": 12,
    "userCount": 342,
    "roleCount": 8,
    "storageUsedMB": 1240
  },
  "createdAt": "2025-06-15T00:00:00Z"
}
```

#### Create Tenant

<!-- POST /tenants — Request -->
```json
{
  "name": "New Branch Office",
  "slug": "branch-office",
  "parentTenantId": "parent-tenant-uuid",
  "settings": {
    "allowUserRegistration": false,
    "defaultLanguage": "ar",
    "maxAdmins": 10,
    "maxUsers": 100
  }
}
```

## Métriques et Arbres Hiérarchiques

Le système n'est pas plat. Il maintient une trace en profondeur des parents et petits-enfants (Niveaux / Profondeurs).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/hierarchy` | Traduit la base SQL à l'algorithme d'arbre hiérarchique imbriqué au format JSON. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/children` | Descend à la première rangée sous l'ID sélectionné. | tenants.view | -- |
| `GET` | `/api/v1/tenants/my-children` | Actionne une requête basée sur le contexte d'isolation du JWT (les enfants appartenant à MON locataire courant). | Bearer Token | -- |
| `GET` | `/api/v1/tenants/{id}/statistics` | Appels Count() asynchrones rapides sur les tables de métriques de consommation de stockage, et quotas d'administrateurs. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/admins` | Dérivation des employés isolés par la balise du locataire cible. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/roles` | Extrait le système RBAC circonscrit au niveau de l'entreprise cible. | tenants.view | -- |
| `GET` | `/api/v1/tenants/{id}/permissions` | Vérifie les droits que la plateforme a bien voulu transmettre à cette entreprise. | tenants.view | -- |

<!-- GET /tenants/hierarchy — Tree Response -->
```json
[
  {
    "id": "root-uuid",
    "name": "Headquarters",
    "slug": "hq",
    "level": 0,
    "children": [
      {
        "id": "branch-1-uuid",
        "name": "East Branch",
        "slug": "east-branch",
        "level": 1,
        "children": [
          {
            "id": "sub-branch-uuid",
            "name": "East Sub-Office",
            "level": 2,
            "children": []
          }
        ]
      },
      {
        "id": "branch-2-uuid",
        "name": "West Branch",
        "slug": "west-branch",
        "level": 1,
        "children": []
      }
    ]
  }
]
```

## Configurations et Réglages du Locataire

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/settings` | Objet massif contenant les tableaux de quotas (-1 valant ressource illimitée), l'esthétique et l'audit. | tenants.view | -- |
| `PUT` | `/api/v1/tenants/{id}/settings` | Pousse les réglages de gestion d'état sur le moteur (ex : refuser que les locataires invitent des utilisateurs, obliger des mots de passe plus complexes). | tenants.update | -- |
| `PUT` | `/api/v1/tenants/my-settings` | Équivalent orienté vers le locataire personnel de l'Administrateur. | Bearer Token | -- |
| `POST` | `/api/v1/tenants/{id}/logo` | Génère et rogne l'emblème de la marque (White label), mis à disposition par la suite par l'API FileSystem public de la plateforme. | tenants.update | -- |

> [!NOTE]
> Les réglages du locataire sont un mécanisme asymétrique. Un parent peut forcer des conditions que le locataire enfant ne peut écraser, formant une cascade d'obéissance des règles de sécurité.

---

## See Also

- [API de Gestion des Administrateurs](../../technical-docs/05-api-reference)
- [API de Rôles et Permissions (Cœur RBAC)](../../technical-docs/05-api-reference)
- [Protection des Données](../../technical-docs/04-security)

