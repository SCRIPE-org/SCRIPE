# copy.md — Microcopy & Error-Message Catalog

**To the agent:** Exact strings for the auth flow, in **English + Arabic**, with
tone rules. All user-facing text routes through i18n (`auth.en.ts` / `auth.ar.ts`)
— never hardcode. Errors are **generic and enumeration-safe** by policy
(`security-policy.md`).

---

## 1. Voice & tone

- **Clear, calm, human.** Short sentences. No jargon, no blame.
- **Never reveal whether an account/email/username exists.** Wrong password,
  unknown user, and unverified all read the same.
- **Never leak attempt counts** or which factor failed in a way that aids attack.
- **Actionable.** Every error tells the user what they can do next.
- **Consistent casing.** Sentence case for body; `UPPERCASE` mono only for
  eyebrow labels.
- **Arabic:** natural MSA, RTL; keep codes/URLs/emails LTR inside the sentence.

## 2. Labels & placeholders

| Key | EN | AR |
| --- | --- | --- |
| identifier label | Username or Email | اسم المستخدم أو البريد الإلكتروني |
| identifier placeholder | name@example.com or username | name@example.com أو اسم المستخدم |
| password label | Password | كلمة المرور |
| stay signed in | Stay signed in | إبقَ مسجّلاً |
| forgot password | Forgot password? | هل نسيت كلمة المرور؟ |
| sign in CTA | Sign In | تسجيل الدخول |
| create workspace | Create a workspace | أنشئ مساحة عمل |
| or continue with | OR CONTINUE WITH | أو تابع عبر |

## 3. Inline validation (field-level, on blur/submit)

| Situation | EN |
| --- | --- |
| Empty required field | This field is required. |
| Invalid email | Enter a valid email address. |
| Invalid email/username | Enter a valid email or username. |
| Weak password | Use at least 12 characters. |
| Breached/common password | This password is too common. Choose another. |
| Passwords don't match | Passwords do not match. |
| Name too short | Must be at least 2 characters. |
| Subdomain bad format | Use 3–30 letters, numbers, or hyphens. |
| Subdomain reserved | This name is reserved. |
| Subdomain taken | Already taken — try another. |
| Promo invalid | Invalid promo code. |
| Promo expired | This promo code has expired. |

## 4. Form-level errors (banner, `role="alert"`, generic)

| Situation | EN copy (enumeration-safe) |
| --- | --- |
| Wrong password / unknown user | Incorrect credentials. Please try again. |
| Rate-limited / too many attempts | Too many attempts. Please wait {n}s before trying again. |
| Account locked | This account is locked. Contact your administrator. |
| Workspace suspended/cancelled | This workspace is unavailable: {reason}. |
| 2FA invalid (TOTP) | Invalid authentication code. |
| 2FA invalid (backup) | Invalid backup code. |
| Reset link expired | This reset link has expired. Request a new one. |
| Network / offline | You appear to be offline. Check your connection and retry. |
| Server error (500) | Something went wrong on our end. Please try again. |
| SSO denied at IdP | Sign-in was cancelled or denied. Try again. |
| SSO not provisioned | We couldn't find access for that account. Contact your admin. |

## 5. Enumeration-safe confirmations (always succeed-looking)

| Flow | EN |
| --- | --- |
| Forgot password | If an account exists for {email}, we've sent reset instructions. |
| Magic link | If an account exists, we've sent a one-tap sign-in link to {email}. |
| Email verification (signup) | We sent a 6-digit code to {email}. |

## 6. Screen headings & subs

| Screen | Heading | Sub |
| --- | --- | --- |
| Login (platform) | Welcome back! | Please sign in to continue |
| Login (tenant) | Sign in to {tenant} | {tenant}.scripe.app |
| Workspace picker | Pick a workspace | {email} belongs to {n} workspaces. Choose one to continue. |
| Two-factor | Two-factor authentication | Enter the 6-digit code from your authenticator app |
| Backup code | Two-factor authentication | Enter one of your backup codes |
| Forgot | Forgot password? | Enter your email and we'll send reset instructions. |
| Forgot (sent) | Check your email | — |
| Reset | Set a new password | — |
| Change (forced) | Update your password | You must set a new password before continuing. |
| Magic sent | Check your email | We sent a one-tap sign-in link to {email}. It expires in 10 minutes. |
| Phone OTP | Enter the code | We sent a 6-digit code to your phone. |
| Success | You're signed in | Welcome, {name} · {workspace}. Redirecting… |

## 7. Signup wizard

| Step | Heading | CTA |
| --- | --- | --- |
| Plan | Choose your plan | Choose {plan} / Start free / Contact sales |
| Account | Create your account | Continue → |
| Verify | Verify your email | Verify email |
| Workspace | Name your workspace | Create workspace → / Continue to payment → |
| Payment | Start your {n}-day trial | Start free trial → |
| Provisioning | Setting up your workspace | (progress) |
| Welcome | Welcome to Scripe! | Go to dashboard → |

## 8. Buttons & affordances

- Loading CTA keeps the verb + spinner: "Signing in…", "Verifying…", "Sending…".
- Resend links show a cooldown: "Resend code (30s)".
- Destructive/irreversible actions name the action: "Sign out everywhere".
- Back links: "← Back to login" / "← Back".

## 9. Don'ts

- ❌ "No account found with that email" → ✅ generic "Incorrect credentials."
- ❌ "Wrong password (2 attempts left)" → ✅ "Incorrect credentials."
- ❌ "Email not verified" on login → ✅ generic + resend path elsewhere.
- ❌ Placeholder used as the only label.
- ❌ Hardcoded English in components — always `t('…')`.
