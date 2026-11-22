# API du Système, Entorno, Santé et Fichiers

Le centre d'analyse du tableau de bord (Dashboard), les configurations globales matérielles, la barre de navigation logicielle et la poubelle à restauration temporelle.

Regroupe tout ce qui touche à l'essence de la machinerie et au squelette sur lequel s'exécutent les fonctions de métiers.

## Analytique et Graphiques Décisionnels (Dashboard)

Toutes les informations envoyées au Dashboard sont filtrées nativement par l'API pour qu'aucun administrateur de l'entreprise Enfant ne reçoive par mégarde les statistiques de ses voisins du logiciel.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/summary` | KPI (Indicateurs clés de performance) globaux condensés. Fournit des comptages bruts (Admins / Utilisation / Stockages) en un seul objet condensé. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/login-activity` | Fournit une série chronologique (Time series) pour peupler les bibliothèques graphiques des historiques de trafic / connexions échouées vs réussies. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/recent-changes` | Flux RSS dynamique (Activity Feed) des activités de mutations détectées par l'audit, afin que le dirigeant consulte le dynamisme de la plateforme dès la connexion. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/event-distribution` | Classification mathématique pure formatée pour être injectée dans des contrôles graphiques en secteur ou camemberts (Pie / Doughnut Chart). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/security-events` | Journal d'alertes restreint : montre le haut du tableau concernant les actions rouges d'attaques à la force brute, des mots de passe compromis et des verrouillages brutaux. | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/top-blocked-ips` | Classement (Top N) des adresses réseaux cibles repoussées par la fonction intégrée du limiteur de requêtes système (Rate Limiting HTTP). | dashboard.view | -- |

#### KPI Summary

<!-- GET /dashboard/summary — Response -->
```json
{
  "totalAdmins": 25,
  "activeAdmins": 22,
  "totalUsers": 1500,
  "activeUsers": 1340,
  "totalTenants": 8,
  "activeTenants": 7,
  "totalRoles": 12,
  "todayLogins": 45,
  "failedLoginsToday": 3,
  "storageUsedMB": 2400,
  "pendingNotifications": 12
}
```

#### Login Activity

<!-- GET /dashboard/login-activity?period=7d -->
```json
{
  "period": "7d",
  "data": [
    { "date": "2026-02-14", "successful": 42, "failed": 2 },
    { "date": "2026-02-15", "successful": 38, "failed": 0 },
    { "date": "2026-02-16", "successful": 55, "failed": 5 },
    { "date": "2026-02-17", "successful": 61, "failed": 1 },
    { "date": "2026-02-18", "successful": 44, "failed": 3 },
    { "date": "2026-02-19", "successful": 50, "failed": 2 },
    { "date": "2026-02-20", "successful": 33, "failed": 0 }
  ]
}
```

#### Security Events

<!-- GET /dashboard/security-events -->
```json
{
  "threats": 12,
  "failedLogins": 15,
  "blockedIPs": 3,
  "suspiciousActivities": 2,
  "events": [
    {
      "type": "brute_force_detected",
      "ip": "192.168.1.100",
      "attempts": 25,
      "timestamp": "2026-02-20T10:15:00Z"
    },
    {
      "type": "account_locked",
      "userId": "user-uuid",
      "email": "user@example.com",
      "timestamp": "2026-02-20T11:30:00Z"
    }
  ]
}
```

## Rapports Formels de l'Entreprise (Export)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/export/overview` | L'API crée sur son serveur le fichier (PDF, Excel, CSV) correspondant aux KPIs de l'écran avec une typographie formelle de direction. | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/analytics` | Rapport chiffré des détails analytiques, y compris la conversion d'images et tableaux des flux temporels (PDFs visuels). | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/security` | Émission formelle du registre d'attaques orientée pour les auditeurs cyber de conformité légale (Blue Teams). | dashboard.export | -- |

| Parameter | Values | Description |
| --- | --- | --- |
| format | csv, excel, pdf | Export file format |
| period | 7d, 30d, 90d, 1y | Date range for data |
| includeCharts | true/false | Include chart images (PDF only) |

