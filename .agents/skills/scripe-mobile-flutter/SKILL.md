---
name: scripe-mobile-flutter
description: SCRIPE Coach App (Flutter Mobile) engineering. Pitch-side mobile coaching, offline-first SQLite sync, conflict recovery, 2D tactical pitch board, Position Trials, and BLoC state management.
---

# SCRIPE Coach App (Flutter Mobile) Engineering (`scripe-mobile-flutter`)

> **OFFLINE-FIRST. BLoC ARCHITECTURE. TACTICAL INTELLIGENCE.**  
> Authoritative guidance for engineering inside `SCRIPE-Coach-App/` (Flutter mobile client for iOS and Android).

---

## 1. Stack & System Boundaries

`SCRIPE-Coach-App` is the mobile workspace for pitch-side coaches:
- **Framework:** Flutter 3.x, Dart 3.x.
- **State Management:** BLoC (`flutter_bloc`), with base class `SafeBloc` for lifecycle safety.
- **Offline Persistence:** Drift (SQLite), supporting offline evaluations and local outbox queue.
- **Networking:** Dio + dynamic refresh tokens via `SCRIPE-Backend` Auth endpoints.
- **Design Handoff:** Pitch-side high-contrast dark theme, touch-first inputs ($\ge 48$px targets).
- **Domain Modules:** Today's Sessions, Rosters & Attendance, Athlete Evaluations, 2D Tactical Formation Board, Position Trials.

---

## 2. Architecture & Code Generation

### A. Scaffolding Screens & Views
Always use `scripe new-screen` to generate screen wrappers and testable pure body widgets:
```bash
# Syntax: scripe new-screen <feature> <screenName>
scripe new-screen Tactical PitchEditor
scripe new-screen Attendance SessionDetail
```

This generates:
1. `lib/features/{feature}/presentation/views/{screen}_view.dart`: Thin composition wrapper with `Scaffold` and `SafeArea`.
2. `lib/features/{feature}/presentation/views/widgets/{screen}_view_body.dart`: Pure presentation function of parameters (testable without BLoC mocking).

### B. Scaffolding BLoC Triads
```bash
# Syntax: scripe new-bloc <feature> <blocName>
scripe new-bloc Tactical FormationEditor
```
Generates a type-safe `SafeBloc` with Equatable events (`Started`, `Refreshed`), status enum (`initial`, `loading`, `success`, `failure`), and immutability via `copyWith`.

---

## 3. Offline-First Sync & Conflict Recovery

Coaches frequently evaluate players on remote pitches with zero connectivity:
1. **Local-First Write:** Every evaluation or attendance mark is immediately persisted to the local Drift database with `sync_status = 'pending'`.
2. **Local Outbox Queue:** Mutations are appended to `outbox_mutations`.
3. **Background Sync Worker:** Probes backend connectivity; when online, replays mutations in order with idempotent request tokens (`Idempotency-Key: {Guid}`).
4. **Conflict Recovery:**
   - Evaluator conflicts: Coach's pitch-side timestamp (`evaluated_at_utc`) wins over server clock.
   - Deleted athlete conflict: Mutation transitions to `conflict_review` table without throwing exceptions.

---

## 4. Mobile Quality Gate & Verification

```bash
# 1. Mobile Quality Gate (Linter + Tests)
scripe mobile check

# Or directly in SCRIPE-Coach-App:
cd SCRIPE-Coach-App
flutter analyze --no-fatal-infos
flutter test
```
0 errors required before committing any mobile code.
