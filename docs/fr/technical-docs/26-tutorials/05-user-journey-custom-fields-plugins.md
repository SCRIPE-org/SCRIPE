# Étendre SCRIPE : Champs Personnalisés & Plugins

Extension des schémas d'entités avec des champs EAV et installation d'extensions isolées du marketplace.

Personnalisez la plateforme sans modifier le code source grâce au moteur de champs EAV et aux extensions certifiées.

> [!TIP]
> **Extensibilité Sans Interruption**
> 
> Les modifications de champs s'appliquent instantanément sur l'UI et les API sans migration de base de données.

## Étape 1 : Groupes de Champs & Types de Données

Associez des champs texte, numériques, dates ou sélecteurs aux réservations et fiches clients.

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

## Étape 2 : Validation & Chiffrement AES-256

Configurez expressions régulières, champs obligatoires et chiffrez les données sensibles au niveau champ.

## Étape 3 : Découverte & Installation de Plugins

Parcourez le catalogue d'extensions, vérifiez les autorisations de sécurité et installez en un clic.

## Étape 4 : Intégration Webhooks & Événements

Interconnectez vos applications externes en souscrivant aux événements temps réel vérifiés par signature HMAC.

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

- [Module des Champs Personnalisés](../../modules/custom-fields/custom-fields-overview)
- [Vue d'Ensemble du Système de Plugins](../../modules/plugins/plugins-overview)
- [Système de Webhooks](../../technical-docs/14-module-integrations)

