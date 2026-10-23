# Workforce CRM Journey

In-depth guide covering employee onboarding, coach scheduling rosters, payroll calculation, and patron CRM relationship records.

Streamline athletic staff administration, trainer certification tracking, shift rosters, and customer CRM interactions.

> [!NOTE]
> **Role-Based Access Control**
> 
> Workforce profiles and sensitive compensation data are strictly guarded by granular PBAC permissions.

## Step 1: Staff Onboarding & Profile Setup

Create staff records, assign employment contracts, record national IDs, and configure permission groups.

## Step 2: Coach Skill & Certification Matrix

Track CPR certifications, coaching badges, license expiry dates, and automated renewal reminders.

## Step 3: Shift Rostering & Availability Calendars

Build weekly staff rosters, handle swap requests, and manage facility coverage requirements.

## Step 4: Patron CRM 360 & Loyalty Profiles

Maintain unified customer records with booking history, membership tiers, preferences, and support tickets.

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

## Step 5: Payroll & Hourly Commission Computation

Calculate monthly staff disbursements based on logged court hours, private lessons, and sales commissions.

---

## See Also

- [HRMS & Workforce Management](../../technical-docs/09-module-hrms)
- [Party Kernel & Polymorphic Directory](../../technical-docs/10-module-party-kernel)
- [Organization Core & Hierarchy](../../technical-docs/11-module-organization-core)

