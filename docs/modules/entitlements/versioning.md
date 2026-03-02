# Edition Versioning & Rollout

Edition versioning allows controlled, safe changes to subscription plans without disrupting tenants.

## Version Entity

```
EditionVersion
├── EditionId (Guid)
├── VersionNumber (int, auto-incremented)
├── FeatureSnapshotJson (string) — full feature state at version creation
├── ChangeNotes (string?)
├── Strategy: Immediate | AtRenewal | Scheduled | Staged
├── ScheduledAt (DateTime?) — for Scheduled strategy
├── StagedPercentage (int?) — for Staged strategy
├── Status: Draft | Pending | Rolling | Completed | Canceled
├── PublishedAt (DateTime?)
├── CompletedAt (DateTime?)
├── CreatedBy, CreatedAt
└── CanceledAt (DateTime?)
```

## Rollout Strategies

| Strategy | When Applied | Risk Level |
|----------|-------------|-----------|
| **Immediate** | Now — all tenants get it immediately | ⚠️ High (emergency only) |
| **AtRenewal** | When each tenant's subscription renews | ✅ Safe (natural rollout) |
| **Scheduled** | At a specific future date/time | ✅ Controlled |
| **Staged** | Canary rollout — X% of tenants per batch | ✅ Safest for large changes |

## Version Lifecycle

```
Draft → Pending → Rolling → Completed
                         ↘ Canceled
```

| Status | Meaning |
|--------|---------|
| **Draft** | Version created but not published |
| **Pending** | Published, waiting for execution |
| **Rolling** | Actively being applied to tenants |
| **Completed** | All tenants migrated |
| **Canceled** | Rollout stopped |

## EditionRolloutJob

Background service running every 5 minutes:
1. Finds versions with status `Pending` or `Rolling`
2. For `Scheduled` strategy: checks if `ScheduledAt ≤ now`
3. For `Staged` strategy: applies to next batch of tenants by percentage
4. For `Immediate`: applies to all tenants in one pass
5. Updates status to `Completed` when all tenants are processed

## Frontend Flow

1. **Edit features** on the edition detail page
2. **Sticky action bar** appears with pending change count
3. Choose **"Save as Version"** → opens dialog for change notes
4. Or choose **"Apply Now"** → direct apply without version (for quick fixes)
5. Version history shows all past versions with status badges

## API

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/v1/editions/{id}/versions` | List versions |
| POST | `/api/v1/editions/{id}/versions` | Create version (snapshot features) |
| POST | `/api/v1/editions/{id}/versions/{vid}/publish` | Publish with strategy |
| POST | `/api/v1/editions/{id}/versions/{vid}/cancel` | Cancel rollout |
