# API de Gestion des Administrateurs

Système de contrôle du personnel : création, opérations massives (bulk), droits d'usurpation (impersonation).

Ces requêtes sont limitées aux utilisateurs dotés de privilèges supérieurs d'affectation des ressources au sein d'un locataire (Tenant).

| Setting | Value |
| --- | --- |
| Base URL | /api/v1/admins |
| Auth Required | Yes — Bearer Token + AdminOnly |
| Permission Prefix | admins.* |
| Rate Limit | global (100 req/min) |

## Endpoints CRUD Administrateur

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/admins` | Moteur de pagination, tri multi-colonnes et filtres granulaires sur la base des administrateurs internes. | admins.view | -- |
| `GET` | `/api/v1/admins/{id}` | Analyse profonde de la fiche de registre d'un profil. | admins.view | -- |
| `POST` | `/api/v1/admins` | Création d'une nouvelle identité avec intégration d'un Rôle et d'une dépendance hiérarchique au locataire cible. | admins.create | -- |
| `PUT` | `/api/v1/admins/{id}` | Mise à jour des champs autorisés. | admins.update | -- |
| `DELETE` | `/api/v1/admins/{id}` | Suppression asynchrone (soft-delete) transférant le dossier vers la corbeille de recyclage. | admins.delete | -- |

#### List (GET)

<!-- GET /admins?page=1&pageSize=10&search=john -->
```json
{
  "items": [
    {
      "id": "admin-uuid",
      "email": "admin@acme.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": { "id": "role-uuid", "name": "SuperAdmin" },
      "isActive": true,
      "isBlocked": false,
      "lastLoginAt": "2026-02-20T14:00:00Z",
      "createdAt": "2026-01-01T00:00:00Z"
    }
  ],
  "totalCount": 42,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}
```

#### Create (POST)

<!-- POST /admins — Request -->
```json
{
  "email": "newadmin@acme.com",
  "firstName": "Jane",
  "lastName": "Smith",
  "password": "AdminP@ss123!",
  "roleId": "role-uuid",
  "tenantId": "tenant-uuid",
  "phoneNumber": "+1234567890"
}
```

#### Update (PUT)

<!-- PUT /admins/{id} — Request -->
```json
{
  "firstName": "Janet",
  "lastName": "Smith-Jones",
  "roleId": "new-role-uuid",
  "phoneNumber": "+9876543210",
  "isActive": true
}
```

## Actions Instantanées sur les Comptes

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/activate` | Rallume la permission de génération d'accès (IsActive = vrai). | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/deactivate` | Coupe brutalement l'autorisation de renouvellement des accès sans détruire le profil. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/block` | Sceau de sécurité : applique un verrou infranchissable (Bloqué Manuellement) sur un compte jugé suspect. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unblock` | Opération de libération à discrétion d'un SuperAdmin. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/unlock` | Révocation du chronomètre de verrouillage automatique après de trop nombreuses tentatives de piratage du mot de passe. | admins.update | -- |
| `POST` | `/api/v1/admins/{id}/reset-password` | Forçage asymétrique de mot de passe envoyant un courriel temporaire, et coupant la clé existante de l'utilisateur visé. | admins.update | -- |

## Armes à Déploiement Massif (Opérations Bulk)

Envoie un tableau d'instructions et gère les mises à jour en une seule transaction monolithique sur la base de données SQL.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/bulk-activate` | Activation groupée des cibles fournies. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-deactivate` | Arrêt groupé des cibles fournies. | admins.update | -- |
| `POST` | `/api/v1/admins/bulk-delete` | Passage collectif à la corbeille de recyclage. | admins.delete | -- |
| `POST` | `/api/v1/admins/bulk-delete-all` | Filtrage et anéantissement global basé sur une requête avec des exceptions d'ID (ExcludeIds) pour éviter de toucher certains administrateurs. | admins.delete | -- |

#### Bulk by IDs

<!-- POST /admins/bulk-delete — By ID Selection -->
```json
{
  "ids": [
    "admin-uuid-1",
    "admin-uuid-2",
    "admin-uuid-3"
  ]
}

// Response (200)
{ "affected": 3, "message": "3 admins deleted" }
```

#### Bulk All (Filtered)

<!-- POST /admins/bulk-delete-all — Filter-Based -->
```json
// Deletes ALL matching the current filter (scoped to tenant)
{
  "filter": {
    "search": "inactive",
    "isActive": false,
    "roleId": "role-uuid"
  },
  "excludeIds": ["protected-admin-uuid"]
}

// Response (200)
{ "affected": 47, "message": "47 admins deleted" }
```

## Télescopage et Usurpation d'Identité (Impersonation)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/admins/{id}/impersonate` | Actionne la matrice : réécrit un JWT temporaire pour observer le système complet à travers les yeux (rôles) d'un opérateur de niveau inférieur. | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/stop-impersonation` | Coupe l'identité de substitution pour revenir à l'identité originelle du SuperAdmin. | Impersonating admin | -- |
| `POST` | `/api/v1/admins/{id}/transfer` | Passation absolue des pouvoirs : transfert des attributs intouchables du Propriétaire vers une nouvelle entité élue (Non réversible sans l'aval de cette nouvelle entité). | SuperAdmin only | -- |
| `POST` | `/api/v1/admins/{id}/protect` | Basculer la balise IsProtected empêchant l'élimination ou le verrouillage dudit compte de façon native par la base de données. | SuperAdmin only | -- |

> [!WARNING]
> Toute action de modification effectuée sous l'imposture génère une empreinte double dans les bases de données d'audit liant de manière irrévocable le modificateur fantôme.

## Opérations de Chaînes de Requêtes Avancées (Query Params)

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| page | int | 1 | Page number (1-based) |
| pageSize | int | 10 | Items per page (max 100) |
| search | string | — | Search in name, email |
| sortBy | string | createdAt | Sort field |
| sortDirection | string | desc | asc or desc |
| isActive | bool? | — | Filter by active status |
| isBlocked | bool? | — | Filter by block status |
| roleId | Guid? | — | Filter by role |

---

## See Also

- [API d'Authentification (Console d'Administration)](../../technical-docs/26-api-reference)
- [API de Rôles et Permissions (Cœur RBAC)](../../technical-docs/26-api-reference)
- [API de Gestion des Locataires (Multi-Tenancy)](../../technical-docs/26-api-reference)

