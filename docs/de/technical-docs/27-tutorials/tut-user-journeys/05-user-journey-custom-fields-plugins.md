# Benutzerdefinierte Felder & Plugins Reise

Umfassendes Tutorial zur Erweiterung von Plattformentitäten mit dynamischen, verschlüsselten benutzerdefinierten Feldern und Registrierung von Sandbox-Plugins.

Erfahren Sie, wie Sie Datenmodelle zur Laufzeit ohne Datenbankausfallzeiten dynamisch ändern und modulare Plugin-Erweiterungen paketieren.

> [!TIP]
> **Schemasicherheitsschutz**
> 
> Dynamische Feldwerte werden in verschlüsselten JSON-Dokumenten mit JSON Schema-Validierung gespeichert.

## Schritt 1: Definition von benutzerdefinierten Feldmetadaten

Erstellen Sie benutzerdefinierte Felddefinitionen mit Datentypen, Validierungsregeln, Verschlüsselungs-Flags und Mandantensichtbarkeit.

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

## Schritt 2: Entitätsschemaerweiterung & dynamisches Formular-Rendering

Binden Sie benutzerdefinierte Attribute an Kernentitäten wie Spielort oder Buchung, mit automatischer UI-Generierung im Studio.

## Schritt 3: Plugin-Architektur & Sandbox-Registrierung

Erstellen Sie eigenständige Plugin-Pakete, die Erweiterungspunkte, UI-Widgets und AstraFlow-Ereignishooks bereitstellen.

## Schritt 4: Lebenszyklus-Hooks & sichere WebAssembly-Ausführung

Führen Sie Plugin-Geschäftslogik sicher in einer isolierten WebAssembly-Sandbox mit eingeschränkten Systemfunktionen aus.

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

- [Modul für benutzerdefinierte Felder](../../modules/custom-fields/custom-fields-overview)
- [Plugin-System Übersicht](../../modules/plugins/plugins-overview)
- [Webhook-System](../../technical-docs/14-module-integrations)

