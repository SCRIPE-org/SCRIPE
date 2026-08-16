# SCRIPE Football Intelligence MVP Blueprint — Existing Mandates for the Flutter Coach App

- URL: n/a — `D:\01_PROJECTS\SCRIPE\SCRIPE-Vertical\football-academy-os\mvp\SCRIPE_Football_Intelligence_MVP_Execution_Blueprint.md`
- Retrieved: 2026-08-16
- Type: repo-internal / governing authority document
- Credibility (1-5): **5 as authority.** Listed in `CLAUDE.md` and `AGENTS.md` as governing master
  blueprint #5. It does not merely describe practice — it *binds* the implementation.
- Recency: current working tree
- Bias: none as incentive. Risk: the blueprint may itself be stale relative to current thinking;
  but per `CLAUDE.md` §2 it outranks any adapter file, and per `AGENTS.md` §1.1 it is master stack.

---

## 1. Offline-first is MANDATORY, not deferrable

Line 47:
> "Offline-first field operation is mandatory for the Flutter coach experience."

Line 68:
> | Flutter Coach App | Mandatory | Offline attendance integration, pitch, evaluations and sync queue |

Line 85, coach persona:
> | Coach | Capture attendance context, place players on the pitch, record observations quickly, work offline and synchronize safely. |

Line 1498, acceptance criterion:
> | Offline duration | Coach app remains usable through a full training day without connectivity after successful bootstrap. |

**This directly refutes the research question's premise** that offline is "likely later". It is a
Release-1 acceptance criterion with a named test scenario set (line 1519):
> | Offline scenario | Airplane-mode capture, reconnect, duplicate retry, revoked permission and stale trial state |

## 2. The blueprint already prescribes the app's layering

Section 22, "Flutter Coach App Architecture":

> | Layer | Responsibilities |
> |---|---|
> | Presentation | Today, session, roster, pitch, quick evaluation, detailed evaluation, trial, player mini profile, sync queue |
> | Application | Use cases, local validation, orchestration and conflict presentation |
> | Domain | Offline entities, operation commands, state rules and value objects |
> | Data | SQLite/local store, encrypted secrets, API client, sync engine and mapper |
> | Infrastructure | Device registration, connectivity, secure storage, telemetry and crash reporting |

Three binding consequences:

1. **An Application layer with use cases is explicitly named.** This is in direct tension with
   the web client's measured zero-use-case reality (see `00b_`). The tension must be resolved
   deliberately, not silently.
2. **"SQLite/local store"** — the persistence engine is constrained to SQLite. Document/NoSQL
   stores (Hive, Isar, ObjectBox) are out of contract.
3. **Infrastructure owns device registration, connectivity, secure storage, telemetry, crash
   reporting** — these are named as first-class app concerns, not afterthoughts.

## 3. The offline sync protocol is fully specified — the client must implement an outbox

Section 23:
> ```json
> OfflineSyncEnvelope {
>   operationId: UUID,
>   tenantId: UUID,
>   actorId: UUID,
>   deviceId: UUID,
>   aggregateType: string,
>   aggregateId: UUID,
>   operationType: string,
>   clientSequence: long,
>   baseVersion: string?,
>   schemaVersion: int,
>   capturedAtUtc: instant,
>   payload: typed-json,
>   attachmentRefs: UUID[],
>   signature: string?
> }
> ```

Section 23.1 rules that bind the *client*:
> "Deduplicate by OperationId before executing business logic."
> "Preserve dependency order when one local operation references another local entity."
> "Reject unsupported schema versions with an actionable upgrade response."
> "Purge acknowledged sensitive payloads from local storage according to retention policy."

`operationId` (idempotency), `clientSequence` (ordering), `baseVersion` (optimistic concurrency),
plus inter-operation dependency ordering and transactional purge. This is a transactional,
relational workload. A key-value store cannot express "preserve dependency order" or
"deduplicate then atomically mark acknowledged" safely.

Server-side counterparts exist and are named: `GetOfflineBootstrap` (line 1243),
`SubmitOfflineSyncBatch` (line 1185), `OfflineSyncEnvelope | UNIQUE TenantId + OperationId`
(line 1399), events `OfflineSyncConflictCreated` / `OfflineSyncOperationRejected` (lines 1366-67).

Section 23.2 defines nine conflict classes with default policies, and Section 22.1 mandates two
dedicated screens for them:
> | Offline queue | Pending, syncing, failed and conflicted operations |
> | Conflict detail | Human-readable difference and permitted resolution choices |

## 4. Device security requirements

Section 31, "Security, Privacy and Youth Safeguarding":
> | Device security | Registered device, secure storage, inactivity lock and remote revocation. |
> | Offline data | Minimum necessary cache, encryption, retention and logout/revocation purge. |

Also line 159:
> | CoachDeviceRegistration | Authorized Flutter device metadata |

Line 230:
> "Sensitive payloads are encrypted at rest on device and purged according to policy."

Concretely required of the app:
- device registration + a stable `deviceId`
- **encryption at rest** for the local store (not merely for tokens)
- **inactivity lock** (re-authentication after idle)
- **remote revocation** handling, with purge of inaccessible cached data
- per section 23.2: "Permission revoked | Reject unsynced operation and purge inaccessible cached data"

Note `CLAUDE.md` §10 lists "revoked device syncing" and "youth-data exposure" as **P0** classes.

## 5. What the blueprint does NOT say

Searched for `MASVS`, `OWASP`, `certificate pinning`, `jailbreak`, `root detection`,
`biometric`, `screenshot`: **no matches** except the encryption/device lines quoted above.

So the "MASVS-L1" target is the research question's own framing, not a blueprint mandate. The
blueprint's *substantive* controls (encryption at rest, inactivity lock, remote revocation,
purge-on-revocation, minimum-necessary cache) are nonetheless stricter than a naive L1 reading —
and the data class is minors' safeguarding notes.

## What this supports / refutes

- **Refutes** the question's premise "offline field use likely later". It is mandatory in Release 1.
- **Refutes** Hive/Isar/ObjectBox as candidate engines — "SQLite/local store" is contractual.
- **Supports** a transactional relational local store with a durable operation outbox (drift/sqflite).
- **Supports** encryption at rest for the whole local store, not just token storage.
- **Creates a genuine conflict** on the use-case question: blueprint §22 names an Application
  layer of use cases; the 91-module web client has zero. Must be adjudicated explicitly.
- **Raises the security bar** above a naive MASVS-L1 reading because of youth-safeguarding data,
  inactivity lock, and remote revocation requirements.
