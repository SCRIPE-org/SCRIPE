# Customer 360 & Relationship Graph

Break customer data silos, unify athlete and guardian records, and maintain a pristine single source of truth across all channels.

<!-- Current integration boundary -->
```text
PartyKernel currently provides:
- Atomic typed Person and Organization creation.
- Tenant-scoped, permission-checked profile and selector reads.
- Separate ContactPoint, PartyRole, and PartyRelationship APIs.

CRM is not implemented by this contract. There is no published duplicate-resolution,
merge, customer lifecycle, or cross-module foreign-key API in this handoff.

Use the technical PartyKernel contract:
POST /api/v1/Parties/people
POST /api/v1/Parties/organizations
GET  /api/v1/Parties/{encryptedPartyId}/profile
GET  /api/v1/Parties/people/lookup
GET  /api/v1/Parties/organizations/lookup
```

---

## See Also

- [Workforce Management & Coach Compliance](../../commercial-docs/29-modules/hrms)
- [Enterprise Multi-Branch Organization](../../commercial-docs/29-modules/organization-core)
- [Zero-Code Custom Fields](../../commercial-docs/29-modules/custom-fields)

