---
name: scripe-mobile-flutter
description: Flutter mobile client engineering for SCRIPE Coach App, pitch-side offline sync, tactical pitch board, and BLoC state management.
---

# SCRIPE Coach App (Flutter Mobile) Engineering

> **CLI-FIRST. ARCHITECTURE-ALWAYS. EVIDENCE-REQUIRED.**  
> Governs development, offline synchronization, and state management for the native pitch-side coaching mobile application (`SCRIPE-Coach-App/`).

---

## 1. Application Overview & Stack

- **Stack:** Flutter 3.x, Dart 3, SQLite/Isar local storage, BLoC (Business Logic Component) pattern.
- **Purpose:** Native pitch-side companion for academy coaches:
  - Athlete attendance tracking and rapid roster check-ins.
  - Offline-first evaluation sessions (ratings, technical drill scoring).
  - 2D tactical pitch board and animated play simulations.
  - Bi-directional sync with SCRIPE Modular Monolith API when connectivity is restored.

---

## 2. Architecture & Offline-First Data Flow

```
UI (Widgets / Screens) 
       ↕ (Events / States)
BLoC (Business Logic Component)
       ↕
Repository (Offline-First Coordination)
       ↕                                   ↕
Local Store (SQLite / Isar)       Remote API (Dio / Retrofit)
```

### Invariants:
1. **Offline-First Discipline:** Pitch-side operations (scoring, notes, check-ins) MUST succeed immediately in local storage without network blocking.
2. **Conflict Resolution:** Sync operations use timestamped mutations with Last-Write-Wins or server-authoritative conflict resolution depending on the entity.
3. **Immutability:** States and Events are immutable classes with `copyWith()` methods.
4. **Clean Code & Analysis:** 0 lint errors (`flutter analyze`) required before merge.

---

## 3. CLI Commands for Mobile Development

Use the CLI runner to manage Flutter mobile operations:

```bash
# Build and analyze SCRIPE Coach App
scripe build mobile

# Run Flutter static analysis and unit tests
scripe mobile check

# Scaffold a new Flutter screen and presentation widget (accepts <feature> <ScreenName> or <ScreenName>)
scripe new-screen <feature> <ScreenName> [--with-bloc] [--with-repository] [--dry-run]
scripe new-screen <ScreenName> [--with-bloc] [--with-repository] [--dry-run]

# Scaffold a new BLoC triad (State, Event, Bloc) (accepts <feature> <BlocName> or <BlocName>)
scripe new-bloc <feature> <BlocName> [--dry-run]
scripe new-bloc <BlocName> [--dry-run]
```

---

## 4. Mobile Quality Checklist

Before submitting mobile code changes:
- [ ] Run `scripe mobile check` to verify zero analysis warnings or failing tests.
- [ ] Run `scripe arch-check --target mobile` to verify Clean Architecture boundaries.
- [ ] Verify that all new network calls handle `SocketException` and timeout states gracefully.
- [ ] Verify offline persistence: mutations write to local store before remote push.
- [ ] Ensure 2D pitch canvas operations maintain 60 FPS rendering.
