# Party first slice: proposed API contract (Codex must reconcile with existing routes)

This is a **proposed** API outline for discussion/checking, not an asserted current endpoint. Real DTO name/routes/response keys must match module conventions; keep backward compatibility.

## Person

`POST /api/v1/parties/people` (illustrative route)

```json
{
  "fullName": "محمد أحمد",
  "givenName": null,
  "familyName": null,
  "preferredDisplayName": null,
  "contacts": [{"type":"Phone","value":"+2010XXXXXXXX"}]
}
```

Backend persists Party `Type=Person` and `PartyPerson` with preserved FullName using a single commit. ContactPoint is optional for generic Party; do not automatically label verified. Server resolves TenantId, never trusts client `tenantId`. Existing ID encryption and naming conventions govern response representation.

## Organization

`POST /api/v1/parties/organizations` (illustrative route)

```json
{
  "legalName": "شركة مثال للتطوير",
  "displayName": "مثال",
  "taxIdentifiers": [],
  "contacts": []
}
```

Backend persists Party Type=Organization and `PartyOrganization` atomically. Do not add worldwide commercial/tax ID uniqueness without micro-ADR. Model remains generic outside sports and SaaS.

## Migration and compatibility

The old `POST /api/v1/Parties` + optional child creation remains **technical debt until every caller migrates**. The first backend PR must not strand Venue existing callers. Plan a subsequent frontend/backend coordinated switch, monitor old route, forbid new orphan routes only when usage/consumers and migrations are controlled. No automatic deletion of legacy orphan roots.

## Explicit blockers, not agent guesswork

- Whether Party.FullName is owned on root vs person child; owner approved preserving full name, not an exact column placement.
- Whether Person may have zero names (never for UI-created person) and whether Organization has distinct legal/display names (yes in concept, exact fields open).
- Exact input contact shape and phone normalization/uniqueness policies are still OPEN, so optional contact sample is illustrative.
- How to version or re-route old POST without creating orphan roots requires caller audit and cutover plan.
