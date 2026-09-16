# Поверхность RESTful API

Безупречная, полностью документированная поверхность RESTful API с динамической фильтрацией, пагинацией на основе курсора (cursor-based) и богатыми HATEOAS ответами.

Бэкенд — это не просто обертка над базой данных (database wrapper); это тщательно продуманная HTTP-поверхность. SCRIPE открывает безупречный RESTful API, который строго придерживается стандартных HTTP-методов (verbs), кодов состояния и конвенций гипермедиа.

## Строгая топология контроллеров

| Контроллер | Эндпоинты | Описание |
| --- | --- | --- |
| AuthController | 8 | Логин, регистрация, 2FA, сброс пароля, управление сессиями |
| UserController | 27 | CRUD, bulk-операции, enterprise-действия |
| RoleController | 12 | Управление ролями, назначение разрешений |
| TenantController | 10 | Жизненный цикл тенанта, настройки, активация |
| AuditController | 6 | Запросы логов аудита, экспорт, стриминг |
| NotificationController | 5 | Push-уведомления, отметить прочитанным, настройки (preferences) |
| FileController | 4 | Загрузка (Upload/Download), удаление, метаданные |
| TemplateController | 5 | CRUD email/message шаблонов, превью |
| MenuController | 6 | Динамическое управление меню, переопределения (overrides) |
| SettingsController | 4 | Системные настройки, настройки тенанта |
| DashboardController | 3 | Данные KPI, данные графиков (charts), саммари |
| WebhookController | 5 | Управление подписками, каталог событий (events) |
| RecycleBinController | 4 | Soft-удаленные элементы, восстановление, окончательная очистка (purge) |
| EditionsController | 11 | CRUD редакций, функции, версионирование, развертывание |
| FeaturesController | 5 | CRUD функций, типы значений, системные функции |
| SubscriptionsController | 12 | Назначение, апгрейд, даунгрейд, жизненный цикл, анализ последствий |
| TenantFeaturesController | 4 | Переопределения тэнантов, разрешенные функции |

## Стандартизированные предсказуемые Payload'ы

Больше никакого парсинга случайных строк с ошибками. Каждый ответ API — будь то успех или катастрофический сбой — обернут в нашу стандартизированную структуру Problem Details (паттерн `Result<T>`), гарантируя абсолютную предсказуемость для фронтенда и сторонних потребителей.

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

## Пагинация Cursor и Offset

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

## Строгая криптографическая авторизация

Абсолютно каждый контроллер по умолчанию заблокирован. SCRIPE использует надежную валидацию токенов JWT, требуя точных гранулярных разрешений и подтвержденных claims тенанта до того, как будет возвращен хотя бы один байт JSON.

<!-- Authentication Header -->
```text
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
X-Tenant-Id: 550e8400-e29b-41d4-a716-446655440000
```

## Интерактивные порталы OpenAPI

Мы генерируем подробную, глубоко аннотированную документацию Swagger (OpenAPI 3.0) напрямую из C#-кода во время выполнения (runtime). Разработчики могут интерактивно тестировать аутентифицированные payload'ы прямо из браузера в ту же секунду, когда система запускается.

- Автогенерируется из атрибутов контроллера и XML-документации
- Режим «Try-it-out» для тестирования эндпоинтов напрямую
- Поддержка JWT-аутентификации прямо в Swagger UI
- Документация схем запросов/ответов с примерами
- Сгруппировано по контроллерам для удобной навигации
- Доступно по адресу /swagger в режиме разработки (development mode)

---

## See Also

- [Высоконагруженная диспетчеризация Webhook'ов](../../commercial-docs/16-integration)
- [Дизайн и архитектура API](../../commercial-docs/15-developer)

