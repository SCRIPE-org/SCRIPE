# Vision Client 360° et Party-Kernel

Fiches uniques pour adhérents, liens de parenté dynamiques et déduplication intelligente des coordonnées.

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

- [Gestion du Personnel et Conformité des Entraîneurs](../../commercial-docs/29-modules/hrms)
- [Hiérarchie d'Organisation et Multi-Sites](../../commercial-docs/29-modules/organization-core)
- [Champs Personnalisés et Données Métier](../../commercial-docs/29-modules/custom-fields)

