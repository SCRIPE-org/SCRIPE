# SCRIPE erweitern: Benutzerdefinierte Felder & Plugins

Erweiterung von Entitätsschemata mit benutzerdefinierten Feldern und Installation sandboxed Marktplatz-Plugins.

Passen Sie Ihre Plattform ohne Codeänderungen durch EAV-Felder und verifizierte Marktplatz-Plugins an.

> [!TIP]
> **Erweiterbarkeit ohne Ausfallzeit**
> 
> Feldanpassungen werden sofort in UI und API wirksam, ohne dass Datenbankschemata migriert werden müssen.

## Schritt 1: Feldgruppen & Datentypen definieren

Fügen Sie Text-, Zahlen-, Datums- oder Auswahllisten zu Buchungen und Personenprofilen hinzu.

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

## Schritt 2: Validierung & AES-256-Verschlüsselung

Konfigurieren Sie Regex-Prüfungen, Pflichtfelder und schützen Sie sensible Werte durch Verschlüsselung.

## Schritt 3: Plugins im Marktplatz entdecken & installieren

Durchsuchen Sie das Verzeichnis, prüfen Sie Sicherheitsberechtigungen und installieren Sie Erweiterungen per Klick.

## Schritt 4: Webhook-Integration & Event-Abonnements

Integrieren Sie externe Systeme durch Echtzeit-Webhooks mit kryptografischer HMAC-Prüfung.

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

- [Modul für benutzerdefinierte Felder](../../modules/custom-fields/custom-fields-overview)
- [Plugin-System Übersicht](../../modules/plugins/plugins-overview)
- [Webhook-System](../../technical-docs/14-module-integrations)

