# Flutter official docs — Offline-first app architecture (design pattern)

- URL: https://docs.flutter.dev/app-architecture/design-patterns/offline-first
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party Flutter team documentation. **The page EXISTS** (this was in question as of the brief).
- Recency: unknown exact publication date — the page did not surface a dated revision in the fetch. It is part of the current `app-architecture` guide set, which is the Flutter team's current recommended-architecture material.
- Bias: Google/Flutter team. Incentive to recommend Flutter-ecosystem packages and their own architecture guide. No commercial sync product to sell, so no vendor-lock incentive on the sync question specifically.

## Verbatim quotes

### Where sync belongs — repositories

> "repositories act as the single source of truth. They are responsible for presenting local or remote data, and should be the only place where data can be modified. In offline-first applications, repositories combine different local and remote data sources to present data in a single access point, independently of the connectivity state of the device."

> "The `UserProfileRepository` uses two different data services: one works with remote data, and the other works with a local database."

### Write strategies

Online-only writing:

> "you first attempt to send the data to the API service, and if the request succeeds, then store the data in the database."

```dart
Future<void> updateUserProfile(UserProfile userProfile) async {
  try {
    await _apiClientService.putUserProfile(userProfile);
    await _databaseService.updateUserProfile(userProfile);
  } catch (e) {
    // Handle error
  }
}
```

Offline-first (write-behind):

> "the application first stores the new data in the database, and then attempts to send it to the API service once it has been stored locally."

```dart
Future<void> updateUserProfile(UserProfile userProfile) async {
  await _databaseService.updateUserProfile(userProfile);
  try {
    await _apiClientService.putUserProfile(userProfile);
  } catch (e) {
    // Handle error
  }
}
```

### The pending-writes / sync mechanism it recommends

> "To know if the data requires synchronization, add a flag to the data class indicating if the changes need to be synchronized."

```dart
@freezed
abstract class UserProfile with _$UserProfile {
  const factory UserProfile({
    required String name,
    required String photoUrl,
    @Default(false) bool synchronized,
  }) = _UserProfile;
}
```

```dart
Future<void> sync() async {
  try {
    final userProfile = await _databaseService.fetchUserProfile();

    if (userProfile == null || userProfile.synchronized) {
      return;
    }

    await _apiClientService.putUserProfile(userProfile);

    await _databaseService.updateUserProfile(
      userProfile.copyWith(synchronized: true),
    );
  } catch (e) {
    // Try again later
  }
}
```

### Read strategies (paraphrase, NOT verbatim)

Three approaches are presented: local-as-fallback (try remote, fall back to DB on failure); stream-based (emit DB data first, then emit API data); and local-only reads with a separate sync mechanism.

### Packages named on the page

`freezed`, `workmanager` (background sync processes), `connectivity_plus` (network availability), `battery_plus` (battery status), and Firebase Cloud Messaging (push as a sync trigger).

## What this supports / refutes

- **CONFIRMED: the page exists, and it does put sync at the Repository layer.** "repositories act as the single source of truth ... should be the only place where data can be modified" is the direct, quotable first-party answer. This validates the layering the SCRIPE coach app should adopt.
- **Supports**: the official write strategy for offline-first is **write-behind** — write local first, then attempt remote. This matches the outbox model.
- **REFUTES the idea that Flutter's official guidance is sufficient for this project.** The official pattern is a **`bool synchronized` flag on the row**. That is a *dirty-flag* model, not an operation log. It cannot express:
  - `operationId` for server-side dedup (the row has no per-mutation identity),
  - `clientSequence` for global ordering across entities,
  - `baseVersion` for optimistic concurrency (last-write-wins is implied),
  - `schemaVersion` on the payload,
  - multiple pending mutations to the same row (the second overwrites the first before it ships),
  - **dependency order between operations on different entities** — the stated SCRIPE rule "preserve dependency order when one local operation references another local entity" is unrepresentable with per-row flags.
  This is the clearest evidence that SCRIPE's contract requires a **true outbox table**, and that the official guidance is a floor, not a ceiling.
- **Supports the surrounding machinery**: `workmanager` for background sync, `connectivity_plus` for connectivity triggers, and push-as-sync-trigger are all first-party-endorsed choices, and can be adopted as-is around a custom outbox.
- **Useful corroboration**: the official page and the community drift write-up (file 131) independently converge on hand-rolled sync at the repository layer. Neither points to an off-the-shelf sync engine.
