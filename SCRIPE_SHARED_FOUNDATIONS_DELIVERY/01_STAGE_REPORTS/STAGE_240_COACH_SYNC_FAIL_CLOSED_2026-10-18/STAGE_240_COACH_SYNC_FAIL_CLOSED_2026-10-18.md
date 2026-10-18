# Stage 240 — Coach sync adapter fails closed

**Date:** 2026-10-18  
**Repository:** `D:\01_PROJECTS\SCRIPE\SCRIPE-Coach-App`  
**Branch:** `codex/coach-sync-fail-closed-2026-10-18`  
**Commits:** `fb089cbe1ce6f9517176216dc61e9d261d9d1a24` (fail-closed behavior), `7b461c310aed127dbb283c72077e08a3f95f96bf` (real Drift persistence regression)

## Change

The production DI composition root registers `NoopSyncService` until the real backend sync adapter is implemented. Before this change, that placeholder returned `Success` from every push and `true` from every session check. `OutboxWorker` therefore treated locally queued mutations as backend-acknowledged and marked them done, silently losing unsynced business operations.

The placeholder now returns `false` for session validity and returns a `Failure` with code `SYNC_NOT_CONFIGURED` if `pushBatch` is called directly. The worker consequently leaves pending rows untouched, and other callers cannot interpret an absent adapter as a successful delivery. This is fail-closed containment only; it does not implement backend sync, acknowledgements, conflict handling, or mobile protocol parity.

## Verification

| Check | Command | Result |
|---|---|---|
| Focused sync tests | `& 'C:\src\flutter\bin\cache\dart-sdk\bin\dart.exe' 'C:\src\flutter\packages\flutter_tools\bin\flutter_tools.dart' test test/core/sync/noop_sync_outbox_integration_test.dart test/core/sync/sync_service_test.dart test/core/sync/outbox_worker_test.dart` | Exit 0; **16 passed**. After the test's cleanup-only adjustment, the real Drift test reran **1/1**, exit 0. |
| Coach full test suite | `& 'C:\src\flutter\bin\cache\dart-sdk\bin\dart.exe' 'C:\src\flutter\packages\flutter_tools\bin\flutter_tools.dart' test` | Exit 0; **325 passed**, no failures. This full run followed the new Drift test; that test was subsequently adjusted only to ensure resources close if seeding fails, then rerun directly. |
| Static analysis | `& 'C:\src\flutter\bin\cache\dart-sdk\bin\dart.exe' 'C:\src\flutter\packages\flutter_tools\bin\flutter_tools.dart' analyze --fatal-infos` | Exit 0; no issues found |
| Formatting | `& 'C:\src\flutter\bin\cache\dart-sdk\bin\dart.exe' format --output=none --set-exit-if-changed .` | Exit 0; 118 files checked, 0 changed. After the cleanup-only adjustment, the changed test was rechecked separately, exit 0. |
| Android build | Not run | Coach `AGENTS.md` reserves `flutter build apk` for CI because this Windows environment has a diagnosed JVM/Gradle AF_UNIX socket defect. CI remains the authoritative APK build gate. |

Flutter commands used the SDK's Dart executable directly. The `flutter.bat` wrapper stalled without output; the direct Flutter tool initially could not access `C:\src\flutter\bin\cache\lockfile` inside the sandbox. The approved elevated test invocations completed successfully. No database operation was involved.

## Scope and acceptance

Changed files: `lib/core/sync/sync_service.dart`, `test/core/sync/outbox_worker_test.dart`, new `test/core/sync/sync_service_test.dart`, and new `test/core/sync/noop_sync_outbox_integration_test.dart`. The latter uses the existing in-memory Drift setup and verifies the persisted row remains `pending` with `attemptCount == 0`. No Party source, backend source, migrations, or external database state was changed. The dedicated Coach worktree is clean after the two slice commits.

This closes only the verified “no false sync success” defect. The real backend adapter, server ACK, idempotent envelope exchange, retry/reconciliation protocol, and online/offline end-to-end sync remain deferred to the approved Football Intelligence sync phase. The original 37-gate ledger is unchanged at **2/37**; no enterprise or mobile-sync readiness claim is made.
