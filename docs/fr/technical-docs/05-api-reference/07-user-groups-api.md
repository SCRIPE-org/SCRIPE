# API de Groupes d'Utilisateurs (User Groups)

Silos de gestion des effectifs pour opérer un RBAC asymétrique en lot (Bulk) sur des centaines d'administrateurs simultanément.

Alternative massive à l'administration individuelle : lorsqu'un département obtient de nouvelles prérogatives, mettez à jour la définition du groupe pour que 300 utilisateurs soient autorisés immédiatement lors de leur prochaine actualisation de jeton.

## CRUD du Groupe d'Utilisateur

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/usergroups` | Récupération avec filtres et délimitation de base de données. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/myTenantGroups` | Points finaux hyper optimisés renvoyant une charge minimale d'objets pour instancier rapidement les listes de sélection Frontend. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/{id}` | Fouille profonde et agrégation (Include) de tous les Administrateurs connectés (Membres), les Rôles (Roles) et les Restrictions au format JSON en base de données. | user_groups.view | -- |
| `GET` | `/api/v1/usergroups/byTenant/{tenantId}` | Vue omnisciente pour le SuperAdmin voulant isoler et espionner comment une autre compagnie du système opère sa hiérarchie de groupes. | user_groups.view | -- |
| `POST` | `/api/v1/usergroups` | Injection de registre qui protège également des vecteurs d'attaque : si vous injectez de faux RoleIds extérieurs à votre propre Inquilino, le parseur validera et déclenchera une faille d'isolation avant d'écrire en DB. | user_groups.create | -- |
| `POST` | `/api/v1/usergroups/createForMyTenant` | Injection rapide ne nécessitant aucun passage du paramètre de l'identifiant du locataire, géré silencieusement via le middleware JWT de la requête contextuelle. | user_groups.create | -- |
| `PUT` | `/api/v1/usergroups/{id}` | Opération destructive qui non seulement change le titre ou la description du groupe, mais force la synchronisation (Nuke and Pave) de l'array de rôles en un seul appel REST. | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}` | Appel de fin de vie. Le logiciel bascule la balise, mais surtout brise les liaisons de dépendance et orphelinise gracieusement les administrateurs pour qu'ils ne soient pas bloqués ni détruits. | user_groups.delete | -- |

#### Group Detail

<!-- GET /usergroups/{id} — Response -->
```json
{
  "id": "group-uuid",
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "isActive": true,
  "members": [
    { "adminId": "admin-uuid", "name": "John Doe", "email": "john@example.com" }
  ],
  "roles": [
    { "roleId": "role-uuid", "roleName": "Accountant" }
  ],
  "restrictions": [
    { "permissionCode": "admins.view", "restrictedFields": ["salary", "ssn"] }
  ]
}
```

#### Create Group

<!-- POST /usergroups — Request -->
```json
{
  "nameEn": "Finance Team",
  "nameAr": "فريق المالية",
  "code": "FINANCE_TEAM",
  "tenantId": "tenant-uuid",
  "description": "All finance department admins"
}
```

## Acheminement et Connexion des Profils (Membres)

Liaisons (Junction tables) pour attacher l'opérateur physique à l'infrastructure logique du Groupe.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/{id}/members` | L'action d'association qui accepte un array et fonctionne silencieusement (Idempotence) si un ID se trouve déjà présent pour s'affranchir des erreurs bloquantes d'insertion (Duplicate Key Exception). | user_groups.update | -- |
| `DELETE` | `/api/v1/usergroups/{id}/members/{adminId}` | Efface le pont de liaison ; l'opérateur conserve tout ce qui lui a été donné en son nom propre mais perd tous ses privilèges tirés du groupe. | user_groups.update | -- |

## Les Matrices de Pouvoir du Groupe d'Utilisateur

La gestion centrale de l'ingénierie des restrictions, qui dicte ce qui va être imposé ou caché à tout le monde lors du calcul UNION de connexion.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `PUT` | `/api/v1/usergroups/{id}/roles` | Synchronisation Nuke-and-Pave exclusive à la table de jointure des Rôles de Groupe, recréant l'état voulu par l'administrateur en une opération SQL en lot isolée. | user_groups.update | -- |
| `PUT` | `/api/v1/usergroups/{id}/restrictions` | Mise à jour Nuke-and-Pave des colonnes JSON des limitations de champs (ex : cacher le mot de passe aux RH), répliquant les règles de manière implacable au conteneur groupe. | user_groups.update | -- |

<!-- PUT /usergroups/{id}/restrictions — Request -->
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

Commandes terrifiantes destinées à paralyser, réactiver ou éliminer simultanément de multiples groupes entiers et leurs opérateurs sous-jacents de la plateforme de production en un clic.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/usergroups/bulk/activate` | Remise en service d'un tableau ou liste de Groupes. L'option de Cascade peut éveiller de nouveau tous les administrateurs y appartenant de manière exclusive. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/deactivate` | Verrouillage absolu. Plonge dans l'obscurité l'entièreté d'un département ou liste de Groupes. Cascade coupe l'accès physique à la plateforme via le booléen des Administrateurs concernés. | user_groups.update | -- |
| `POST` | `/api/v1/usergroups/bulk/delete` | Hécatombe de bases de données gérée en Soft Delete. L'ordre raye de la carte les groupes donnés avec la possibilité que la Cascade réduise aussi en suppression logique chaque opérateur lié. | user_groups.delete | -- |

<!-- POST /usergroups/bulk/delete — Request -->
```json
{
  "ids": ["group-uuid-1", "group-uuid-2"],
  "cascadeAdmins": true
}
```

> [!WARNING]
> Alerte Automatisée d'Exclusion : le pare-feu du script de Cascade détectera tout membre détenant la balise de Protect System Owner et la contournera pour éviter d'effacer le propriétaire légitime de l'entreprise lors d'un massacre massif de base de données.

---

## See Also

- [API de Rôles et Permissions (Cœur RBAC)](../../technical-docs/05-api-reference)
- [API de Gestion des Administrateurs](../../technical-docs/05-api-reference)

