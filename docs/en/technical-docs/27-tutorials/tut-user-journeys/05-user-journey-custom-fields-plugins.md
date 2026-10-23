# Custom Fields & Plugins Journey

Comprehensive tutorial on extending platform entities with dynamic encrypted custom fields and registering sandbox plugins.

Learn how to dynamically alter data models at runtime with zero database downtime and package modular plugin extensions.

> [!TIP]
> **Schema Safety Guard**
> 
> Dynamic custom field values are stored in encrypted JSON documents with JSON Schema schema validation.

## Step 1: Defining Custom Field Metadata

Create custom field definitions with data types, validation rules, encryption flags, and tenant visibility.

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

## Step 2: Entity Schema Extension & Dynamic Form Rendering

Bind custom attributes to core entities like Venue or Booking, auto-rendering interactive UI inputs in Studio.

## Step 3: Plugin Architecture & Sandbox Registration

Author standalone plugin packages exposing extension points, UI widgets, and AstraFlow event hooks.

## Step 4: Lifecycle Hooks & Secure WebAssembly Execution

Execute plugin business logic safely in an isolated WebAssembly sandbox with restricted system capabilities.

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

- [Custom Fields Module](../../modules/custom-fields/custom-fields-overview)
- [Plugin System Overview](../../modules/plugins/plugins-overview)
- [Webhook System](../../technical-docs/14-module-integrations)

