# Party Deduplication & Merge Engine

Phonetic fuzzy matching, match confidence scoring, and safe merge execution.

The deduplication engine identifies duplicate customer records created across online bookings, walk-ins, and app registrations.

> [!WARNING]
> **Non-Destructive Merging**
> 
> Merging two party records re-points all reservations, payments, and history to the survivor while archiving the duplicate.

## Fuzzy Match Scoring Algorithm

Multi-factor scoring combining Levenshtein distance, phone normalization, email hashing, and birthdate matching.

## Survivor Merge Workflow

Step-by-step resolution screen allowing operators to inspect conflicting fields and select survivor values.

## Deduplication APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/merge-candidates` | Query suspected duplicate party pairs | Bearer JWT | `parties.merge.view` |
| `POST` | `/api/v1/party-kernel/merge-candidates/{id}/merge` | Merge duplicate party into surviving record | Bearer JWT | `parties.merge.execute` |

---

## See Also

- [Party Kernel & Polymorphic Directory](../../technical-docs/10-module-party-kernel)
- [Polymorphic Party Model](../../technical-docs/10-module-party-kernel)

