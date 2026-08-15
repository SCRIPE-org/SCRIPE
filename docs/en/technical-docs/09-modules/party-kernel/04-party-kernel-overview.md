# Party Kernel Module

The core business directory managing people, organizations, contact points, relationships, and data merge candidates.

The Party Kernel module is the primary registry for business entities. It tracks persons and organizations, their contact details, relationships (such as parent-child or guardian-athlete), and deduplication candidates.

> [!NOTE]
> **Design Principle**
> 
> Party Kernel uses a neutral schema that represents all business actors (Customers, Guardians, Staff) as generic Parties, keeping specific roles separate.

## What is Party Kernel?

It forms the foundation of CRM and billing. Every entity interacting with the tenant is registered here.

### Users2 Generic Parties

Uniform representation of individuals and legal entities, supporting custom fields and multiple contact points.

### GitMerge Data Deduplication

Identifies duplicate records based on name/email/phone match and facilitates merging them cleanly.

## Data Model

Governs entities like Party, PartyPerson, PartyOrganization, PartyRole, PartyRelationship, and ContactPoint.

## Permissions

Protected by party.view, party.create, party.update, and party.delete.

---

## See Also

- [HRMS Module](../../technical-docs/09-modules/hrms)
- [Organization Core Module](../../technical-docs/09-modules/organization-core)

