# Attention Center & Exception Sweeper

Automated detection of stalled checkouts, payment mismatches, expired holds, and conflicting bookings.

The Attention Center alerts facility administrators to operational discrepancies requiring immediate human intervention.

> [!WARNING]
> **Proactive Anomaly Detection**
> 
> Continuous background sweeper jobs detect anomalies before they cause scheduling conflicts or revenue leakage.

## Operational Exception Classification

Automatically classify anomalies by severity: critical overbooking, webhook timeouts, and stalled holds.

## Expired Hold Sweeper Engine

Background worker releasing stale Redis locks and cleaning orphaned database records every 60 seconds.

## Attention Center APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/attention-items` | Fetch attention center alert details by ID | Bearer JWT | `venue.attention.view` |
| `POST` | `/api/v1/venue/attention-items/{id}/resolve` | Mark an alert as resolved with audit comments | Bearer JWT | `venue.attention.manage` |

---

## See Also

- [Venue & Facilities Operations](../../technical-docs/05-module-venue)
- [Booking Workspace & 2-Phase Holds](../../technical-docs/05-module-venue)

