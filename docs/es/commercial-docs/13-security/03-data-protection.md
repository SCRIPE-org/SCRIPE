# Protección de Datos y Privacidad

Salvaguardas criptográficas, estrategias de cifrado en reposo (at-rest) y controles de privacidad integrales.

Proteger los datos de los usuarios es primordial. NEXORA emplea estrategias de defensa en profundidad, utilizando criptografía de grado militar y barreras lógicas para garantizar que el acceso no autorizado a los datos sea matemáticamente imposible.

## Arquitectura de Cifrado de Extremo a Extremo

| Layer | Type | Implementation |
| --- | --- | --- |
| Transport | TLS 1.3 | All API requests encrypted in transit |
| At Rest | AES-256 | Database TDE (transparent data encryption) |
| Field Level | AES-256-CBC | Sensitive fields encrypted individually |
| ID Parameters | AES encryption | All entity IDs encrypted in URLs |
| Tokens | RS256 | JWT tokens with asymmetric signing |
| Passwords | Bcrypt | One-way hashing with configurable work factor |

## Proyección Estricta de Datos

Detenga el exceso de obtención de datos (over-fetching). Nuestro mapeo de proyección dinámica asegura que las APIs solo consulten y serialicen las columnas exactas solicitadas por el frontend, evitando la exposición accidental de campos sensibles del backend, como hashes de contraseñas o datos salariales.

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

## Defensa Impenetrable contra CSRF

Detenga en seco la fuga de información entre orígenes (cross-origin). Todos los endpoints de API mutables requieren tokens criptográficos contra la falsificación. Al vincular automáticamente las aserciones CSRF al JWT del usuario y a las cookies seguras de tipo SameSite, NEXORA elimina por completo los vectores de ataque de falsificación de peticiones entre sitios.

## Prevención de Ataques de Replay

Al imponer una estricta validación del nonce de JWT, la expiración de tokens y las marcas de tiempo firmadas criptográficamente, nuestra puerta de enlace API rechaza automáticamente las cargas de solicitudes interceptadas o duplicadas.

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

## Generación de IDs Opacas

Utilizamos UUIDs robustos y secuenciales (v7) junto con Hashids para evitar que los enteros secuenciales, fáciles de adivinar, expongan la velocidad del negocio. Las IDs de los objetos son intrínsecamente oscuras y están desacopladas de la identidad física en la base de datos.

| Aspect | Without ID Encryption | With ID Encryption |
| --- | --- | --- |
| URL example | /api/users/42 | /api/users/aGVsbG8gd29ybGQ= |
| Parameter tampering | Easy: change 42 to 43 | Impossible: encrypted |
| Data enumeration | Trivial: iterate 1, 2, 3... | Prevented: non-sequential |
| Information leakage | Reveals total record count | No count information |

---

## See Also

- [Postura de Seguridad Zero-Trust](../../commercial-docs/13-security)
- [Seguridad de Infraestructura y Perímetro](../../commercial-docs/13-security)

