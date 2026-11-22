# API de Groupes d'Utilisateurs (User Groups)

Silos de gestion des effectifs pour opérer un RBAC asymétrique en lot (Bulk) sur des centaines d'administrateurs simultanément.

Alternative massive à l'administration individuelle : lorsqu'un département obtient de nouvelles prérogatives, mettez à jour la définition du groupe pour que 300 utilisateurs soient autorisés immédiatement lors de leur prochaine actualisation de jeton.

## CRUD du Groupe d'Utilisateur

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/UserGroups` | Récupération avec filtres et délimitation de base de données. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/myTenantGroups` | Points finaux hyper optimisés renvoyant une charge minimale d'objets pour instancier rapidement les listes de sélection Frontend. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/{id}` | Fouille profonde et agrégation (Include) de tous les Administrateurs connectés (Membres), les Rôles (Roles) et les Restrictions au format JSON en base de données. | user_groups.view | -- |
| `GET` | `/api/v1/UserGroups/byTenantId/{tenantId}` | Vue omnisciente pour le SuperAdmin voulant isoler et espionner comment une autre compagnie du système opère sa hiérarchie de groupes. | user_groups.view | -- |
| `POST` | `/api/v1/UserGroups` | Injection de registre qui protège également des vecteurs d'attaque : si vous injectez de faux RoleIds extérieurs à votre propre Inquilino, le parseur validera et déclenchera une faille d'isolation avant d'écrire en DB. | user_groups.create | -- |
| `POST` | `/api/v1/UserGroups/createForMyTenant` | Injection rapide ne nécessitant aucun passage du paramètre de l'identifiant du locataire, géré silencieusement via le middleware JWT de la requête contextuelle. | user_groups.create | -- |
| `PUT` | `/api/v1/UserGroups/{id}` | Opération destructive qui non seulement change le titre ou la description du groupe, mais force la synchronisation (Nuke and Pave) de l'array de rôles en un seul appel REST. | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{id}` | Appel de fin de vie. Le logiciel bascule la balise, mais surtout brise les liaisons de dépendance et orphelinise gracieusement les administrateurs pour qu'ils ne soient pas bloqués ni détruits. | user_groups.delete | -- |

#### Group Detail

<!-- GET /api/v1/UserGroups/{id} — Response (200 OK) -->
```json
{
  "id": "ENCRYPTED_USER_GROUP_ID",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "descriptionEn": "All finance department admins",
  "descriptionAr": "جميع مشرفي القسم المالي",
  "tenantId": "ENCRYPTED_TENANT_ID",
  "isActive": true,
  "members": [
    {
      "adminId": "ENCRYPTED_ADMIN_ID",
      "firstName": "John",
      "lastName": "Doe",
      "username": "johndoe",
      "email": "john@example.com",
      "isActive": true
    }
  ],
  "roles": [
    {
      "roleId": "ENCRYPTED_ROLE_ID",
      "nameEn": "Accountant",
      "nameAr": "محاسب",
      "code": "ACCOUNTANT",
      "permissionCount": 12
    }
  ],
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "ssn", "bankAccount"]
    }
  ]
}
```

#### Create Group

<!-- POST /api/v1/UserGroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "descriptionEn": "All finance department admins",
  "descriptionAr": "جميع مشرفي القسم المالي",
  "roleIds": ["ENCRYPTED_ROLE_ID_1", "ENCRYPTED_ROLE_ID_2"],
  "tenantId": "ENCRYPTED_TENANT_ID"
}
```

#### Update Group

<!-- PUT /api/v1/UserGroups/{id} — Request -->
```json
{
  "nameEn": "Updated Finance Team",
  "nameAr": "فريق المالية المحدث",
  "descriptionEn": "Updated description",
  "descriptionAr": "الوصف المحدث",
  "roleIds": ["ENCRYPTED_ROLE_ID_1", "ENCRYPTED_ROLE_ID_3"],
  "isActive": true
}
```

## Acheminement et Connexion des Profils (Membres)

Liaisons (Junction tables) pour attacher l'opérateur physique à l'infrastructure logique du Groupe.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/UserGroups/{groupId}/members` | L'action d'association qui accepte un array et fonctionne silencieusement (Idempotence) si un ID se trouve déjà présent pour s'affranchir des erreurs bloquantes d'insertion (Duplicate Key Exception). | user_groups.update | -- |
| `DELETE` | `/api/v1/UserGroups/{groupId}/members/{adminId}` | Efface le pont de liaison ; l'opérateur conserve tout ce qui lui a été donné en son nom propre mais perd tous ses privilèges tirés du groupe. | user_groups.update | -- |

