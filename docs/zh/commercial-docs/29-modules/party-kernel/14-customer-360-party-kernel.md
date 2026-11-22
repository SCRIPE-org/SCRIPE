# 客户360度画像与主体核心 (Party Kernel)

打通分散的会员档案，直观展现家庭与监护人关系拓扑，配合智能去重引擎彻底净化客户数据。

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

- [人力资源与教练资质合规](../../commercial-docs/29-modules/hrms)
- [组织架构与多分支拓扑](../../commercial-docs/29-modules/organization-core)
- [自定义字段与元数据扩展](../../commercial-docs/29-modules/custom-fields)

