# Extensión de SCRIPE: Campos Personalizados y Plugins

Ampliación de esquemas con campos EAV personalizados e instalación de plugins aislados del marketplace.

Personalice su plataforma sin modificar código backend utilizando campos EAV e instalando extensiones del marketplace.

> [!TIP]
> **Extensibilidad sin Interrupciones**
> 
> Los cambios en los campos personalizados entran en vigor de inmediato en la interfaz y la API sin migraciones.

## Paso 1: Grupos de Campos y Tipos de Datos

Agregue campos de texto, números, fechas o listas de selección a reservas y perfiles.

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

## Paso 2: Validación y Cifrado AES-256

Configure validaciones regex, obligatoriedad y cifre campos sensibles para máxima confidencialidad.

## Paso 3: Descubrimiento e Instalación de Plugins

Explore el catálogo de plugins, audite permisos de seguridad e instale extensiones con un clic.

## Paso 4: Integración con Webhooks y Eventos

Conecte aplicaciones externas suscribiéndose a eventos en tiempo real con verificación de firma HMAC.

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

- [Módulo de Campos Personalizados](../../modules/custom-fields/custom-fields-overview)
- [Visión General del Sistema de Plugins](../../modules/plugins/plugins-overview)
- [Sistema de Webhooks](../../technical-docs/14-module-integrations)

