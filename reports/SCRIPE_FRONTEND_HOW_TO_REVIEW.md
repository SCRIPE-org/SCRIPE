# How To Review This Program — SCRIPE Frontend Design Remediation

**Branch:** `feature/scale-up` · **Scope:** 15 waves + follow-up fixes, this session.

This is a guide for reviewing everything delivered in this remediation program — not a report of what was done (see commit history for that). Use it to verify the work yourself rather than take any agent's word for it.

---

## 1. Fastest way to see if it's real

```bash
scripe build frontend      # must be green
scripe build backend       # must be green
scripe validate-locales    # 0 missing, 0 undefined-used keys
scripe lint frontend       # 0 errors (many pre-existing `any`-type warnings remain, ignore those)
```

If any of these fail, something regressed since this program's last commit — stop and investigate before trusting anything else below.

## 2. Where the evidence lives

- `git log --oneline feature/scale-up` — every wave and every follow-up fix is its own commit, in both `SCRIPE-Frontend` and the superproject. Commit messages explain *why*, not just *what*.
- `reports/SCRIPE_FRONTEND_MASTER_REMEDIATION_PLAN.md` — the original 15-wave plan, including the honest scorecard and the systemic defects it set out to fix.
- `reports/SCRIPE_FRONTEND_DESIGN_BAR.md` — the 10 design laws every wave was gated against.
- This file's own commit history is the audit trail — nothing was summarized away.

## 3. What's actually verified vs. what's a known gap

**Verified clean (ran the plan's own grep suite against real `src/**`):**
- `error.tsx` boundaries exist (6+), no duplicate `<main>`, no old-style Next.js param destructuring.
- Every locale key referenced in code resolves to real translated text — checked with `validate-locales`, not by trust.
- 348+ previously-untranslated Arabic strings (marked `[MISSING]` or silently left in English) are now real, checked against actual call sites, not guessed from key names.

**Known, tracked gap — do not assume "done" means "every file in the app":**
The 15 waves fixed the ~78 packages they explicitly named. The plan's own "done" bar (section 5) was written against *all* of `src/**`. Re-running that same grep suite after the waves finished still finds hundreds of hits (raw Tailwind colors, `animate-pulse` outside skeletons, `t(key) || fallback`, etc.) concentrated almost entirely in files that were never in any wave's file list. **This is real, and it's logged, not hidden** — see the task tracker item "App-wide gate gap." If you want the whole app at 100%, that's comparable in size to redoing this program again, not a quick top-up.

## 4. How to spot-check design quality yourself

Pick 3-4 random pages you haven't looked at yet and check:
1. **Dark + light + RTL** — switch theme and language, look for anything that breaks contrast, flips wrong, or clips.
2. **Loading / empty / error states** — not just the happy path. Throttle network or trigger a 404 and see what renders.
3. **No hardcoded color** — `rg -n "#[0-9a-fA-F]{6}" src/modules/<the-page-you-picked>` should return nothing except files marked `// COLOUR EXCEPTION`.
4. **Motion feels intentional, not decorative-for-its-own-sake** — nothing should loop forever at rest; everything should settle in under ~300ms.

## 5. Security-sensitive surfaces — verify these yourself, don't just trust the commit message

- **Branding builder custom HTML/CSS** (`BuilderPropsPanel.tsx`): confirm it calls `sanitizeRichHtml`/`sanitizeCss` before any `dangerouslySetInnerHTML`. It does today — re-check if anyone touches that file again.
- **Public, unauthenticated endpoints**: `GET /api/v1/public/platform-stats` and `PublicStorefrontController` are the only two `[AllowAnonymous]` surfaces intentionally added/reused for public marketing content. Confirm neither ever returns revenue, per-tenant data, or anything from an authenticated-only table.
- **Self-service cancel** (`POST /user-subscriptions/me/cancel`): confirm the subscription id is *never* accepted from the client — it must always be resolved server-side from the caller's JWT via `GetMyUserSubscriptionQuery`. If someone "simplifies" this to take an `id` param later, that reintroduces a cross-user cancellation vulnerability.
- **Repo-wide reformat commits**: two commits in this branch are pure Prettier/dotnet-format passes (hundreds of files, whitespace only). They're separated from content commits specifically so you can `git show --stat` them and see zero logic changes — verify that's still true before merging.

## 6. Product-owner decisions made this session — know what you're inheriting

| Item | Decision | Where |
|---|---|---|
| 4 orphaned `my-subscription/*` cards | Wired into a real self-service route (`/my-plan`), including a new backend self-cancel endpoint | commits `feat(entitlements): wire the 4 orphan...` |
| Landing hero mockup numbers | Wired to real, safe aggregate stats (tenant count, module count, uptime); revenue deliberately kept off the public page | commits `feat(public): add real, safe aggregate...` / `fix(commercial): wire the public hero...` |
| Orphaned `CommercialSidebar.tsx` | Deleted (zero real importers) | commit `chore(docs): remove orphaned CommercialSidebar.tsx` |
| Stale `Feature/scale-up` branch ref | Deleted locally — **caused a real incident**: on this Windows machine's case-insensitive filesystem, deleting it also deleted the real `feature/scale-up` ref. Recovered via `git update-ref` to the verified correct SHA, no data lost. If you rename/delete branches on this repo on Windows again, check for case-variant collisions first. |

## 7. What's still open (by design, not forgotten)

- **Core component overhaul** (generic-form, GenericCrudView, select variants, Switch, Roles-form auto-close bug, create-tenant wizard) — explicitly deferred at the user's request until they switch models. Full scope is captured in the task tracker so nothing gets lost.
- **App-wide gate gap** (§3 above) — logged, not fixed. Fixing it for real is its own program-sized effort.
- Two frozen `shared/auth/**` locale files were checked read-only and found clean, but were never edited (per the architecture's frozen-surface rule) — if they ever need changes, that requires explicit authorization first.
