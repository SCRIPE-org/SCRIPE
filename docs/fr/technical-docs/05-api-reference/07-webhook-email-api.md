# API de Webhooks et de Messagerie Asynchrone

Le cblage sortant de l'application vers les CRM, passerelles SMS et boîtes e-mail via des événements d'observabilité système.

Ce compartiment assure que SCRIPE ne se fatigue pas de requêtes lentes, en externalisant tout le réseau distant sur les processus (Workers) en tche de fond Hangfire.

## Points de Terminaison Webhook

Inverser l'API : SCRIPE devient l'émetteur HTTP. Les systèmes externes (Serveurs de vos clients) consomment ces Post signés par sécurité cryptographique (HMAC) en cas d'événements de vie (Créations, Mises à jour, Activations).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/webhooks` | Consultation paginée. | webhooks.view | -- |
| `POST` | `/api/v1/webhooks` | Déclare la route distante, la clé secrète partagée, et la collection de mots clés d'événements déclencheurs désirés. | webhooks.create | -- |
| `PUT` | `/api/v1/webhooks/{id}` | Sert de levier d'interruption temporaire pour geler l'abonnement du webhook aux événements (Pause/Actif). | webhooks.update | -- |
| `DELETE` | `/api/v1/webhooks/{id}` | Destruction de la passerelle de communication événementielle (Event Dispatcher). | webhooks.delete | -- |
| `POST` | `/api/v1/webhooks/{id}/test` | Un 'Ping' formel qui simule une attaque de webhook factice pour vous garantir l'ouverture réseau des pares-feux de vos serveurs de réception clients. | webhooks.update | -- |

#### Create Webhook

<!-- POST /webhooks — Request -->
```json
{
  "url": "https://api.example.com/webhooks/scripe",
  "secret": "whsec_a1b2c3d4e5f6...",
  "events": [
    "admin.created",
    "admin.updated",
    "admin.deleted",
    "user.registered",
    "tenant.settings_changed"
  ],
  "isActive": true,
  "description": "Sync admin changes to external system"
}
```

#### Webhook Payload

<!-- Webhook Delivery Payload -->
```json
// POST to subscriber URL
{
  "id": "event-uuid",
  "type": "admin.created",
  "timestamp": "2026-02-20T15:30:00Z",
  "tenantId": "tenant-uuid",
  "data": {
    "adminId": "admin-uuid",
    "email": "new-admin@acme.com",
    "firstName": "John",
    "role": "Manager"
  },
  "signature": "sha256=abc123..."
}

// Headers:
// X-Webhook-Signature: sha256=HMAC(secret, body)
// X-Webhook-Id: event-uuid
// X-Webhook-Retry: 0
```

| Event Type | Trigger | Data Fields |
| --- | --- | --- |
| admin.created | New admin registered | adminId, email, role, tenantId |
| admin.updated | Admin profile changed | adminId, changedFields |
| admin.deleted | Admin soft-deleted | adminId, deletedBy |
| admin.blocked | Admin account blocked | adminId, blockedBy, reason |
| user.registered | New user registration | userId, email, tenantId |
| user.verified | Email/phone verified | userId, verificationType |
| tenant.created | New tenant created | tenantId, name, parentId |
| tenant.settings_changed | Tenant settings updated | tenantId, changedSettings |
| role.permissions_changed | Role permissions modified | roleId, addedPerms, removedPerms |
| security.login_failed | Failed login attempt | email, ip, attempts |
| security.account_locked | Account locked out | userId, lockoutEnd |

## Le Hub Central d'E-mail

