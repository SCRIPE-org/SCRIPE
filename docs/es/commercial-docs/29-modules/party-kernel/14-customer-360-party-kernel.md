# Visión 360° del Cliente y Party-Kernel

Perfiles consolidados de deportistas, relaciones dinámicas familiares y de tutores, y deduplicación inteligente.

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

- [Gestión de Personal y Cumplimiento de Entrenadores](../../commercial-docs/29-modules/hrms)
- [Jerarquía Organizacional y Sedes](../../commercial-docs/29-modules/organization-core)
- [Campos Personalizados y Datos a Medida](../../commercial-docs/29-modules/custom-fields)

