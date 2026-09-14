# Finding — Impersonation bypasses field-level security entirely

> **Severity: P0** (`CLAUDE.md` §10 — permission bypass)
> **Status: FIXED** in `SCRIPE-Backend` `3ef8947e`, on the user's explicit instruction to close it
> rather than defer it to the Identity programme. §6's recommended fix is what shipped.
> **Raised:** 2026-08-19, closing Tier 1 ruling R10. **Closed:** same day.
> **Owner:** Identity module. **Not** CustomFields.
>
> **Three adjacent items in §8 remain OPEN** and are not addressed by that commit.

---

## 1. What R10 asked, and the answer

Tier 1's pre-plan (`SCRIPE_CustomFields_FLS_Tier1_Pre_Plan_Analysis.md:176-178`) pre-committed to
this outcome rather than assuming it:

> trace whether impersonation can launder a restriction away … If it can, that is a P0 in its own
> right and belongs to the product-wide fix. **Do not assume either way.**

**It can.** A restricted admin escapes their own field restrictions with one API call.

---

## 2. The mechanism

The FLS plumbing itself is **correct and consistent** — that is worth stating plainly, because it
means the fix does not belong in the plumbing.

Impersonation mints a token for the **target** admin and nothing else:

| Step | Evidence | Effect |
|---|---|---|
| Target loaded from the request | `ImpersonateAdminCommandHandler.cs:76` | — |
| Token data computed **from the target** | `:98` → `AdminSecurityService.ExtractTokenData(admin)` | Restricted-field set is the *target's*; the caller's entity is never passed in |
| Cache primed under the **target's** id | `:101-108` | The impersonator's own cache entry is neither written nor cleared |
| JWT minted with the **target's** id | `:111-116` → `JwtService.cs:54` (`ClaimTypes.NameIdentifier`) | The impersonator's id is **not a claim** — it lives only on the server-side refresh-token row |
| `ICurrentUser.Id` reads that claim | `CurrentUserService.cs:44-51` — **verified directly** | During impersonation, `Id` **is** the impersonated admin's id |
| `RestrictedFields` keys off `Id` | `CurrentUserService.cs:288-310` → `AdminPermissionCache.cs:37` | The cache serves the **impersonated** admin's set |

All three enforcement surfaces read that one property, so there is no split-brain:
`RestrictedFieldsAuthorizationFilter.cs:101`, `FieldProjectionMiddleware.cs:55`, and Tier 1's own
`CustomFieldRestrictionResolver.cs:74`.

**Direction 1 — restricted A impersonates unrestricted B.** B's empty set applies. A reads every
field A was restricted from. **This is the bypass.**

**Direction 2 — unrestricted A impersonates restricted B.** B's set applies. Correct: the effective
identity's own restrictions govern.

---

## 3. Why this is a leak and not the intended effective-identity design

Effective-identity semantics are only a security boundary if the impersonation grant is itself
least-privilege. **It is not.** The handler's complete set of target gates, read directly:

1. the id decrypts (`:66-73`);
2. the admin exists (`:78-81`);
3. same tenant, when the caller has one (`:84-88`);
4. the target `IsActive` (`:90-96`).

**There is no comparison of the target's privileges against the caller's** — no "target's
permissions ⊆ caller's", no role-`Priority` ceiling, no `IsProtected` / `IsSuperAdmin` guard, no
guardian call. Verified by grep: the only `Permissions` reference in the whole handler is passing
`tokenData.Permissions` into `PrimeCache`.

Compare `SetAdminActiveCommandHandler.cs:94` and `DeleteAdminCommandHandler.cs:96`, which both
consult the guardian service for protected and last-super-admin targets. Impersonation has no
equivalent.

---

## 4. Reachability — the part that makes this P0 rather than theoretical

Both facts below were **verified directly in this session**, not taken from the trace:

- **`admins.impersonate` is not platform-only.** `IdentityPermissionProvider.cs:118-127` declares it
  with **no** `PlatformOnly` argument, which defaults to `false` (`PermissionDefinition.cs:31`).
  Four hundred lines later, `:559-569` declares `system.impersonate` with `PlatformOnly: true`. The
  contrast is deliberate and in the same file — so `admins.impersonate` **is grantable to an
  ordinary tenant role**, and a tenant role is exactly what carries field restrictions.
- **The same editions ship both capabilities.** `EditionSeeder.cs:1259` enables
  `Identity.Impersonation.Enabled` four lines below `:1257` enabling
  `Identity.UserGroups.Restrictions.Enabled` (repeated at `:1483`/`:1481` and `:1874`/`:1873`). **A
  tenant able to configure a field restriction is a tenant able to impersonate around it.**

One API call, no exotic preconditions, and it defeats the entire mechanism at once — role-level,
group-level, and Tier 1's new custom-field coverage alike, because all three read the same property.

**Mitigating, stated honestly:** it requires an explicit grant of a high-trust permission, is
confined to the caller's own tenant when the caller has one, is edition-gated, and **every use is
audited** naming both parties (`:139-153`). It is loud, not silent — detectable after the fact.

---

## 5. Stop-impersonation is correct

No defect. The impersonator's cache entry was never corrupted (disjoint cache keys), and
`StopImpersonationCommandHandler.cs:81-107` re-derives from the database and re-primes under the
original admin's id. The restore is idempotent and DB-fresh.

---

## 6. The fix, and what NOT to do

**Do not** make the impersonator's restrictions apply during the session. That would break the
effective-identity model the entire permission cache is built on — permissions, roles, scopes and
`IsSystemProtectedAdmin` all resolve from `ICurrentUser.Id` the same way — and it would leave the
real hole open anyway: an admin who can impersonate someone with broader **permissions** is already
over-privileged, with or without field masking.

