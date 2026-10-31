# Viaje de Reserva de Espacios

Recorrido exhaustivo por la configuración de sedes, bloqueo de franjas horarias en tiempo real y ciclo de vida de reservas.

Explore el flujo de trabajo completo de operaciones de instalaciones deportivas desde la creación de pistas hasta el registro de entrada.

> [!NOTE]
> **Guarda de concurrencia**
> 
> El bloqueo distribuido de Redis previene reservas duplicadas en intentos simultáneos de clientes.

## Paso 1: Configuración de campus e instalaciones

Defina campus deportivos, pabellones cubiertos, campos al aire libre, tipos de superficie y horarios de apertura.

<!-- Create Site (POST /api/v1/venue/sites) -->
```json
{
  "name": "Manhattan Sports Complex",
  "address": "450 W 33rd St, New York, NY 10001",
  "timeZone": "America/New_York",
  "latitude": 40.7535,
  "longitude": -73.9995
}
```

## Paso 2: Disponibilidad en tiempo real y bloqueo de franjas

Consulte horarios dinámicos de pistas y adquiera bloqueos distribuidos transitorios en las franjas seleccionadas.

<!-- Resource Hierarchy Visual Structure -->
```text
Manhattan Sports Complex (Site)
└── Building A: Indoor Arenas (Facility)
    ├── Basketball Court 1 (Schedulable Resource - Hardwood)
    │   ├── Half Court A (Sub-resource)
    │   └── Half Court B (Sub-resource)
    ├── Tennis Court East (Schedulable Resource - Clay)
    └── Padel Court North (Schedulable Resource - Panoramic Glass)
```

## Paso 3: Reserva del cliente y flujo de pago

Envíe detalles de la reserva, calcule precios dinámicos y cambie el estado de Pendiente a Reservado.

## Paso 4: Asignación de equipamiento y entrenadores

Adjunte material de alquiler, paquetes de iluminación y sesiones de entrenamiento a reservas activas.

## Paso 5: Registro mediante código QR y control de acceso

Genere pases QR cifrados y con límite de tiempo para verificación de tornos y entrada de usuarios.

<!-- Create Draft (POST /api/v1/Reservations) -->
```bash
curl -X POST http://localhost:5000/api/v1/Reservations \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "resourceId": "<encrypted-resource-id>",
    "customerPartyId": "<encrypted-party-id>",
    "requestedStartUtc": "2026-10-20T09:00:00Z",
    "requestedEndUtc": "2026-10-20T10:00:00Z",
    "quantity": 1,
    "idempotencyKey": "draft_intent_8f93a10c-2374-4b51"
  }'
```

<!-- Hold Acquisition (POST /api/v1/BookingHolds) -->
```bash
curl -X POST http://localhost:5000/api/v1/BookingHolds \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "reservationId": "<encrypted-reservation-id>",
    "idempotencyKey": "hold_intent_45ae79e1-65d1-447e"
  }'
```

<!-- Calculate Price Quote (reuse the same body and key on retry) -->
```bash
curl -X POST http://localhost:5000/api/v1/catalog-pricing/price-quotes/calculate \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "offeringId": "<encrypted-offering-id>",
    "schedulableResourceId": "<encrypted-resource-id>",
    "partyId": "<encrypted-party-id>",
    "quantity": 1,
    "requestedStartUtc": "2026-10-20T09:00:00Z",
    "requestedEndUtc": "2026-10-20T10:00:00Z",
    "currencyCode": "EGP",
    "expiresAtUtc": "2026-10-20T09:30:00Z",
    "idempotencyKey": "quote_intent_6198e7f8-52b2-4e73"
  }'
```

---

## See Also

- [Gestión de Instalaciones y Sedes Deportivas](../../technical-docs/05-module-venue)
- [Viaje de Precios y Finanzas](../../technical-docs/27-tutorials/tut-user-journeys)

