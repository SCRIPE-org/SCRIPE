# platform-vs-tenant.md — The Two Login Surfaces

**To the agent:** Scripe has **two distinct login surfaces** that share one design
system but behave differently. This doc explains each scenario, what changes, and
**which HTML design to copy for which case**. Read it before touching auth so you
don't mix the two up.

---

## The two surfaces

| | **Platform login** | **Tenant login** |
| --- | --- | --- |
| URL | `login.scripe.app` (root / apex) | `acme.scripe.app` (a tenant subdomain) |
| Scope | the whole platform — every tenant | exactly **one** workspace |
| Design file | `Scripe Login.html` | `Scripe Login - Tenant (acme).html` |
| Config | `window.SCRIPE_CONFIG = { mode: 'platform' }` | `{ mode: 'tenant', tenantId, tenantName, tenantSub }` |
| "Create a workspace" | **shown** (self-service signup) | **hidden** (you're already in a workspace) |
| Hero | Scripe brand ("Manage. Secure. Scale.") | tenant brand ("Sign in to Acme Corp") |
| Branding | Scripe defaults | tenant branding via Branding Resolver (`rules.md`) |

> Both are the **same Vault design and same components** — only the config and a
> few conditionals differ. Never fork the design; drive the difference from
> `SCRIPE_CONFIG` + the Branding Resolver.

---

## The identity rule (this is the important part)

- **Username is GLOBALLY unique.** One username = one account = one workspace.
- **Email is unique PER TENANT.** The same email can be a member of several
  different workspaces (one membership per tenant).

### Platform login — resolution
When the user submits the identifier on `login.scripe.app`:

```
is it a username?  ──► YES ─► resolve globally ─► DIRECT login (one account)
        │
        └── NO (it's an email) ─► discoverWorkspaces(email)
                 ├─ 0 workspaces ─► generic error ("check your details")
                 ├─ 1 workspace  ─► DIRECT login
                 └─ >1 workspaces ─► WORKSPACE PICKER (choose which to enter)
```

This is the **GitHub-Codespaces-style** behavior: an email tied to multiple
workspaces shows the **workspace landing/picker**; a username (or a single-workspace
email) goes straight in.

### Tenant login — resolution
On `acme.scripe.app` you are **already inside a workspace**, so:

```
username OR email ─► resolved WITHIN this tenant only ─► DIRECT login
  • no workspace picker (there's nothing to pick — scope is fixed)
  • the same email that shows a picker on the platform login goes
    straight in here, into THIS tenant's membership
  • no "Create a workspace"
```

### Tenant login validates ONLY this tenant's users (important)

The tenant page authenticates **strictly against this tenant's user directory**.
This is enforced in the backend by a global EF query filter
(`TenantId == CurrentTenantId` in `BaseDbContext`), so the tenant-scoped
`GetByUsernameOrEmailAsync` can only ever see users belonging to the resolved
tenant. Concretely:

| Input on `acme.scripe.app` | Result |
| --- | --- |
| Email/username that **is** an Acme member | ✅ direct sign-in to Acme |
| Email tied to **3 workspaces, one of them Acme** | ✅ signs into the **Acme** membership only (never a picker) |
| Email tied to workspaces but **NOT Acme** | ❌ `Incorrect credentials` (generic) |
| Username/email that belongs to **another tenant** (e.g. Globex) | ❌ `Incorrect credentials` (generic) |
| Unknown identifier | ❌ `Incorrect credentials` (generic) |

> All rejections are the **same generic message** — the page never reveals that
> the account exists in a *different* workspace (that would leak cross-tenant
> membership). Verified live in `Scripe Login - Tenant (acme).html`: `amir` →
> in; `sam@example.com` → straight into Acme; `dana` and `dana@globex.com`
> (Globex) → `Incorrect credentials`.

---

## Scenario catalog — what to show, and which design to copy

| # | Scenario | Surface | What renders | Test credential |
| --- | --- | --- | --- | --- |
| 1 | Username sign-in | Platform | direct → success | `amir` / `password` |
| 2 | Email, 1 workspace | Platform | direct → success | `amir@acme.com` / `password` |
| 3 | **Email, many workspaces** | Platform | **workspace picker** → pick → success | `sam@example.com` / `password` |
| 4 | Workspace disabled/suspended | Platform | picker shows it greyed + reason | (Initech row in #3) |
| 5 | 2FA required | Either | TOTP screen (+ backup code) | `dana` / `password` → `123456` |
| 6 | Account locked | Either | lock message | `pat` / `password` |
| 7 | Must change password | Either | forced new-password screen | `robin` / `password` |
| 8 | Wrong / unknown | Either | generic error; 5 tries → lockout | `nope@x.com` / anything |
| 9 | Forgot password | Either | email → enumeration-safe confirm | any email |
| 10 | Reset password (from link) | Either | new password + confirm | — |
| 11 | Alt method — magic link | Either | "check your email" + resend | any email |
| 12 | Alt method — passkey | Either | OS prompt (simulated) → success | — |
| 13 | Alt method — phone OTP | Either | code entry → verify | code `123456` |
| 14 | Alt method — QR sign-in | Either | scan/approve → success | "simulate scan" |
| 15 | Alt method — SSO | Either | workspace identifier → IdP | any identifier |
| 16 | Tenant sign-in (scoped) | **Tenant** | direct into that tenant, no picker | `sam@example.com` on acme |
| 17 | Create a workspace (signup) | **Platform only** | plan → account → … → welcome | "Create a workspace" |

> In the prototypes, open the **Test accounts** panel (bottom-left) for the live
> credentials. Each row maps to a scenario above.

---

## Implementation notes

1. **One codebase, config-driven.** The tenant page sets `SCRIPE_CONFIG.mode =
   'tenant'`; everything else (hidden signup, tenant hero, scoped resolution)
   follows from that + the Branding Resolver. Don't duplicate components.
2. **Backend contract:** platform login calls `discoverWorkspaces(email)` and may
   throw `WorkspaceSelectionRequiredError` with `availableWorkspaces`; tenant login
   resolves within the tenant and never returns a picker.
3. **Username vs email detection** is purely client-side UX hinting — the server is
   the source of truth and must enforce the same rule (and stay enumeration-safe:
   a wrong username and a wrong email fail identically).
4. **Branding:** the tenant page must render the tenant's logo/colors via the
   Branding Resolver; the platform page renders Scripe defaults. Both fall back to
   Scripe safe-mode if branding fails (`rules.md`).
5. **Both surfaces** carry the full method set, 2FA, forgot/reset, i18n/RTL, and
   responsiveness — only signup and workspace-picker differ.
