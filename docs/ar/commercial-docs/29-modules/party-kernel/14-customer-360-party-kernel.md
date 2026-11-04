# ملف العميل الموحد 360 وشبكة العلاقات

كسر صوامع البيانات، وتوحيد سجلات الرياضيين وأولياء الأمور، والحفاظ على مصدر حقيقة واحد عبر كافة القنوات.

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

- [إدارة القوى العاملة والامتثال الرياضي](../../commercial-docs/29-modules/hrms)
- [إدارة المؤسسات الرياضية متعددة الفروع](../../commercial-docs/29-modules/organization-core)
- [البيانات المخصصة الفورية بدون كود](../../commercial-docs/29-modules/custom-fields)

