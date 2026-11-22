# Сценарий настраиваемых полей и плагинов

Полное руководство по расширению сущностей платформы динамическими зашифрованными полями и регистрации плагинов в песочнице.

Узнайте, как динамически изменять модели данных во время выполнения без простоя базы данных и упаковывать плагины.

> [!TIP]
> **Защита целостности схемы**
> 
> Значения динамических пользовательских полей хранятся в зашифрованных JSON-документах с валидацией JSON Schema.

## Шаг 1: Определение метаданных настраиваемых полей

Создавайте определения полей с типами данных, правилами валидации, флагами шифрования и видимостью для арендаторов.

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

## Шаг 2: Расширение схемы сущностей и динамический рендеринг форм

Привязывайте пользовательские атрибуты к базовым сущностям, таким как Площадка или Бронирование, с автогенерацией в Studio.

## Шаг 3: Архитектура плагинов и регистрация в песочнице

Создавайте изолированные пакеты плагинов, предоставляющие точки расширения, виджеты интерфейса и хуки AstraFlow.

## Шаг 4: Хуки жизненного цикла и безопасное исполнение в WebAssembly

Безопасно выполняйте бизнес-логику плагинов в изолированной песочнице WebAssembly с ограниченными системными правами.

<!-- Node.js Webhook Receiver (HMAC-SHA256 Verification) -->
```typescript
import crypto from "crypto";

/**
 * Documentation for verifyScripeWebhook
 */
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

