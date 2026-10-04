# Contrôle d'Accès Granulaire

Un moteur de contrôle d'accès basé sur les rôles (RBAC) mathématiquement rigoureux et à portée hiérarchique, conçu spécifiquement pour les applications multi-tenant B2B massives.

Dans un environnement B2B SaaS, les notions d''Admin' et d''Utilisateur' sont totalement insuffisantes. SCRIPE fournit un moteur de rôles et d'autorisations profondément granulaire et intrinsèquement multi-tenant qui permet à vos clients d'entreprise de mapper explicitement l'accès au système sur leurs hiérarchies d'entreprise complexes.

## Autorisation Basée sur les Capacités

Au lieu de coder en dur les vérifications de rôle (`if (user.Role == 'Admin')`), SCRIPE vérifie les capacités granulaires (`[HasPermission(Permissions.Invoices.Delete)]`). Cela découple fondamentalement votre logique d'autorisation métier de la nature en constante évolution des intitulés de poste.

**RBAC Authorization Flow**

```mermaid
graph TD
    req["API Request with JWT"]
    extract(["Extract User Permissions from Token"])
    check(["Check Required Permission"])
    field{{"Apply Field-Level Restrictions"}}
    allow(["Request Authorized ✓"])
    deny["403 Forbidden ✗"]
    req --> extract
    extract --> check
    check -->|"Has permission"| field
    check -->|"No permission"| deny
    field --> allow
```

## Groupement Logique des Autorisations

| Category | Permissions | Description |
| --- | --- | --- |
| Users | View, Create, Update, Delete, Export | User account management |
| Roles | View, Create, Update, Delete | Role definition and assignment |
| Tenants | View, Create, Update, Deactivate | Tenant lifecycle management |
| Audit | View, Export, Delete | Audit trail access |
| Settings | View, Update | System configuration |
| HR | View, Create, Update, Delete, Export | Human resources module |
| User Groups | View, Create, Update, Delete | Group-based role and restriction batch assignment |
| Custom | Dynamically registered per module | Module-specific permissions |

## Rôles Système Immuables

Les rôles système standard (par exemple, 'Tenant_Admin') sont physiquement verrouillés et ne peuvent pas être supprimés ou mal configurés de façon désastreuse par les utilisateurs finaux, garantissant ainsi la stabilité de la plateforme principale.

<!-- Field-Level Restriction Example -->
```json
{
  "role": "HR Manager",
  "restrictedFields": {
    "Employee": ["salary", "ssn", "bankAccount"],
    "User": ["passwordHash", "securityStamp"]
  },
  "effect": "Fields are automatically removed from API responses"
}
```

## Fonctionnalités de Contrôle d'Accès d'Entreprise

### shield Héritage à Portée Restreinte

Empêchez l'escalade des privilèges en garantissant mathématiquement que les utilisateurs ne peuvent pas accorder des autorisations qu'ils ne possèdent pas.

### users Clonage de Rôles Sans Friction

Les administrateurs peuvent cloner instantanément des matrices de permissions complexes pour créer rapidement de nouveaux rôles départementaux.

### building Rôles Isolés par Locataire

Les configurations de rôles appartiennent exclusivement au Locataire (Tenant). Un 'Manager' chez le Locataire A a des limites complètement différentes d'un 'Manager' chez le Locataire B.

### zap Découverte des Autorisations à l'Exécution

Les modules enregistrent dynamiquement leurs autorisations disponibles au démarrage de l'application, ne nécessitant aucun codage en dur.

---

## See Also

- [Architecture Multi-Tenant d'Entreprise](../../commercial-docs/22-enterprise)
- [Authentification & Sécurité](../../commercial-docs/23-security)

