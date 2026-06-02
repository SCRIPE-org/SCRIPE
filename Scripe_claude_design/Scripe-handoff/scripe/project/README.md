# README — Agent Instructions for the Scripe Redesign

You are working on **Scripe**, a multi-tenant enterprise platform. This folder is
a complete design + implementation handoff for the **authentication experience**
(sign-in, sign-up, every method, every scenario) plus the design system it lives in.

**How to use this handoff:** read the docs **in the order below**, top to bottom.
Each one tells you what to build and the rules to follow. The two `Scripe Login*.html`
files are the **living, clickable reference** — when a doc describes a screen or
scenario, you can see and test it in the prototype. Nothing is left to guess; if
something isn't covered, treat it as a gap to fill and flag it.

---

## Reading order

1. **`rules.md` — read FIRST.** The non-negotiable architecture guardrails.
   Branding and login are driven at runtime by the **Customizer Studio** and
   **Branding Resolver**, themed through the **Settings / Theme Provider**. Golden
   rule: change the *defaults and design system*, never the *mechanism*.

2. **`design.md` — design system & color directive.** Replace the app's design
   system with the Scripe palette (purple → violet → indigo → blue, cyan accent)
   end to end: rewire the provider, propagate tokens to every component, keep dark
   (default) + light wired. Don't invent colors.

3. **`typography-spacing.md` — type, spacing, radius, elevation, motion tokens.**
   The rest of the visual system (Geist / Geist Mono / Cairo).

4. **`components.md` — component catalog & conventions.** How the Scripe look maps
   onto the existing `src/core/ui/*` primitives and the auth components. Restyle
   via tokens; never hardcode color in a component.

5. **`platform-vs-tenant.md` — the TWO login surfaces (read before building auth).**
   Platform login (`login.scripe.app`) vs tenant login (`acme.scripe.app`):
   **username → direct**, **email → workspace-picker**, **tenant → scoped-direct**
   (validates only that tenant's users). Says which HTML design to copy for which
   case, with a full 17-scenario catalog + test credentials.

6. **`auth-flow.md` — the MASTER auth spec.** The authoritative blueprint: every
   screen, field, validation rule, state, transition, and per-method scenario,
   plus the per-screen color contract. This is the core build document.

7. **`auth-states.md` — every auth UI state/screen.** The state catalog
   (credentials → workspace → 2FA → …) plus all error/loading/empty/lockout
   states. Design them all, in both directions.

8. **`auth-methods.md` — auth deep-dive & method work order.** §9 is a real audit
   of the current `SCRIPE-Frontend` code (what exists vs. missing); §10 is the full
   catalog of every enterprise method. Hold everything to OWASP / NIST / WebAuthn /
   OAuth. Cite real code.

9. **`tenant-signup.md` — self-service signup & onboarding.** What "Create a
   workspace" should do (net-new): plan → account → verify → workspace →
   pay/trial → provision → welcome. Grounded in the real editions model.

10. **`security-policy.md` — concrete security parameters.** The actual numbers:
    TTLs, rate limits, lockouts, hashing params, session rules.

11. **`accessibility.md` — WCAG AA + RTL.** Contrast, keyboard, screen readers,
    EN/AR, reduced motion. Apply to every state.

12. **`responsive.md` — responsiveness & adaptiveness.** Breakpoints, per-screen
    behavior, touch, orientation, mobile keyboard, `prefers-*`. 320px → ultrawide.

13. **`motion.md` — motion & animation system.** Principles, duration/easing
    tokens, per-interaction catalog, and the `prefers-reduced-motion` contract.

14. **`copy.md` — microcopy & error catalog.** Exact EN + AR strings, tone rules,
    and the enumeration-safe error messages.

15. **`CHANGELOG.md` — append an entry for every change you make.** Newest on top.

---

## The living reference prototype

Two HTML files share the same component code and differ only by
`window.SCRIPE_CONFIG`:

| File | Surface | Has |
| --- | --- | --- |
| `Scripe Login.html` | **Platform** (`login.scripe.app`) | full methods, **workspace picker**, **Create a workspace** |
| `Scripe Login - Tenant (acme).html` | **Tenant** (`acme.scripe.app`) | tenant-scoped login, **no picker**, **no create-workspace** |

Both are live, testable mocks against an in-memory backend: login with real
validation, **username→direct vs email→workspace-picker**, generic
enumeration-safe errors, rate-limit lockout, 2FA (TOTP + backup codes),
forgot/reset/change password, all alternate methods (magic link, passkey, phone
OTP, QR, SSO), and the create-workspace signup wizard with plan selection — all
with animated transitions, EN/AR (RTL), light/dark, and responsive layout.

Open the **Test accounts** panel (bottom-left) for credentials. See
`platform-vs-tenant.md` for which scenario each surface covers. These are **design
prototypes, not production code** — the real enforcement (esp. tenant scoping) is
server-side.

---

## How the docs fit together

- **Guardrails:** `rules.md`
- **The look:** `design.md` + `typography-spacing.md` + `components.md`
- **Where & which surface:** `platform-vs-tenant.md`
- **What to build (auth):** `auth-flow.md` + `auth-states.md` + `auth-methods.md` + `tenant-signup.md`
- **How secure:** `security-policy.md`
- **Usable & adaptive:** `accessibility.md` + `responsive.md` + `motion.md`
- **What it says:** `copy.md`
- **Reference:** the two `Scripe Login*.html` prototypes
- **Record:** `CHANGELOG.md`

---

## Ground rules across all work

- **Read the real code before claiming anything.** Cite files + line ranges.
- **Secure by default**; never weaken an existing control to add a feature.
- **Tenant isolation is server-side.** Tenant login validates only that tenant's
  users (enforced by the `BaseDbContext` query filter) — the client never decides this.
- **Backward compatible** — don't break existing tenants, sessions, or saved
  customizations; provide migrations when schema changes.
- **Multi-tenant & config-driven** — resolve per-tenant behavior through the
  existing layers; no scattered hardcoded values.
- **i18n + RTL** — every UI supports EN + AR and `dir` switching.
- When in doubt, **flag it for review** rather than silently changing security or
  architecture posture.
