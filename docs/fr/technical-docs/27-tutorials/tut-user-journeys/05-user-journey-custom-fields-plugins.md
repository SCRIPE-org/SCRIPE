# Parcours Champs Personnalisés & Plugins

Tutoriel complet sur l'extension des entités de la plateforme par champs personnalisés chiffrés et enregistrement de plugins en bac à sable.

Apprenez à modifier dynamiquement les modèles de données à l'exécution sans interruption de base de données.

> [!TIP]
> **Garantie de sécurité du schéma**
> 
> Les valeurs des champs personnalisés dynamiques sont stockées dans des documents JSON chiffrés validés par JSON Schema.

## Étape 1 : Définition des métadonnées de champs personnalisés

Créez des définitions de champs avec types de données, règles de validation, indicateurs de chiffrement et visibilité locataire.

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

## Étape 2 : Extension de schéma et rendu dynamique de formulaires

Liez des attributs personnalisés aux entités principales comme Lieu ou Réservation avec génération automatique dans Studio.

## Étape 3 : Architecture de plugins et enregistrement en sandbox

Concevez des packages de plugins autonomes exposant points d'extension, widgets d'interface et hooks d'événements AstraFlow.

## Étape 4 : Hooks de cycle de vie et exécution WebAssembly sécurisée

Exécutez la logique métier des plugins en toute sécurité dans un bac à sable WebAssembly isolé avec permissions restreintes.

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

- [Module des Champs Personnalisés](../../modules/custom-fields/custom-fields-overview)
- [Vue d'Ensemble du Système de Plugins](../../modules/plugins/plugins-overview)
- [Système de Webhooks](../../technical-docs/14-module-integrations)

