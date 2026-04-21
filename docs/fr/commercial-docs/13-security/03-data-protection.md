# Protection des Données & Confidentialité

Sauvegardes cryptographiques, stratégies de chiffrement au repos et contrôles de confidentialité complets.

La protection des données des utilisateurs est primordiale. NEXORA emploie des stratégies de défense en profondeur, utilisant une cryptographie de qualité militaire et des barrières logiques pour garantir que l'accès non autorisé aux données est mathématiquement impossible.

## Architecture de Chiffrement de Bout en Bout

| Layer | Type | Implementation |
| --- | --- | --- |
| Transport | TLS 1.3 | All API requests encrypted in transit |
| At Rest | AES-256 | Database TDE (transparent data encryption) |
| Field Level | AES-256-CBC | Sensitive fields encrypted individually |
| ID Parameters | AES encryption | All entity IDs encrypted in URLs |
| Tokens | RS256 | JWT tokens with asymmetric signing |
| Passwords | Bcrypt | One-way hashing with configurable work factor |

## Projection Stricte des Données

Arrêtez la sur-récupération de données (over-fetching). Notre mappage de projection dynamique garantit que les API interrogent et sérialisent uniquement les colonnes exactes demandées par le frontend, empêchant l'exposition accidentelle de champs backend sensibles tels que les hachages de mots de passe ou les données salariales.

<!-- Field Projection Configuration -->
```json
{
  "role": "HR_Viewer",
  "projections": {
    "Employee": {
      "hidden": ["salary", "ssn", "bankAccount", "medicalInfo"],
      "masked": ["phone", "email"],
      "readOnly": ["department", "position"]
    }
  }
}

// API Response for HR_Viewer role:
{
  "name": "John Doe",
  "department": "Engineering",
  "phone": "***-***-4567",     // Masked
  "email": "j***@company.com"  // Masked
  // salary, ssn, bankAccount, medicalInfo → not present
}
```

## Défense CSRF Impénétrable

Stoppez net les failles inter-origines. Tous les points de terminaison d'API mutables nécessitent des jetons anti-falsification cryptographiques. En liant automatiquement les assertions CSRF au JWT de l'utilisateur et à des cookies SameSite sécurisés, NEXORA élimine complètement les vecteurs de falsification de requêtes intersites.

## Prévention des Attaques par Rejeu

En appliquant une validation stricte du nonce JWT, de l'expiration du jeton et des horodatages signés cryptographiquement, notre passerelle API rejette automatiquement les charges utiles de requêtes interceptées ou dupliquées.

<!-- Anti-Replay Protection Flow -->
```text
Client                         Server
  │                               │
  │  Generate Nonce + Timestamp   │
  │  ──────────────────────────>  │
  │                               │  1. Check timestamp within window
  │                               │  2. Check nonce not seen before
  │                               │  3. Store nonce in sliding window
  │                               │  4. Process request
  │  <──────────────────────────  │
  │         Response              │
  │                               │
  │  Replay same request          │
  │  ──────────────────────────>  │
  │                               │  ✗ Nonce already used → 409 Conflict
  │  <──────────────────────────  │
  │     409 Conflict              │
```

## Génération d'ID Opaques

Nous utilisons des UUID (v7) robustes et séquentiels ainsi que des Hashids pour empêcher que des entiers séquentiels facilement devinables n'exposent la vélocité de l'entreprise. Les ID d'objets sont intrinsèquement obscurs et découplés de l'identité physique de la base de données.

| Aspect | Without ID Encryption | With ID Encryption |
| --- | --- | --- |
| URL example | /api/users/42 | /api/users/aGVsbG8gd29ybGQ= |
| Parameter tampering | Easy: change 42 to 43 | Impossible: encrypted |
| Data enumeration | Trivial: iterate 1, 2, 3... | Prevented: non-sequential |
| Information leakage | Reveals total record count | No count information |

---

## See Also

- [Posture de Sécurité Zero-Trust](../../commercial-docs/13-security)
- [Sécurité du Périmètre & de l'Infrastructure](../../commercial-docs/13-security)

