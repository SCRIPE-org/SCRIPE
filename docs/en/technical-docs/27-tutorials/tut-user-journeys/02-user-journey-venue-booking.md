# Venue Booking Journey

Comprehensive walkthrough of campus venue setup, real-time availability slot locking, and booking lifecycle workflows.

Explore the complete sports facility operations workflow from court creation to reservation check-in and automated notifications.

> [!NOTE]
> **Concurrency Guard**
> 
> Redis distributed locking prevents double-booking across concurrent customer reservation attempts.

## Step 1: Campus & Facility Configuration

Define sports campuses, indoor arenas, outdoor fields, surface types, and operating hours.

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

## Step 2: Real-Time Availability & Slot Locking

Query dynamic court schedules and acquire transient distributed locks on selected reservation slots.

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

## Step 3: Customer Reservation & Checkout Flow

Submit booking details, calculate dynamic pricing, and transition status from Pending to Reserved.

## Step 4: Equipment & Coach Add-On Allocation

Attach rental gear, lighting packages, and certified coaching sessions to active court reservations.

## Step 5: QR Code Check-In & Access Control

Generate encrypted time-sensitive QR passes for turnstile hardware verification and patron entry.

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

- [Venue & Facilities Operations](../../technical-docs/05-module-venue)
- [Pricing & Finance Journey](../../technical-docs/27-tutorials/tut-user-journeys)

