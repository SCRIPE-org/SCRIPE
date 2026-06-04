# Обзор магазина

Обзор системы расширений и приложений SCRIPE.

Модуль Магазина приложений позволяет арендаторам находить, устанавливать и приобретать сторонние интеграции и расширения. Он также предоставляет портал для разработчиков для настройки профиля, отправки приложений, циклов проверки и обработки выплат.

> [!NOTE]
> **Изоляция арендаторов**
> 
> Хотя каталог приложений является общим, установки, конфигурации и покупки строго изолированы на уровне арендатора.

## Ключевые возможности

Движок магазина управляет каталогом, регистрацией разработчиков, отзывами и выплатами.

### ShoppingBag Каталог приложений

Ищите, просматривайте и фильтруйте интеграции в глобальном каталоге.

### Send Отправка приложений

Регистрация разработчиков, создание профилей и жизненный цикл заявок.

### CreditCard Доходы и выплаты

Определение цен, сессии оплаты и пакетная обработка выплат.

### Star Отзывы и рейтинги

Обратная связь от арендаторов, звездные рейтинги и ответы разработчиков.

## Архитектура подмодулей

Модуль Магазина состоит из нескольких подмодулей, взаимодействующих друг с другом и с системой прав доступа.

```mermaid
graph TD
    catalog["Списки приложений и каталог"]
    %% catalog: Управляет глобальными данными приложений, тегами и категориями.
    submissions["Жизненный цикл заявки"]
    %% submissions: Управляет тестированием в песочнице, версиями и изменениями статусов.
    financials["Финансовые расчеты"]
    %% financials: Рассчитывает комиссии платформы, балансы разработчиков и выплаты.
    reviews["Отзывы и рейтинги"]
    %% reviews: Обрабатывает отзывы пользователей, жалобы и ответы разработчиков.
    entitlements["Проверка прав доступа"]
    %% entitlements: Проверяет лимиты редакций и лицензии арендатора при установке.
    submissions -->|"Публикует одобренные приложения"| catalog
    catalog -->|"Обрабатывает платежи"| financials
    catalog -->|"Оценивает приложения"| reviews
    entitlements -->|"Проверяет квоты"| catalog
```

## Архитектура бэкенда

Магазин работает на базе выделенного DbContext и специфических сущностей.

<!-- MarketplaceDbContext.cs -->
<!-- highlight lines: 3, 9, 10, 14, 15 -->
```csharp
public class MarketplaceDbContext : DbContext
{
    public DbSet<AppListing> AppListings { get; set; }
    public DbSet<AppCategory> AppCategories { get; set; }
    public DbSet<AppCategoryMapping> AppCategoryMappings { get; set; }
    public DbSet<AppPricing> AppPricings { get; set; }
    public DbSet<AppPurchase> AppPurchases { get; set; }
    public DbSet<AppScreenshot> AppScreenshots { get; set; }
    public DbSet<AppSubmission> AppSubmissions { get; set; }
    public DbSet<AppReview> AppReviews { get; set; }
    public DbSet<AppReviewReply> AppReviewReplies { get; set; }
    public DbSet<AppReviewTask> AppReviewTasks { get; set; }
    public DbSet<AppInstallCount> AppInstallCounts { get; set; }
    public DbSet<DeveloperProfile> DeveloperProfiles { get; set; }
    public DbSet<DeveloperPayout> DeveloperPayouts { get; set; }
}
```

### Команды и запросы CQRS

Модуль использует стандартные команды и запросы для всех операций.

| Тип | Запрос AstraFlow | Описание операции |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | Регистрирует профиль разработчика с данными компании |
| Command | SubmitAppListingCommand | Отправляет приложение на проверку в песочнице |
| Command | PurchaseAppCommand | Инициирует оплату для платных интеграций |
| Command | SubmitAppReviewCommand | Отправляет оценку и комментарий к приложению |
| Query | GetAppCatalogQuery | Получает списки каталога с пагинацией и фильтрами |
| Query | GetAppDetailsQuery | Получает детальные данные и отзывы о приложении |
| Query | GetDeveloperEarningsQuery | Рассчитывает невыплаченные балансы и историю разработчика |

---

## See Also

- [Каталог приложений](../../technical-docs/09-modules/marketplace)
- [Отправка приложений](../../technical-docs/09-modules/marketplace)
- [Финансы магазина](../../technical-docs/09-modules/marketplace)
- [Фоновые задачи (Background Jobs)](../../technical-docs/07-infrastructure)

