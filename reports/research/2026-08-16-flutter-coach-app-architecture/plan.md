# Research Plan — Flutter Coach App Production Architecture (2025-2026)

- **Date:** 2026-08-16
- **Genre:** High-stakes technology-selection investigation (rigor-first, triangulated)
- **Decision this feeds:** Which concrete Flutter stack to lock in for a greenfield coach-facing
  mobile app that must grow from MVP into a multi-module sports-operations platform, built by
  1-3 developers against an existing ASP.NET Core multi-tenant REST API (JWT access + refresh).
- **Cost of being wrong:** High. Flutter architecture decisions (state management, DI, folder
  topology, persistence engine) become ~6-18 months of rework once feature count passes ~30
  screens. Security decisions (token storage, transport) are a P0 class risk given youth-athlete
  data is in scope.

---

## 1. Falsifiable hypotheses

| ID | Hypothesis | How it could be refuted |
|---|---|---|
| H1 | flutter_bloc (Cubit-first) + feature-first folders + repository pattern remains the mainstream, hiring-friendly choice for team apps in 2026. | Evidence that bloc downloads/likes are in decline vs riverpod; that job postings/surveys show riverpod dominant; that bloc is unmaintained. |
| H2 | Riverpod v3 has overtaken bloc as the community/officially-preferred approach for NEW apps and is better at this scale. | Evidence bloc still leads on adoption metrics; that Riverpod v3 is not stable or carries heavy migration risk; that "officially preferred" is false (no official endorsement exists). |
| H3 | Official Flutter guidance (docs.flutter.dev/app-architecture) recommends MVVM + repositories/services, is state-management-agnostic, and following it matters more than bloc-vs-riverpod. | Evidence the official guide endorses a specific package; or that it does not describe MVVM; or that it does not exist as claimed. |
| H4 | OWASP MASVS-L1 for Flutter is achievable via a known checklist, with RESILIENCE controls (root/jailbreak, anti-tamper) out of scope at L1. | Evidence that "MASVS-L1" is no longer the correct terminology in MASVS v2; or that resilience controls are in fact baseline; or that no package-level mapping exists. |

**Note on H4:** deliberately includes a terminology trap. MASVS v2 restructured levels. This is
tested, not assumed.

---

## 2. Sourcing strategy

Priority order, with required source-type diversity per thesis (>= 3 independent,
**differently-typed** sources before any claim is stated as fact):

1. **official-standard** — OWASP MASVS/MASTG.
2. **official-docs** — docs.flutter.dev, api.flutter.dev, dart.dev, developer.android.com, Apple.
3. **package-registry** — pub.dev pages (real versions, publish dates, likes, downloads, pub points).
4. **github** — repo activity, CHANGELOGs, releases, issue threads (maintenance signal).
5. **vendor-blog** — Very Good Ventures, Invertase, package authors (biased toward own product).
6. **community-blog / forum** — corroboration for sentiment only, never load-bearing alone.
7. **repo-internal** — the SCRIPE backend itself (auth contract, tenancy model). Primary evidence
   no external source can supply.

Adoption/popularity claims must come from pub.dev metrics, not blog assertions.

---

## 3. Opposition queries (run deliberately, not just confirmation)

- "why we moved from bloc to riverpod" AND "why we moved from riverpod to bloc"
- "riverpod v3 breaking changes migration pain"
- "bloc boilerplate criticism 2026"
- "go_router problems nested navigation" / "auto_route unmaintained"
- "flutter_secure_storage data loss android"
- "isar unmaintained" / "hive abandoned"
- "clean architecture overkill flutter"
- "dart macros cancelled"
- "build_runner slow large project"
- "certificate pinning not worth it mobile"

---

## 4. Risk register

| Risk | Mitigation |
|---|---|
| Model recalls stale 2023-2024 package facts as current. | Every version number and maintenance status must come from a fetched pub.dev/GitHub page, not memory. |
| Popularity mistaken for suitability. | Score each option on the four stated constraints separately from adoption. |
| Confirmation bias toward the user's H1 phrasing. | Mandatory adversarial pass; explicit steel-man of the rejected option. |
| Blog-echo triangulation (3 blogs all citing one another). | Require differently-typed sources; blogs cannot alone satisfy the 3-source rule. |
| Terminology drift (MASVS levels). | Explicitly tested as a falsifiable sub-claim. |
| Recommendation ignores actual backend contract. | Inspect SCRIPE backend auth/tenancy code directly. |

---

## 5. Stop criteria

Stop when all of the following hold:

1. Each of H1-H4 has a verdict backed by >= 3 independent, differently-typed sources, or is
   explicitly labelled INSUFFICIENT EVIDENCE.
2. Each of the 12 concrete choices has a verdict + confidence + >= 1 primary citation, and any
   verdict stated with HIGH confidence has >= 3 differently-typed sources.
3. Adversarial pass complete: the four self-critique questions answered, counter-architecture
   steel-manned.
4. Every package named in a verdict has a real, fetched version + last-publish date.

---

## 6. Execution

Five parallel sub-agents, non-overlapping `sources/NN_*` ranges:

| Stream | Range | Scope |
|---|---|---|
| A | 01-19 | State management, official architecture guidance (H1/H2/H3) |
| B | 20-39 | Networking, navigation, DI |
| C | 40-64 | MASVS, secure storage, build hardening (H4) |
| D | 65-84 | Serialization, local DB, offline |
| E | 85-114 | Structure, monorepo, testing, theming, i18n/RTL |

Orchestrator retains: backend-contract inspection (repo-internal), synthesis, adversarial pass.
