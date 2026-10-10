# SCRIPE Contacts — One-shot Parallel Execution Launch

**Date:** 2026-10-10  
**Status:** Execution authorization brief / work order, NOT evidence of implementation.  
**Supersedes:** `SCRIPE_Contacts_Closure_Kickoff_2026-10-10.zip` and its two older execution prompts for this launch. Do NOT stack old prompts on top of this pack.  
**Scope:** PartyKernel backend + Contacts frontend only, CRM consumer code is deliberately excluded.

## قرار التنفيذ

1. **الاسم للمستخدم:** `Contacts` / `جهات الاتصال` و`All Contacts / كل جهات الاتصال` وPeople/Organizations. **الأسماء التقنية كما هي:** `PartyKernel`, `Party`, `PartyId`, `ContactPoint`, module identities, API routes, database tables, permission/feature/quota keys. لا rename تقني ولا تغيير route أو schema عشان التسمية فقط.
2. **الهدف:** Contacts Core يُعتمد عليه في CRM: create Person/Organization, find existing, preview, select reference, typed create, edit, contact points, basic representatives/relationships, secure canonical identity, EN/AR/RTL, reliable error/retry. **مش الهدف نسخ كل Odoo في المرحلة دي.**
3. **العمل متوازي:** Codex يبدأ إصلاح Backend P1 بشكل مستقل. Antigravity يبدأ Live Odoo UX/flow audit بالـBrowser، ثم يكمّل ويصلّح Contacts frontend. Codex لا يحتاج فتح Odoo؛ يستلم evidence matrix من Antigravity فقط لتصنيف backend gaps بعد انتهاء audit.
4. **الـCRM يبدأ عند نجاح Gate فعلي، مش لأن التقارير قالت Completed.** المرجع `05_CRM_DEPENDENCY_READINESS_GATE.md`.

## أبعث إيه لمين؟

### Codex — Backend

- نفس ZIP ده كاملًا.
- نص `01_CODEX_BACKEND_PROMPT.md` كرسالة أساسية.
- لا تبعت البرومبت القديم؛ لا تفتح Odoo Browser لمجرد تكرار UX audit.
- لازم يسلّم verified endpoint/contracts, tests, approved-vs-blocked schema work, legacy caller matrix, FLS evidence, CRM-ready handoff.

### Antigravity — Frontend + Odoo Browser

- نفس ZIP ده كاملًا.
- نص `02_ANTIGRAVITY_BROWSER_AND_FRONTEND_PROMPT.md` كرسالة أساسية.
- **أبلغه بيانات دخول Odoo demo اللي صاحب المشروع قدمها منفصلة عن الـfiles** (في المحادثة أو إدخالها مباشرة في جلسة الـBrowser)، من غير تخزين الباسورد في repo/screenshots/logs.
- يبدأ Browser audit بسرعة وبأدلة screenshots، وبعدها Frontend implementation على current repo.
- لازم يسلّم Odoo screenshots, SCRIPE actual screenshots, functionality matrix, changed files, tests, unmet backend contracts.

## ملفات التحكم في الحزمة

| File | Why it exists |
|---|---|
| `01_CODEX_BACKEND_PROMPT.md` | Execute backend closure, keep architecture/DB/Git safe |
| `02_ANTIGRAVITY_BROWSER_AND_FRONTEND_PROMPT.md` | Odoo browser study + contacts frontend implementation |
| `03_SCOPE_AND_PRIORITY_MATRIX.md` | No overengineering; exact now/conditional/later cut |
| `04_ODOO_BROWSER_EVIDENCE_PROTOCOL.md` | Reproducible Odoo vs SCRIPE UX and behavior comparison |
| `05_CRM_DEPENDENCY_READINESS_GATE.md` | Evidence-backed gate before consuming Contacts from CRM |
| `06_CROSS_AGENT_HANDOFF_TEMPLATES.md` | Precise artifact sharing between agents without shared dirty-file edits |
| `07_EVIDENCE_AND_BOUNDARIES.md` | What source files establish vs what requires current repo/browser |
| `99_ORIGINAL_HANDOFF/SCRIPE_CONTACTS_PARTY_COMPLETE_HANDOFF_2026-10-10.zip` | Full previous Party/Contacts decisions, original reports, ADR, visuals (unchanged) |

## Ownership, constraints, risk (MUST READ)

- The latest source reports are handoff claims. Local repo code + actual tests/runtime determine what exists. Do NOT assume branches/HEAD/dirty status still match the old report.
- Party-specific work only; the separate **Shared Enterprise Foundations** track owns generic idempotency/search primitives. Integrate stable shared contracts when available, **no duplicate generic framework**.
- **No Git remote** (read/fetch/pull/push/PR), no commit, no branch switch/check-out, no reset/clean/stash/discard; preserve all uncommitted files. A separate chat does not imply separate worktree.
- **No existing DB writes, schema application, seed, migrations, cleanup, data repair or existing/shared/prod DB tests without explicit owner approval.** Previous migrations are owner-reported applied. New schema needs a separate approval gate. Safe tests only when they cannot touch user/existing DB; when unsure ask.
- NO modifications in CRM, Venue, HRMS, or other consumer modules. Read-only caller inventory permitted. Both agents only modify their **own** scoped repo after baseline.
- No breaking public API/route/DB/permission/feature/quota/event changes without impact matrix + owner approval.
- Avoid invented endpoints, fake status metrics, fake verification, future integrations displayed as live, mock tests presented as real E2E, or claims of 100% visual fidelity without screenshots.
- Live Odoo Runbot is an **external, transient demo**. Observe; don't treat it as a trusted SCRIPE system or stable spec. Use fictional test fixtures only if truly essential, and don't modify shared demo data destructively.

## Run order (no artificial waiting)

```text
T0: Both read ZIP -> local read-only state/architecture inventory
          |                                      |
          v                                      v
Codex: P1 backend fixes + contracts     Antigravity: Odoo live screenshot audit
          |                                      |
          v                                      v
Backend read/test evidence              Actual SCRIPE UI gap map + owned UI fixes
          |__________________  __________________|
                             \/
                  Exchange handoff matrices
                             |
                             v
             Contract reconciliation + tests
                             |
                             v
             Real API/DB smoke (permission gated)
                             |
                             v
               CRM gate: GO / NO-GO + evidence
```

Do **not** stop either stream for nonblocking questions; label assumptions explicitly and keep implementing safe independent work. Escalate only destructive/breaking/schema/ownership decisions.
