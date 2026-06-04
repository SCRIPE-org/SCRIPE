# Каталог приложений

Поиск по каталогу приложений, категории, установка и оценки пользователей.

Подсистема каталога отображает активные приложения. Она поддерживает группировку по категориям, текстовый поиск, установку и отзывы.

## Эндпоинты каталога

Эндпоинты каталога управляются контроллерами AppCatalogController, AppCategoryController и AppReviewController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/marketplace/catalog` | Получить активный каталог с пагинацией, поиском и фильтрами | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/catalog/{id}` | Получить полные метаданные, цены, скриншоты и отзывы о приложении | AdminOnly | `marketplace.catalog.view` |
| `GET` | `/api/v1/marketplace/categories` | Список активных категорий для фильтрации каталога | AdminOnly | `marketplace.catalog.view` |
| `POST` | `/api/v1/marketplace/catalog/{id}/install` | Инициировать установку приложения и обновление прав доступа | AdminOnly | `marketplace.catalog.install` |
| `POST` | `/api/v1/marketplace/catalog/{id}/uninstall` | Инициировать удаление приложения и очистку зависимостей | AdminOnly | `marketplace.catalog.uninstall` |
| `POST` | `/api/v1/marketplace/catalog/{id}/reviews` | Добавить оценку и отзыв к приложению | AdminOnly | `marketplace.reviews.create` |
| `POST` | `/api/v1/marketplace/catalog/reviews/{reviewId}/reply` | Разрешить разработчикам отвечать на отзывы | AdminOnly | `marketplace.reviews.reply` |

## Процесс установки

Установка приложения следует многоэтапной процедуре проверки.

### Step 1: Контроль прав доступа

Система проверяет редакции подписки арендатора, чтобы подтвердить, разрешены ли кастомные интеграции.

### Step 2: Валидация оплаты

Если приложение платное, проверяется лицензия или пользователь перенаправляется на оплату перед активацией.

### Step 3: Активация у арендатора

Приложение помечается как активное для арендатора, запуская вебхуки для настройки окружения.

---

## See Also

- [Обзор магазина](../../technical-docs/09-modules/marketplace)
- [Отправка приложений](../../technical-docs/09-modules/marketplace)
- [Финансы магазина](../../technical-docs/09-modules/marketplace)

