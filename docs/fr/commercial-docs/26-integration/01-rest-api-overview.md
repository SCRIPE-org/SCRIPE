# La Surface RESTful

Une surface d'API RESTful immaculée et entièrement documentée, offrant un filtrage dynamique, une pagination basée sur des curseurs et des réponses HATEOAS riches.

Le backend n'est pas seulement une surcouche de base de données ; c'est une surface HTTP méticuleusement conçue. SCRIPE expose une API RESTful vierge qui adhère strictement aux verbes HTTP standards, aux codes d'état et aux conventions hypermédia.

## Topologie Stricte des Contrôleurs

| Contrôleur | Points de terminaison | Description |
| --- | --- | --- |
| AuthController | 8 | Connexion, inscription, 2FA, réinitialisation de mot de passe, sessions |
| UserController | 27 | CRUD, opérations de masse, opérations d'entreprise |
| RoleController | 12 | Gestion des rôles, attribution des autorisations |
| TenantController | 10 | Cycle de vie du locataire, paramètres, activation |
| AuditController | 6 | Interrogation des journaux d'audit, exportation, streaming |
| NotificationController | 5 | Notifications push, marquer lu, préférences |
| FileController | 4 | Téléchargement (Upload/Download), suppression, métadonnées |
| TemplateController | 5 | CRUD des modèles d'e-mail/messages, aperçu |
| MenuController | 6 | Gestion dynamique des menus, surcharges |
| SettingsController | 4 | Paramètres du système, paramètres du locataire |
| DashboardController | 3 | Données KPI, données de graphiques, résumés |
| WebhookController | 5 | Gestion des abonnements, catalogue d'événements |
| RecycleBinController | 4 | Éléments supprimés de façon douce, restauration, purge |
| EditionsController | 11 | CRUD des éditions, fonctionnalités, versionnage, déploiement |
| FeaturesController | 5 | CRUD des fonctionnalités, types de valeurs, fonctionnalités système |
| SubscriptionsController | 12 | Attribuer, mettre à niveau, rétrograder, cycle de vie, analyse d'impact |
| TenantFeaturesController | 4 | Surcharges par locataire, fonctionnalités résolues |

## Charges Utiles (Payloads) Prévisibles Standardisées

Fini l'analyse de chaînes d'erreurs aléatoires. Chaque réponse de l'API — qu'il s'agisse d'un succès ou d'un échec catastrophique — est encapsulée dans notre structure standardisée de détails du problème `Result<T>`, garantissant une prévisibilité absolue pour les frontends et les consommateurs tiers.

<!-- Standard API Response -->
```json
// Success response
{
  "succeeded": true,
  "data": { ... },
  "message": "Operation completed successfully"
}

// Error response
{
  "succeeded": false,
  "errors": ["Validation failed: Email is required"],
  "errorCode": "VALIDATION_ERROR"
}
```

## Pagination par Curseur et Décalage (Offset)

<!-- Paginated Response Format -->
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "pageSize": 20,
    "totalPages": 5,
    "totalCount": 95,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

## Autorisation Cryptographique Stricte

Absolument chaque contrôleur est verrouillé par défaut. SCRIPE utilise une validation robuste des jetons JWT, exigeant des autorisations précises et granulaires ainsi que des revendications (claims) de locataire validées avant qu'un seul octet de JSON ne soit retourné.

<!-- Authentication Header -->
```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
X-Tenant-Id: 550e8400-e29b-41d4-a716-446655440000
```

## Portails OpenAPI Interactifs

Nous générons une documentation Swagger (OpenAPI 3.0) complète et profondément annotée directement à partir du code source C# au moment de l'exécution. Les développeurs peuvent tester de manière interactive les charges utiles authentifiées directement depuis leur navigateur dès le démarrage du système.

- Généré automatiquement à partir des attributs du contrôleur et de la documentation XML
- Mode 'Try-it-out' pour tester directement les points de terminaison
- Prise en charge de l'authentification JWT dans l'interface Swagger
- Documentation du schéma de requête/réponse avec des exemples
- Regroupés par contrôleur pour une navigation facile
- Disponible sur /swagger en mode développement

---

## See Also

- [Expédition de Webhooks à Haut Volume](../../commercial-docs/26-integration)
- [Conception & Architecture de l'API](../../commercial-docs/25-developer)