## Contrôleur Dynamique de Barre de Navigation (Menus)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/menus` | Exploration complète de l'arborescence (référence circulaire Parents/Enfants) des menus. | menus.view | -- |
| `GET` | `/api/v1/menus/my-menu` | Requête exclusive (la plus utilisée par Next JS) : récupère uniquement la partie du squelette de navigation à laquelle mon JWT me donne accès (masquage par Permission et Rôle des URLs du panneau de gauche). | Bearer Token | -- |
| `POST` | `/api/v1/menus` | Permet l'ajout à chaud d'une nouvelle URL d'une nouvelle fonctionnalité sans compiler, ni redéployer NPM, tout en étant connectée instantanément aux groupes RBAC. | menus.create | -- |
| `PUT` | `/api/v1/menus/{id}` | Modifications légères (Renommer, Mettre à jour les bibliothèques d'Icônes, Changement de chemin). | menus.update | -- |
| `DELETE` | `/api/v1/menus/{id}` | Processus destructif global : si la fonction détruit le nœud parent (Ex: Paramètres), elle détruira également tous les sous-menus dépendants existants en dessous. | menus.delete | -- |
| `PUT` | `/api/v1/menus/reorder` | Endpoint massif recevant un tableau dynamique (Array) d'indices depuis l'interface Drag & Drop du Frontend et l'imprimant instantanément de manière ordonnée en base de données. | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/role-visibility` | Endpoint d'interconnexion liant tel Menu spécifique à l'affichage pour tel ou tel Rôle de travail (Visibilité). | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/tenant-override` | Force la substitution contextuelle : la société 'A' a le droit de renommer la navigation 'Produits' en 'Voitures' sur son compte personnel, ce qui enregistre une surcharge isolée de l'interface qui n'affectera jamais le reste des sociétés hébergées. | menus.update | -- |
| `GET` | `/api/v1/menus/my-overrides` | Fournit ces exceptions en liste condensée. | Bearer Token | -- |

<!-- GET /menus/my-menu — Personalized Menu Tree -->
```json
[
  {
    "id": "menu-1",
    "title": "Dashboard",
    "icon": "LayoutDashboard",
    "path": "/dashboard",
    "order": 1,
    "children": []
  },
  {
    "id": "menu-2",
    "title": "User Management",
    "icon": "Users",
    "path": null,
    "order": 2,
    "children": [
      { "id": "menu-3", "title": "Users", "path": "/users", "order": 1 },
      { "id": "menu-4", "title": "Roles", "path": "/roles", "order": 2 }
    ]
  }
]
```

## Garde-Fou Global : La Corbeille de Recyclage

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/recycle-bin` | Ajuste les requêtes EF Core à ignorer les filtres SQL pour fouiller dans les couches masquées (Tombstones/Ghosts) de la base de données qui détiennent la marque d'un effacement. | recyclebin.view | -- |
| `POST` | `/api/v1/recycle-bin/{id}/restore` | Processus magique révoquant le drapeau d'effacement en ramassant le nœud complet pour le relancer dans la zone visuelle sans laisser de séquelles. | recyclebin.restore | -- |
| `DELETE` | `/api/v1/recycle-bin/{id}` | Opération nucléaire : DELETE absolu au niveau de la table. Irréversible même pour le technicien de base de données, servant essentiellement à se plier aux obligations légales du respect du droit à l'effacement définitif. | recyclebin.purge | -- |

<!-- GET /recycle-bin — Deleted Items -->
```json
{
  "items": [
    {
      "id": "entity-uuid",
      "entityType": "Admin",
      "displayName": "John Doe (john@acme.com)",
      "deletedBy": "SuperAdmin",
      "deletedAt": "2026-02-19T14:30:00Z",
      "canRestore": true
    }
  ],
  "totalCount": 5
}
```

## API Fichiers : Uploader et Servir les Ressources

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/files/upload` | Traitement des requêtes POST de type Mutlipart/form-data. Intercepte le fichier, le vérifie, le redirige au sous-réseau (S3 Bucket / Azure / Local) et émet la nouvelle route externe et sécurisée au client frontal. | Bearer Token | -- |
| `GET` | `/api/v1/files/{id}` | Terminal d'expédition sécurisée téléchargeable ou de flux (Streaming) par ID vérifiable. | Bearer Token | -- |
| `DELETE` | `/api/v1/files/{id}` | Purger un fichier de la table SQL ainsi que l'interpellation du prestataire Cloud de le radier des disques durs à distance. | files.delete | -- |

| Constraint | Value |
| --- | --- |
| Max file size | 10 MB (configurable) |
| Max image dimensions | 4096 x 4096 px |
| Allowed image types | jpg, jpeg, png, gif, webp, svg |
| Allowed document types | pdf, doc, docx, xls, xlsx, csv |
| Avatar max size | 2 MB |
| Tenant logo max size | 5 MB |
| Storage providers | Local, Azure Blob, AWS S3, MinIO |

## Configurateurs de Variables Globales Applicatives

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/settings` | Le méga-document central lu à l'allumage comprenant tous les choix techniques du système (Fournisseurs de courriels, options multi-tenants générales, seuils, clés). | settings.view | -- |
| `PUT` | `/api/v1/settings` | Mise à jour transactionnelle du fichier d'application de base poussée en live sans nécessiter le redémarrage (Reboot) du Service / IIS Container. | settings.update | -- |
| `POST` | `/api/v1/settings/reset` | Recharge le fichier de paramètres depuis le code source originel pur pour annuler un dysfonctionnement humain fatal. | settings.update | -- |

## Sondes de Diagnostic et Santé du Système

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/health` | Sonde de disponibilité du service renvoyant l'état opérationnel et l'horodatage. | None | -- |
| `GET` | `/health/ready` | Probe (Sonde) Endpoint pour conteneurs Docker/Kubernetes de type /health/ready : effectue un Ping asynchrone profond à la base Redis, à Hangfire et la BD relationnelle. Si le cluster répond un 200 OK, la plateforme signale aux répartiteurs (Load Balancers) d'orchestration que les requêtes peuvent passer. | None | -- |

<!-- GET /health — Response -->
```json
{
  "status": "Healthy",
  "totalDuration": "00:00:00.1234567",
  "entries": {
    "database": { "status": "Healthy", "duration": "00:00:00.0521" },
    "cache": { "status": "Healthy", "duration": "00:00:00.0012" },
    "blob-storage": { "status": "Healthy", "duration": "00:00:00.0345" },
    "hangfire": { "status": "Healthy", "duration": "00:00:00.0089" }
  }
}
```

---

## See Also

- [API de Gestion des Administrateurs](../../technical-docs/26-api-reference)
- [Audit et Conformité](../../technical-docs/22-security)
- [API de Webhooks et de Messagerie Asynchrone](../../technical-docs/26-api-reference)