<!-- POST /api/v1/UserGroups/{groupId}/members — Request -->
```json
{
  "adminIds": [
    "ENCRYPTED_ADMIN_ID_1",
    "ENCRYPTED_ADMIN_ID_2"
  ]
}
```

## Les Matrices de Pouvoir du Groupe d'Utilisateur

La gestion centrale de l'ingénierie des restrictions, qui dicte ce qui va être imposé ou caché à tout le monde lors du calcul UNION de connexion.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/UserGroups/{groupId}/roles` | Synchronisation Nuke-and-Pave exclusive à la table de jointure des Rôles de Groupe, recréant l'état voulu par l'administrateur en une opération SQL en lot isolée. | user_groups.update | -- |
| `PUT` | `/api/v1/UserGroups/{groupId}/restrictions` | Mise à jour Nuke-and-Pave des colonnes JSON des limitations de champs (ex : cacher le mot de passe aux RH), répliquant les règles de manière implacable au conteneur groupe. | user_groups.update | -- |

#### Set Roles

<!-- PUT /api/v1/UserGroups/{groupId}/roles — Request -->
```json
{
  "roleIds": [
    "ENCRYPTED_ROLE_ID_1",
    "ENCRYPTED_ROLE_ID_2"
  ]
}
```

#### Set Restrictions

<!-- PUT /api/v1/UserGroups/{groupId}/restrictions — Request -->
```json
{
  "restrictions": [
    {
      "permissionCode": "admins.view",
      "restrictedFields": ["salary", "bankAccount", "ssn"]
    },
    {
      "permissionCode": "users.view",
      "restrictedFields": ["email", "phoneNumber"]
    }
  ]
}
```

## Armement Lourd (Masse & Actions en Cascade)

Commandes destinées à paralyser, réactiver ou éliminer simultanément de multiples groupes entiers et leurs opérateurs sous-jacents de la plateforme de production en un clic.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/UserGroups/bulk/activate` | Remise en service d'un tableau ou liste de Groupes. L'option de Cascade peut éveiller de nouveau tous les administrateurs y appartenant de manière exclusive. | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate` | Verrouillage absolu. Plonge dans l'obscurité l'entièreté d'un département ou liste de Groupes. Cascade coupe l'accès physique à la plateforme via le booléen des Administrateurs concernés. | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete` | Hécatombe de bases de données gérée en Soft Delete. L'ordre raye de la carte les groupes donnés avec la possibilité que la Cascade réduise aussi en suppression logique chaque opérateur lié. | user_groups.delete | -- |
| `POST` | `/api/v1/UserGroups/bulk/activate-all` | Activer en masse tous les groupes d'utilisateurs correspondant aux critères de filtrage spécifiés (prend en charge cascadeAdmins). | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/deactivate-all` | Désactiver en masse tous les groupes d'utilisateurs correspondant aux critères de filtrage spécifiés (prend en charge cascadeAdmins). | user_groups.update | -- |
| `POST` | `/api/v1/UserGroups/bulk/delete-all` | Supprimer en masse (soft-delete) tous les groupes d'utilisateurs correspondant aux critères de filtrage spécifiés (prend en charge cascadeAdmins). | user_groups.delete | -- |

#### Bulk Action (by IDs)

<!-- POST /api/v1/UserGroups/bulk/{activate|deactivate|delete} — Request -->
```json
{
  "ids": [
    "ENCRYPTED_GROUP_ID_1",
    "ENCRYPTED_GROUP_ID_2"
  ],
  "cascadeAdmins": true
}
```

#### Bulk Action (by Filter)

<!-- POST /api/v1/UserGroups/bulk/{activate|deactivate|delete}-all — Request -->
```json
{
  "tenantId": "ENCRYPTED_TENANT_ID",
  "search": "Finance",
  "isActive": true,
  "cascadeAdmins": true
}
```

> [!WARNING]
> Alerte Automatisée d'Exclusion : le pare-feu du script de Cascade détectera tout membre détenant la balise de Protect System Owner et la contournera pour éviter d'effacer le propriétaire légitime de l'entreprise lors d'un massacre massif de base de données.

---

## See Also

- [API de Rôles et Permissions (Cœur RBAC)](../../technical-docs/26-api-reference)
- [API de Gestion des Administrateurs](../../technical-docs/26-api-reference)

