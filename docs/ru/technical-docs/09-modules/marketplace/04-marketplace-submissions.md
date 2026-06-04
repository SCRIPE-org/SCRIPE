# Отправка приложений

Настройка профиля разработчика, создание карточек приложений и процесс проверки.

Сторонние разработчики могут регистрироваться, настраивать профили и отправлять приложения на проверку.

## Эндпоинты отправки

Управление разработчиками и отправкой контролируется контроллерами DeveloperProfileController и AppSubmissionController.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | Создать или обновить данные аккаунта разработчика | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | Создать новую заявку на приложение и загрузить файлы | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | Получить историю заявок вошедшего разработчика | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | Эндпоинт администратора для одобрения и публикации приложения | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | Эндпоинт администратора для отклонения заявки с комментариями | AdminOnly | `marketplace.listings.approve` |

## Жизненный цикл заявки

Все заявки проходят через защищенный пайплайн проверки.

### Step 1: Регистрация разработчика

Разработчик создает профиль, настраивает условия выплат и тестовые среды.

### Step 2: Создание карточки приложения

Разработчик указывает название, описание, цены, скриншоты и данные безопасности.

### Step 3: Проверка в песочнице

Администраторы SCRIPE тестируют интеграцию в безопасной песочнице для проверки безопасности.

### Step 4: Публикация в каталоге

После одобрения система публикует приложение в глобальном каталоге.

---

## See Also

- [Обзор магазина](../../technical-docs/09-modules/marketplace)
- [Каталог приложений](../../technical-docs/09-modules/marketplace)
- [Финансы магазина](../../technical-docs/09-modules/marketplace)

