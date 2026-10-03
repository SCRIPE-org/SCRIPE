# Workforce Rostering & Customer 360

Guide to managing staff competencies, shift scheduling, customer relationship graphs, and deduplication.

Master human resource allocation and customer relationship management across all branches of your enterprise.

> [!NOTE]
> **Unified Identity**
> 
> Polymorphic party architecture allows entities to act simultaneously as customers, coaches, or corporate contacts.

## Step 1: Building the Staff Directory & Competencies

Onboard staff members, track certifications, assign roles, and record coaching credentials.

## Step 2: Roster Scheduling & Availability Matrices

Create recurring shift templates, manage time-off requests, and prevent over-allocation.

## Step 3: Customer 360 & Polymorphic Parties

Consolidate person profiles, company accounts, communication logs, and booking histories into a single view.

## Step 4: Relationship Graphs & Account Hierarchies

Model complex parent-child, corporate sponsor, and family guardian relationships between parties.

<!-- Party Creation (POST /api/v1/parties) -->
```json
{
  "type": "Person",
  "displayName": "Alexander Hamilton",
  "contactPoints": [
    { "type": "Email", "value": "alex@treasury.gov", "isPrimary": true },
    { "type": "Phone", "value": "+1-212-555-0199", "isPrimary": true }
  ],
  "roles": ["Customer", "Member"],
  "relationships": [
    {
      "relatedPartyId": "org_7721a",
      "type": "EmployeeOf",
      "validFrom": "2024-01-01"
    }
  ]
}
```

## Step 5: Automated Deduplication & Merging

Detect duplicate customer profiles using phonetic fuzzy matching and safely merge histories without data loss.

---

## See Also

- [HRMS & Workforce Management](../../technical-docs/09-module-hrms)
- [Party Kernel & Polymorphic Directory](../../technical-docs/10-module-party-kernel)
- [Organization Core & Hierarchy](../../technical-docs/11-module-organization-core)

