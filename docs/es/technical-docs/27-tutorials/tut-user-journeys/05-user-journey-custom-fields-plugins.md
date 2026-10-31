# Viaje de Campos Personalizados y Plugins

Tutorial completo sobre cómo extender entidades de la plataforma con campos personalizados cifrados y registrar plugins en sandbox.

Aprenda a modificar modelos de datos dinámicamente en tiempo de ejecución sin tiempo de inactividad de base de datos.

> [!TIP]
> **Seguridad e integridad de esquemas**
> 
> Los valores de campos personalizados dinámicos se almacenan en documentos JSON cifrados con validación JSON Schema.

## Paso 1: Definición de metadatos de campos personalizados

Cree definiciones de campos con tipos de datos, reglas de validación, marcas de cifrado y visibilidad por inquilino.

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

## Paso 2: Extensión de esquema y renderizado dinámico de formularios

Vincule atributos personalizados a entidades principales como Sedes o Reservas con renderizado automático en Studio.

## Paso 3: Arquitectura de plugins y registro en sandbox

Desarrolle paquetes de plugins independientes que expongan puntos de extensión, widgets de interfaz y eventos AstraFlow.

## Paso 4: Hooks de ciclo de vida y ejecución segura en WebAssembly

Ejecute lógica de negocio de plugins de forma segura en un entorno aislado WebAssembly con permisos restringidos.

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

- [Módulo de Campos Personalizados](../../modules/custom-fields/custom-fields-overview)
- [Visión General del Sistema de Plugins](../../modules/plugins/plugins-overview)
- [Sistema de Webhooks](../../technical-docs/14-module-integrations)

