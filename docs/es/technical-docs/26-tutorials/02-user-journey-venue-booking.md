# Jerarquía de Instalaciones y Reservas Concurrentes

Viaje integral configurando instalaciones deportivas, recursos reservables, horarios operativos y bloqueos en 2 fases.

Aprenda a configurar complejos multisede, gestionar recursos reservables, definir ventanas de mantenimiento y procesar reservas masivas.

> [!NOTE]
> **Control de Concurrencia**
> 
> El motor de bloqueo en dos fases de SCRIPE previene reservas duplicadas mediante bloqueos mutex distribuidos en Redis.

## Paso 1: Estructuración de Sedes Complejas

Defina recintos geográficos, edificios y zonas deportivas con coordenadas y etiquetas de servicios.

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

## Paso 2: Creación de Recursos Reservables

Configure canchas, pistas y equipamiento como recursos atómicos o compuestos con límites de aforo.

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

## Paso 3: Horarios Operativos y Mantenimientos

Establezca horarios semanales, excepciones festivas e intervalos de cierre por mantenimiento.

## Paso 4: Motor de Bloqueo Concurrente en 2 Fases

Adquiera bloqueos atómicos de 15 minutos durante el checkout con expiración automática por tiempo.

## Paso 5: Calendario Operativo y Reserva 360

Gestione la cuadrícula de despacho, audite ciclos de vida de reservas y aplique modificaciones operativas.

<!-- Hold Acquisition (POST /api/v1/venue/booking-holds) -->
```bash
curl -X POST http://localhost:5000/api/v1/venue/booking-holds \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Idempotency-Key: hold_8f93a10c-2374-4b51" \
  -H "Content-Type: application/json" \
  -d '{
    "facilityId": "f781a921-2e55-46aa-bfa7-4f51e0618012",
    "resourceId": "b1836f33-1498-466d-8e68-07d4fa124991",
    "customerReferenceId": "cust_9921",
    "startTimeUtc": "2026-10-10T14:00:00Z",
    "endTimeUtc": "2026-10-10T15:00:00Z",
    "holdDurationMinutes": 10
  }'
```

---

## See Also

- [Gestión de Instalaciones y Sedes Deportivas](../../technical-docs/05-module-venue)
- [Tarificación Dinámica y Contabilidad por Partida Doble](../../technical-docs/26-tutorials)

