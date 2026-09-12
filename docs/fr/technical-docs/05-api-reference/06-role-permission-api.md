# API de Rôles et Permissions (Cœur RBAC)

Ingénierie des Profils Métiers (Roles), remplacement destructif de JSONs de permission et isolation fine des champs de base de données.

Dans SCRIPE, les humains n'ont pas de droits ; ils n'ont que des Rôles, lesquels sont détenteurs d'une copie paramétrée et restreinte des clés du système de l'entreprise.

## Endpoints CRUD du Rôle

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles` | Exploration des Rôles et affichage analytique du nombre de personnes assujetties à chacun d'entre eux. | roles.view | -- |
| `GET` | `/api/v1/roles/{id}` | Extraction de l'entité globale, comprenant les autorisations RBAC ainsi que les matrices de visibilité du Menu de Barre Latérale du Frontend. | roles.view | -- |
| `POST` | `/api/v1/roles` | Matérialise le Rôle. | roles.create | -- |
| `PUT` | `/api/v1/roles/{id}` | Modificatifs de description et paramétrages des drapeaux d'accès au menu principal. | roles.update | -- |
| `DELETE` | `/api/v1/roles/{id}` | Empêche la suppression catastrophique si au moins un profil Administrateur repose encore sur cette structure (Erreur de clé relationnelle). | roles.delete | -- |
| `POST` | `/api/v1/roles/{id}/clone` | L'option rapide de création. Copie 100% de la matrice des droits sous une nouvelle identité pour créer un poste hiérarchiquement dérivé (ex : Admin HR vs Assistant HR). | roles.create | -- |

#### Role Detail

<!-- GET /roles/{id} — Response -->
```json
{
  "id": "role-uuid",
  "name": "Branch Manager",
  "description": "Manager for branch offices",
  "isDefault": false,
  "isSystem": false,
  "adminCount": 5,
  "permissions": [
    {
      "id": "perm-uuid",
      "name": "admins.view",
      "category": "Admin Management",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ],
  "menuItems": [
    { "id": "menu-uuid", "title": "Dashboard", "isVisible": true }
  ],
  "createdAt": "2026-01-01T00:00:00Z"
}
```

#### Create Role

<!-- POST /roles — Request -->
```json
{
  "name": "Content Editor",
  "description": "Can manage content but not users",
  "permissionIds": ["perm-uuid-1", "perm-uuid-2"],
  "menuItemIds": ["menu-uuid-1", "menu-uuid-2"],
  "restrictedFields": {
    "admins.view": ["phoneNumber", "lastLoginAt"],
    "users.view": ["email", "phoneNumber"]
  }
}
```

## Attribution de Compétences (Assignation)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/roles/{id}/permissions` | Bomba Nuke & Pave (Remplacement destructif absolu) ! Cette commande écrase tous les réglages passés pour resynchroniser avec l'état voulu, incluant les Restrictions de Champs JSON associées à chaque droit. | roles.update | -- |
| `GET` | `/api/v1/roles/{id}/permissions` | Retourne les clés physiques activées pour ce Rôle, prêtes à être décodées sur les cases à cocher du Frontend. | roles.view | -- |
| `POST` | `/api/v1/roles/{id}/sync-scopes` | Les contrôles transfrontaliers (Scoping) exigent parfois des rafraîchissements dynamiques afin que la structure de l'arbre père redescende vers les Rôles de l'enfant. | roles.update | -- |

<!-- PUT /roles/{id}/permissions — Assign Permissions -->
```json
// Request: Replace all permissions for this role
{
  "permissionIds": [
    "perm-admins-view",
    "perm-admins-create",
    "perm-users-view",
    "perm-dashboard-view"
  ],
  "restrictedFields": {
    "perm-admins-view": ["email", "phoneNumber", "lastLoginIp"],
    "perm-users-view": ["email"]
  }
}

// Response (200)
{
  "message": "Permissions updated",
  "totalPermissions": 4,
  "restrictedFieldsCount": 2
}
```

## Conteneurisation Multi-locataire du RBAC

Rend mathématiquement impossible pour une sous-branche d'une compagnie de se doter par elle-même de pouvoirs administratifs que la branche maître ne lui a pas concédés explicitement.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/roles/my-tenant-roles` | Exploration autorisée locale. | Bearer Token | -- |
| `GET` | `/api/v1/roles/my-tenant-available-permissions` | Le vivier (Pool) total de compétences mis à la disposition du créateur du Rôle dans ce locataire particulier. | Bearer Token | -- |

## Le Catalogue Immuable des Permissions (Lecture Seule)

Les permissions (Actions) ne peuvent pas être ajoutées au runtime via la base de données. Elles sont compilées en dur sur le code source de l'API via les attributs C# et ensemencées (Seeded) de manière autoritaire par la réflexion au démarrage de l'infrastructure.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/permissions` | Lecture de l'index complet de permissions connues du moteur C#. | permissions.view | -- |
| `GET` | `/api/v1/permissions/my` | L'intersection des permissions de l'utilisateur. | Bearer Token | -- |
| `GET` | `/api/v1/permissions/{id}` | Extraction détaillée. | permissions.view | -- |
| `GET` | `/api/v1/permissions/categories` | Formate les clés de permissions regroupées par Famille Logicielle (ex: 'users', 'roles', 'settings') pour peupler le visuel modulaire du Frontend UI. | permissions.view | -- |
| `GET` | `/api/v1/permissions/available-for-tenant` | Rendu de sécurité lors du montage/édition parent-enfant de capacités par l'entité SuperAdmin. | tenants.create | -- |

<!-- GET /permissions/categories — Response -->
```json
[
  {
    "name": "Admin Management",
    "slug": "admins",
    "permissions": [
      { "id": "p1", "name": "admins.view", "description": "View admin list" },
      { "id": "p2", "name": "admins.create", "description": "Create new admins" },
      { "id": "p3", "name": "admins.update", "description": "Update admin details" },
      { "id": "p4", "name": "admins.delete", "description": "Delete admins" }
    ]
  },
  {
    "name": "User Management",
    "slug": "users",
    "permissions": [
      { "id": "p5", "name": "users.view", "description": "View user list" },
      { "id": "p6", "name": "users.create", "description": "Register users" }
    ]
  }
]
```

> [!NOTE]
> L'architecture rejette les créations/suppressions virtuelles. L'unique façon de rayer un droit du système est que les ingénieurs retirent ledit attribut du code Backend C# source et redéploient la solution sur le serveur de production.

---

## See Also

- [API de Gestion des Administrateurs](../../technical-docs/05-api-reference)
- [API de Gestion des Locataires (Multi-Tenancy)](../../technical-docs/05-api-reference)
- [Protection des Données](../../technical-docs/04-security)

