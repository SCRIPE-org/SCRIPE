# Профили Регулирования

Настройка профилей законодательства о защите данных (GDPR, CCPA, LGPD, PDPA): сроки обработки DSR, периоды хранения и версии согласий.

Профили регулирования являются основой модуля комплаенса SCRIPE, автоматизируя юридические сроки исполнения запросов субъектов данных.

## Что такое Профиль Регулирования?

Каждый профиль устанавливает предельные сроки ответов на DSR, периоды хранения PII и активные версии правовых документов.

## Сущность RegulationProfile

Каждая запись фиксирует набор параметров для исполнения конкретного нормативного регламента.

| Field | Type | Description |
| --- | --- | --- |
| Code | string (max 20) | Short code identifier, e.g. "GDPR", "CCPA", "LGPD", "PDPA". |
| Name | string (max 200) | Full regulation name, e.g. "General Data Protection Regulation". |
| Jurisdiction | string? (max 50) | Region/country code, e.g. "EU", "US-CA", "BR", "TH". Null if global. |
| DsrDeadlineDays | int | Legal deadline for DSR response in days. Default 30 (GDPR). CCPA = 45. |
| DefaultRetentionJson | string? | JSON map of default retention periods per category (days). -1 = indefinite. e.g. {"UserProfile": 1095}. |
| ReferenceUrl | string? (max 500) | URL to the official regulation text or summary page shown in the compliance dashboard. |
| CurrentConsentVersion | string? (max 50) | Semantic version of the active consent text (e.g. "1.0", "2.1"). Changing this triggers re-consent for all active consents (GDPR Art. 7). |
| IsActive | bool | Whether this profile is available for tenants to select. Inactive profiles are hidden from the compliance UI. |

## Предустановленные Профили

Система развертывает ключевые мировые стандарты при установке; их можно корректировать через панель управления.

| Code | Name | Jurisdiction | DSR SLA |
| --- | --- | --- | --- |
| GDPR | General Data Protection Regulation | EU/EEA | 30 days |
| CCPA | California Consumer Privacy Act | US-CA | 45 days |
| LGPD | Lei Geral de Proteção de Dados | BR | 15 days |
| POPIA | Protection of Personal Information Act | ZA | 30 days |
| PDPA | Personal Data Protection Act | SG/TH | 30 days |

## Версионирование Согласий

Поле CurrentConsentVersion фиксирует версию политики; при ее обновлении система требует повторного согласия от всех пользователей.

> [!WARNING]
> Изменение CurrentConsentVersion аннулирует активные согласия пользователей; согласуйте операцию с юридической службой.

## Правила Хранения в JSON

DefaultRetentionJson задает базовые сроки хранения по категориям в днях; значение -1 означает бессрочное хранение.

<!-- DefaultRetentionJson example -->
```json
{
  "UserProfile": 1095,
  "AuditLogs": 1825,
  "LoginHistory": 365,
  "ConsentRecords": 2190,
  "DsrRequests": 2190,
  "TransactionLogs": 2555
}
```

Это поле служит ориентиром; фактически применяются персональные правила RetentionPolicy каждого тенанта.

## API-эндпоинты Комплаенса

API-эндпоинты для настройки и управления действующими регуляторными профилями платформы.

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliances/regulations` | Список всех действующих профилей регуляторных требований арендатора. | JWT | `compliance.view` |
| `GET` | `/api/v1/compliances/regulations/{id}` | Получение сведений и установленных законом сроков регуляторного профиля. | JWT | `compliance.view` |
| `POST` | `/api/v1/compliances/regulations` | Создание пользовательского профиля требований для конкретной юрисдикции. | JWT | `compliance.manage` |
| `PUT` | `/api/v1/compliances/regulations/{id}` | Обновление сроков реагирования и настроек уведомлений профиля. | JWT | `compliance.manage` |
| `DELETE` | `/api/v1/compliances/regulations/{id}` | Удаление или архивация пользовательского регуляторного профиля. | JWT | `compliance.manage` |

## Рекомендации по Комплаенсу

> [!TIP]
> Повышайте номер версии согласия при любых существенных правках для поддержания безупречной юридической чистоты.

---

## See Also

- [Модуль комплаенса](../../technical-docs/18-module-compliance)
- [Права субъектов данных (DSR)](../../technical-docs/18-module-compliance)
- [Управление согласием](../../technical-docs/18-module-compliance)
- [Политики хранения данных](../../technical-docs/18-module-compliance)

