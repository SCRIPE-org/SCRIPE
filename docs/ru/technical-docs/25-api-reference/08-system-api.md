# Системное API (Global & Dashboard)

Аналитика дашборда, динамические меню, корзина, загрузка файлов и метрики работоспособности (Health Checks).

Платформенные операции центрального ядра системы SCRIPE.

## Аналитика Дашборда (KPIs)

Предоставляет метрики и графики в реальном времени с автоматической фильтрацией по тенанту администратора.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/summary` | KPI-сводка (счетчики администраторов, пользователей, логинов и хранилища). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/login-activity` | График активности входов во времени (успешные vs неудачные). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/recent-changes` | Последние изменения в системе (события аудита). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/event-distribution` | Распределение типов событий аудита (для круговых диаграмм/Pie chart). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/security-events` | Оповещения о безопасности (брутфорс атаки, заблокированные аккаунты). | dashboard.view | -- |
| `GET` | `/api/v1/dashboard/top-blocked-ips` | Рейтинг наиболее часто блокируемых IP-адресов. | dashboard.view | -- |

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

## Экспорт дашборда

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/dashboard/export/overview` | Экспорт KPI-сводки в форматы CSV/Excel/PDF. | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/analytics` | Экспорт аналитики (включает графики в формате PDF). | dashboard.export | -- |
| `GET` | `/api/v1/dashboard/export/security` | Экспорт инцидентов безопасности для compliance-отчетов. | dashboard.export | -- |

| Parameter | Values | Description |
| --- | --- | --- |
| format | csv, excel, pdf | Export file format |
| period | 7d, 30d, 90d, 1y | Date range for data |
| includeCharts | true/false | Include chart images (PDF only) |

## Управление меню (Sidebar Navigation)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/menus` | Вывод всей структуры меню (дерево). | menus.view | -- |
| `GET` | `/api/v1/menus/my-menu` | Вывод персонализированного меню текущего администратора (с учетом прав и видимости роли). | Bearer Token | -- |
| `POST` | `/api/v1/menus` | Создание нового пункта меню (без необходимости перекомпиляции фронтенда). | menus.create | -- |
| `PUT` | `/api/v1/menus/{id}` | Обновление названия, иконки или пути (URL). | menus.update | -- |
| `DELETE` | `/api/v1/menus/{id}` | Удаление пункта меню и всех его дочерних элементов. | menus.delete | -- |
| `PUT` | `/api/v1/menus/reorder` | Изменение порядка пунктов меню (на основе массивов от Drag-and-Drop из UI). | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/role-visibility` | Настройка видимости пункта меню для определенных ролей. | menus.update | -- |
| `PUT` | `/api/v1/menus/{id}/tenant-override` | Переопределение (Override) названия пункта меню для конкретного тенанта. | menus.update | -- |
| `GET` | `/api/v1/menus/my-overrides` | Получение всех активных переопределений для тенанта. | Bearer Token | -- |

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

## Корзина (Мягкое удаление)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/recycle-bin` | Список удаленных записей с датой и возможностью восстановления. | recyclebin.view | -- |
| `POST` | `/api/v1/recycle-bin/{id}/restore` | Восстановление мягко удаленной сущности (возврат в активное состояние). | recyclebin.restore | -- |
| `DELETE` | `/api/v1/recycle-bin/{id}` | Перманентное уничтожение сущности (необратимая очистка БД / hard delete). | recyclebin.purge | -- |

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

## Управление файлами (File Management)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/files/upload` | Загрузка файла. Возвращает URL доступа и метаданные. | Bearer Token | -- |
| `GET` | `/api/v1/files/{id}` | Скачивание или потоковая передача (Stream) файла по ID. | Bearer Token | -- |
| `DELETE` | `/api/v1/files/{id}` | Удаление загруженного файла из хранилища (S3 / Local / Azure). | files.delete | -- |

| Constraint | Value |
| --- | --- |
| Max file size | 10 MB (configurable) |
| Max image dimensions | 4096 x 4096 px |
| Allowed image types | jpg, jpeg, png, gif, webp, svg |
| Allowed document types | pdf, doc, docx, xls, xlsx, csv |
| Avatar max size | 2 MB |
| Tenant logo max size | 5 MB |
| Storage providers | Local, Azure Blob, AWS S3, MinIO |

## Глобальные системные настройки

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/settings` | Получение глобальных настроек платформы (Email SMTP конфигурация, глобальная безопасность). | settings.view | -- |
| `PUT` | `/api/v1/settings` | Обновление настроек платформы (применяются мгновенно без перезапуска). | settings.update | -- |
| `POST` | `/api/v1/settings/reset` | Сброс всех настроек до заводских значений по умолчанию. | settings.update | -- |

## Диагностические Пробы и Проверка Здоровья Системы

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/health` | Проверка работоспособности сервиса, возвращающая текущий статус системы и метку времени. | None | -- |
| `GET` | `/health/ready` | Эндпоинт проверки работоспособности (Health Check / Readiness probe). Проверяет доступность базы данных, кэша Redis, Blob-хранилища и Hangfire. | None | -- |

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

- [API управления администраторами](../../technical-docs/25-api-reference)
- [Аудит и комплаенс (Compliance)](../../technical-docs/22-security)
- [API Webhook, Email и Уведомлений](../../technical-docs/25-api-reference)

