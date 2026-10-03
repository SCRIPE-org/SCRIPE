# Venue Hierarchy & Concurrent Booking

End-to-end journey configuring physical sports facilities, schedulable resources, operating schedules, and 2-phase booking holds.

Learn how to set up multi-site facilities, manage schedulable resources, define blackout windows, and process high-concurrency bookings.

> [!NOTE]
> **Concurrency Control**
> 
> SCRIPE's 2-phase hold engine prevents race conditions and double bookings through distributed Redis mutex locks.

## Step 1: Structuring Multi-Campus Facilities

Define geographic sites, buildings, and athletic zones with geo-coordinates and amenity tags.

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

## Step 2: Creating Schedulable Resources & Hierarchies

Configure pitches, courts, and equipment as atomic or composite schedulable assets with capacity limits.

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

## Step 3: Configuring Operating Hours & Blackout Windows

Set weekly recurring schedules, holiday exceptions, and maintenance closure intervals.

## Step 4: The 2-Phase Concurrency Hold Engine

Acquire atomic 15-minute reservations during checkout, ensuring instant lock acquisition with automatic TTL expiration.

## Step 5: Operations Calendar & Reservation 360

Manage the dispatch grid, review reservation lifecycles, and handle operational alterations.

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

- [Venue & Facilities Operations](../../technical-docs/05-module-venue)
- [Dynamic Pricing & Double-Entry Accounting](../../technical-docs/26-tutorials)