Plateforme robuste intégrée au serveur avec rétentions, annulations programmées, sondages d'échec d'envoi et file d'attente (Queue) robuste.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/emails` | Exploration des journaux : renvoie les rapports et compte-rendu SMTP (ex: Erreurs 500, Adresses Introuvables, Blocage Anti-Spam). | emails.view | -- |
| `POST` | `/api/v1/emails/send` | Remplissage instantané d'un modèle (Template) et injection dans la pile d'exécution d'envoi en une étape d'API. | emails.send | -- |
| `POST` | `/api/v1/emails/send-bulk` | Envoie d'alertes groupées ; un array JSON d'e-mails cible une même matrice de gabarit pour générer une émission (Broadcast) massive sans ralentissement. | emails.send | -- |
| `DELETE` | `/api/v1/emails/{id}/cancel` | Mécanisme de sauvetage qui peut attraper et anéantir un job e-mail encore en file d'attente (Pending) de la base de données avant sa phase de tir (Dispatch). | emails.send | -- |
| `POST` | `/api/v1/emails/{id}/resend` | Commande de forçage qui attrape le rapport de crash et réintroduit l'envoi vers le moteur SMTP de façon impérative. | emails.send | -- |
| `GET` | `/api/v1/emails/stats` | Exploitation du log : crée des statistiques mathématiques (Échecs, Réussites, Taux d'Attente). | emails.view | -- |
| `GET` | `/api/v1/emails/search-recipients` | Point d'accroche pour les champs Autocomplete du Frontend permettant aux administrateurs de ne pas avoir à écrire de mémoire un contact. | emails.send | -- |

#### Send Email

<!-- POST /emails/send — Request -->
```json
{
  "to": "user@example.com",
  "subject": "Welcome to SCRIPE",
  "templateId": "template-uuid",
  "variables": {
    "name": "Alice Johnson",
    "companyName": "Acme Corp",
    "activationUrl": "https://admin.scripe.dev/activate?token=..."
  },
  "priority": "high",
  "scheduledAt": null
}
```

#### Send Bulk

<!-- POST /emails/send-bulk — Request -->
```json
{
  "templateId": "template-uuid",
  "recipients": [
    {
      "email": "user1@example.com",
      "variables": { "name": "User 1" }
    },
    {
      "email": "user2@example.com",
      "variables": { "name": "User 2" }
    }
  ],
  "filter": {
    "roleId": "role-uuid",
    "isActive": true
  }
}
```

## Éditeur Logique de Gabarit (Scriban Templates)

Fini les chaînes de caractères brutes d'e-mails : conception de textes ou HTML structurés dotés du moteur de rendu Liquid / Scriban (variables, boucles intégrées de remplacement).

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/message-templates` | Recueil central des gabarits du logiciel. | templates.view | -- |
| `GET` | `/api/v1/message-templates/{id}` | Ouvrir les codes et variables sources. | templates.view | -- |
| `POST` | `/api/v1/message-templates` | Saisie d'un nouveau code formel ou d'un rendu brut pour les avertissements d'applications. | templates.create | -- |
| `PUT` | `/api/v1/message-templates/{id}` | Modification orthographique, textuelle et codage HTML du corps (Body). | templates.update | -- |
| `DELETE` | `/api/v1/message-templates/{id}` | Retrait et nettoyage. | templates.delete | -- |
| `POST` | `/api/v1/message-templates/{id}/preview` | Mécanisme de sécurité visuelle où l'API génère un modèle falsifié en remplaçant la variable de l'utilisateur par de faux noms afin de vous permettre de visualiser le rendu visuel exact du modèle en mode web Frontend. | templates.view | -- |
| `POST` | `/api/v1/message-templates/{id}/render` | Machine d'export qui transforme la chaîne Scriban en sortie HTML absolue et pure et qui dissocie automatiquement la version Fallback texte brut pour la conformité e-mail antispam. | templates.view | -- |

<!-- Message Template Example -->
```json
{
  "id": "template-uuid",
  "name": "welcome-admin",
  "subject": "Welcome to {{companyName}}!",
  "bodyHtml": "<h1>Hello {{name}}</h1><p>Welcome to {{companyName}}...</p>",
  "bodyText": "Hello {{name}}, Welcome to {{companyName}}...",
  "engine": "scriban",
  "variables": ["name", "companyName", "activationUrl"],
  "category": "onboarding",
  "isActive": true
}
// Template engine: Scriban (Liquid-compatible)
// Variables use {{variableName}} syntax
```

## Hub de Notifications In-App (Socket Push)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/notifications` | Historique et paginations des messages non gérés du panneau supérieur déroulant (Drawer). | Bearer Token | -- |
| `GET` | `/api/v1/notifications/unread-count` | Endpoint rapide qui renvoie le simple nombre atomique (Integer) pour peindre le point rouge (Badge) sur la clochette d'interface utilisateur en moins d'une fraction de seconde. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/{id}/read` | Évite l'entassement des messages d'alerte avec une mise à jour d'état de vue. | Bearer Token | -- |
| `PUT` | `/api/v1/notifications/read-all` | Opération destructive qui transforme l'ensemble du compteur à zéro (0) d'une seule rafale SQL sans avoir à renvoyer chaque identifiant de message depuis l'UI React. | Bearer Token | -- |
| `DELETE` | `/api/v1/notifications/{id}` | Annihilation pure du message depuis le visuel de la table SQL. | Bearer Token | -- |
| `GET` | `/api/v1/notifications/search-targets` | Recherche sur les UID de tous les administrateurs / employés / contacts pour permettre le tir de notifications personnalisées à une entité externe ou distante de votre compagnie. | notifications.send | -- |

> [!TIP]
> Les requêtes de type 'Notification' n'attendent pas la fin de la demande : elles sont diffusées sur le flux asynchrone WebSocket (SignalR). Par conséquent, si le bénéficiaire a sa fenêtre Web ouverte, l'alerte surgit organiquement sans devoir exécuter des rafraîchissements continus de pages (Polling).

---

## See Also

- [API du Système, Entorno, Santé et Fichiers](../../technical-docs/05-api-reference)
- [Audit et Conformité](../../technical-docs/04-security)
- [API de Gestion des Administrateurs](../../technical-docs/05-api-reference)