**The correct fix is a target-privilege ceiling on impersonation.** Refuse when the target:

- holds any permission the caller lacks; or
- has a restricted-field set narrower than the caller's; or
- is `IsProtected` / `IsSuperAdmin`, or sits above the caller's role `Priority`.

This is an **authorization-model change in Identity**, touching a shared security boundary.
`CLAUDE.md` §10 forbids making that change from inside a feature session, which is why this
document exists instead of a patch.

---

## 7. Scope — what this does and does not say about Tier 1

**Tier 1 slices 1–4 are not defective.** `CustomFieldRestrictionResolver` reads the canonical
property correctly and agrees with the two shipped enforcement surfaces. Nothing in the CustomFields
package needs to change for this finding.

What it does mean: **the programme must not claim field-level security is airtight while this is
open.** Tier 1 closed the custom-field gap in FLS. This is a pre-existing, product-wide hole
*underneath* FLS that Tier 1's tracing exposed, and it predates the package entirely.

---

## 8. Three adjacent items found while tracing — file separately, do not fold in here

1. **`StopImpersonationCommandHandler` does not check the original admin is still active or
   undeleted.** `:81-86` only null-checks, and `AdminRepository.GetWithRolesAsync` uses
   `.IgnoreQueryFilters()` (`AdminRepository.cs:111`), so it returns deactivated and soft-deleted
   admins. It then mints a fresh access token **and a 7-day refresh token** (`:118`) for them.
   `RefreshTokenCommandHandler.cs:129-133` blocks exactly this case on the ordinary refresh path;
   stop-impersonation has no equivalent guard.
2. **Impersonation sessions are outside the revocation net.** The revocation check keys on
   `ClaimTypes.NameIdentifier` (`DependencyInjection.cs:508`) — the *impersonated* admin during a
   session — so nothing stamped against the impersonator ends their live impersonation.
   `SetAdminActiveCommandHandler.cs:125` only invalidates the permission cache and never calls
   `MarkRevoked`, and `RevokeAllSessionsCommandHandler.cs:39,55` keys on `AdminId`, which for an
   impersonation row is the impersonated admin. **Net effect:** deactivating a rogue admin who is
   mid-impersonation neither ends that session nor stops them minting a fresh 7-day session as
   themselves via stop-impersonation.
3. **The FLS cache fails open** — `AdminPermissionCache.cs:339-343` → `:131-138` returns an empty
   dictionary on DB failure, and an empty set means "unrestricted". Largely masked because
   `GetPermissionsAsync` fails *closed* and produces a 403 before FLS matters. Already recorded in
   code at `CustomFieldRestrictionResolver.cs:58-73`. The re-entrancy branch
   (`CurrentUserService.cs:294-295`) has **no confirmed reachable trigger** — reported as a
   fail-open *shape*, not a confirmed defect.

---

## 9. Verification status

| Claim | How established |
|---|---|
| `ICurrentUser.Id` returns the impersonated admin's id | **Read directly** — `CurrentUserService.cs:44-51` |
| `admins.impersonate` is not `PlatformOnly`; `system.impersonate` is | **Read directly** — both declarations in `IdentityPermissionProvider.cs` |
| Impersonation has no target-privilege ceiling | **Read directly** — all four gates in `ImpersonateAdminCommandHandler.cs:66-96`, plus grep for `Priority`/`IsProtected`/`IsSuperAdmin`/guardian returning only the `PrimeCache` line |
| Cache keying, token minting, stop-impersonation restore | Traced with file:line, not independently re-read |
| Edition seeding pairs the two capabilities | Reported with file:line, not independently re-read |

---

## 10. How it was fixed

`ImpersonateAdminCommandHandler` gained a **target-privilege ceiling**, exactly the shape §6
recommends and explicitly not the alternative §6 warns against — the effective-identity model is
untouched.

Three checks, kept separate so a failing test names which invariant broke:

1. a non-super-admin may never impersonate a super admin — checked independently of (2) rather than
   relying on it, in case a super admin's role grants were ever incomplete;
2. the target must hold no permission the caller lacks — compared as exact codes, valid because this
   codebase stores permissions expanded and has no wildcard grant (the only `"*"` literals in
   Identity belong to `LoginTheme` layouts);
3. the target must be at least as restricted as the caller, field for field, case-insensitively,
   treating a **missing** target entry as *less* restricted rather than equal.

Check (3) is what makes the fix complete rather than merely narrower: permissions and restrictions
are independent axes, so two admins can hold an identical permission set while one is restricted and
the other is not — the scenario §2 describes, which check (2) alone passes.

**The break-glass exemption is load-bearing.** The system-protected admin is exempt because an
unexempted check would fail *closed* if the permission cache were degraded, locking the one account
that exists to recover from that. There is a test for that degraded case specifically, arranging an
empty caller permission list.

**Verified safe for the legitimate path before the gate was written:** `RoleAndAdminSeeder` grants
`SYSTEM_SUPER_ADMIN` every permission with `RestrictedFieldsJson = "[]"`, so a platform super admin
impersonating a tenant admin passes all three checks.

**Behaviour change, stated plainly:** impersonation is now strictly downward. A workflow that
impersonated sideways or upward — a support admin reaching a specialist holding one extra permission
— is now refused. Intended, but visible.

**Verification:** 2991 → 3000 passed / 0 failed. The handler had no test file before. Seven
mutations, seven killed, each check pinned independently (drop the ceiling → 4 failures; drop the
super-admin guard → 1; drop the permission check → 1; drop the restriction check → 2; treat an
absent entry as equal → 2; case-sensitive compare → 1; remove the exemption → 1).
