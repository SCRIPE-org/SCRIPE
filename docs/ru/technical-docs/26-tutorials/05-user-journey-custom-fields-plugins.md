# Расширение SCRIPE: Настраиваемые Поля и Плагины

Руководство по расширению сущностей дополнительными EAV-полями и установке плагинов из маркетплейса.

Адаптируйте платформу без доработки исходного кода, используя настраиваемые поля и проверенные модули расширений.

> [!TIP]
> **Расширение без Простоев**
> 
> Новые поля сразу становятся доступны в пользовательском интерфейсе и API без перезагрузки и миграций БД.

## Шаг 1: Определение Групп Полей и Типов Данных

Добавляйте текстовые, числовые, датовые поля и справочники к заказам, броням и клиентам.

<!-- Custom Field Definition (POST /api/v1/custom-fields/definitions) -->
```json
{
  "targetEntity": "Venue.Reservation",
  "name": "EmergencyContactPhone",
  "labelKey": "custom.reservation.emergencyPhone",
  "valueType": "Text",
  "isRequired": true,
  "isEncrypted": true,
  "validationRegex": "^\\+?[1-9]\\d{1,14}$",
  "fieldGroupId": "fg_safety_protocol"
}
```

## Шаг 2: Валидация и Шифрование AES-256

Задавайте регулярные выражения, флаги обязательности и защищайте конфиденциальные поля шифрованием.

## Шаг 3: Поиск и Установка Плагинов

Изучайте каталог маркетплейса, проверяйте права доступа и устанавливайте плагины в один клик.

## Шаг 4: Интеграция через Вебхуки

Подключайте внешние системы, подписываясь на события реального времени с HMAC-проверкой подлинности.

<!-- Node.js Webhook Receiver (HMAC-SHA256 Verification) -->
```typescript
import crypto from "crypto";

export function verifyScripeWebhook(
  rawBody: string,
  signatureHeader: string,
  signingSecret: string
): boolean {
  const computedHash = crypto
    .createHmac("sha256", signingSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(computedHash, "utf8"),
    Buffer.from(signatureHeader, "utf8")
  );
}
```

---

## See Also

- [Модуль пользовательских полей](../../modules/custom-fields/custom-fields-overview)
- [Обзор системы плагинов](../../modules/plugins/plugins-overview)
- [Система Webhook](../../technical-docs/14-module-integrations)

