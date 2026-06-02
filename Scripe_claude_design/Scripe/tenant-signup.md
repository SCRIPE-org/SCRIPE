# tenant-signup.md — Self-Service Tenant Signup & Onboarding

**To the agent:** Today tenants are **admin-created** (`POST /tenants`,
`CreateTenantCommand`, `tenants.create`). There is **no self-service signup** — the
login page's "Create a workspace" link has no flow behind it. This document is the
**brainstorm + blueprint** for building that flow: a prospect lands, picks a plan,
creates their workspace, and is provisioned — without sales touching it (except for
Enterprise / "Contact Sales" editions).

Build on the **real entitlements model** (don't reinvent):
- **Editions** = plans. `tierLevel` (0 = Free → higher = premium), display name
  EN/AR, tagline, description, recommendation badges ("Most Popular", "Best Value").
- **Billing cycles:** Monthly, Annual, Lifetime. **Free trial** (duration, free or
  discounted). **Checkout mode:** Self-Service (Stripe) vs Contact-Sales-Only.
- **Multi-currency pricing**, **promotions / promo codes**, **grace period**,
  **downgrade overflow policy**.

---

## 1. What "Create a workspace" should do (the decision)

The link starts the **self-service signup wizard**. Recommended order
(**plan-first**, because pricing drives intent and trial/contact-sales branches):

```
Create a workspace
  └─ Step 1  Choose plan          (editions grid + monthly/annual toggle)
  └─ Step 2  Account              (name, work email, password)  ── or SSO/social
  └─ Step 3  Verify email         (OTP / magic link)
  └─ Step 4  Workspace            (org name, subdomain → acme.scripe.app, region, locale)
  └─ Step 5  Payment / Trial      (Stripe Checkout, or "start free trial", or skip if Free)
  └─ Step 6  Provisioning         (creating tenant… progress)
  └─ Step 7  Welcome / Onboarding (first-run checklist)
```

Branches:
- **Free tier (tier 0):** skip payment entirely → straight to provisioning.
- **Trial-enabled edition:** "Start N-day free trial" (card optional per policy).
- **Contact-Sales-Only edition:** Step 1 CTA becomes "Talk to sales" → lead form,
  not checkout.
- **SSO/social signup:** Step 2 can be satisfied by Google/Microsoft/Apple, which
  also covers Step 3 (email verified by IdP).

> Alternative (account-first) is acceptable if product prefers capturing the user
> before pricing — but document the choice. Default recommendation: **plan-first**.

---

## 2. Step-by-step spec

### Step 1 — Choose plan
- Render editions where `checkoutMode = self-service` (plus Contact-Sales cards
  shown but routed to sales). Order by `tierLevel`.
- Each card: display name, tagline, price (selected currency + cycle), top
  features, recommendation badge, CTA.
- **Monthly ⇄ Annual toggle** with "save X%" on annual; currency selector
  (auto-detected, overrideable).
- "Compare all features" → reuse the existing **edition comparison** matrix.
- Selecting a card carries `editionId` + `billingCycle` + `currency` forward.

### Step 2 — Account
- Fields: full name, **work email**, password (with strength meter), accept Terms
  + Privacy (required checkbox), optional marketing opt-in.
- Or **Continue with Google / Microsoft / Apple** (SSO/social) → skips to Step 4.
- Validation: see `auth-flow.md` §validation. Block free/disposable email domains
  if policy requires; **enumeration-safe** "email already in use" handling (send
  "account exists, sign in?" rather than confirming on a public form — see Security).

### Step 3 — Verify email
- 6-digit OTP **or** magic link (your choice; OTP fits the signup wizard better).
- Resend with cooldown; expiry; attempts limit. Skip if IdP-verified.

### Step 4 — Workspace
- Org/company name; **subdomain** with **live availability check** (debounced),
  reserved-word + format validation → preview `acme.scripe.app`; region/data
  residency; default locale (EN/AR) + timezone.
- This maps to the backend `CreateTenantCommand` (subdomain uniqueness already
  validated server-side by `CreateTenantCommandValidator`).

### Step 5 — Payment / Trial
- **Paid now:** Stripe Checkout (self-service). Apply **promo code** field
  (validate via existing promotions). Show tax/total, currency.
- **Trial:** start trial (card or no-card per edition policy); show trial length +
  what happens at end (grace period).
- **Free tier:** skip.

### Step 6 — Provisioning
- Async: create tenant → seed defaults → create first admin (owner) → issue
  session. Progress UI with steps; handle slow/failed provisioning gracefully
  (retry, support contact). Never leave a half-created tenant without a path.

### Step 7 — Welcome / first-run onboarding
- Land in the new workspace. First-run checklist: invite team, set branding (ties
  to Customizer Studio), connect SSO/IdP, explore modules. Make it skippable.

---

## 3. Plans / editions — what to surface

Pull from the live edition config; **never hardcode plan data**. Per edition show:
name, tagline, tier, price matrix (currency × cycle), trial terms, badges, feature
list, checkout mode, grace period. Respect promotions/promo codes and
grandfathered pricing. Example shape (illustrative only):

| Plan | Tier | For | Cycle | Trial | Checkout |
| --- | --- | --- | --- | --- | --- |
| Free | 0 | Try it | — | — | instant |
| Starter | 10 | Small teams | Mo/Yr | 14-day | self-service |
| Professional | 30 | Growing orgs | Mo/Yr | 14-day | self-service (★ Most Popular) |
| Enterprise | 60 | Large/regulated | custom | — | Contact Sales |

## 4. Edge cases & scenarios (handle all)

- Email already has an account / already owns a tenant → route to sign-in.
- Subdomain taken / reserved / invalid characters → inline, before submit.
- Promo code invalid / expired / limit reached / first-time-only.
- Payment declined / 3DS challenge / Stripe webhook delay → pending state, don't
  double-charge, reconcile on webhook.
- Abandoned signup (resume link), back-navigation preserves state.
- Trial already used by this email/org. Downgrade/upgrade mid-signup.
- Region/residency restrictions. Sanctions/blocklist (fail closed, generic msg).
- Bot/abuse: rate-limit signups, CAPTCHA/step-up, disposable-domain block.

## 5. Architecture & rules

1. **New module** `auth/signup` (or `onboarding`) mirroring the Clean
   Architecture + MVVM pattern used by `auth/signin` (domain/data/presentation,
   `di.ts`, locales `en`/`ar`).
2. **Backend:** extend tenant creation with a public, guarded self-service command
   (distinct from admin `CreateTenant`); Stripe Checkout + webhook provisioning.
3. **Security:** see `security-policy.md` — rate limits, enumeration-safe email,
   email verification before provisioning, bot protection, fail-closed on
   sanctions/residency.
4. **Design:** Scripe system (`design.md`, `typography-spacing.md`,
   `components.md`); reuse the login layouts/branding; full EN + AR / RTL.
5. **Branding:** new tenants start on Scripe defaults via the Branding Resolver;
   Customizer Studio takes over post-signup (`rules.md`).
6. **States & validation:** every screen follows `auth-states.md` + `auth-flow.md`.

## 6. Open questions to confirm with product (brainstorm)

- Plan-first vs account-first? (recommend plan-first)
- Card required for trial, or no-card trial?
- One person = one tenant, or can a user own/join many?
- Self-serve allowed for all editions or only below Enterprise?
- Email verification: OTP vs magic link?
- Subdomain vs custom domain at signup, or domain later?
- Required compliance gates at signup (region, DPA, age)?
