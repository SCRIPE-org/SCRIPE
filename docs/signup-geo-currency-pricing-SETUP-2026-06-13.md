# 🌍 Signup — Country-Locked Pricing & Live FX: Setup & Operations Guide

> **Audience:** you (the operator) + future devs.
> **Date:** 2026-06-13.
> **Scope:** how the signup plan-picker localizes prices to the visitor's country using
> live exchange rates, what you must configure, and how to test it. No API keys required.

---

## 1. What this does (in one paragraph)

When a visitor opens `/signup`, the backend detects their **country**, maps it to a
**currency**, and the plan picker shows every price in that currency — using **live
exchange rates** from a free API (`open.er-api.com`, cached 24h). The currency is
**hard-locked** to the detected country (no manual switcher), and the billing currency
is **re-derived and validated server-side at checkout**, so the displayed currency can
never be exploited to pay a wrong/cheaper price.

```
Visitor IP / CF header ──▶ country (EG) ──▶ currency (EGP) ──▶ live FX (1 USD = 50.85 EGP)
                                                              └─▶ prices shown in EGP, "≈" if FX-converted
```

---

## 2. How country detection works (precedence)

Resolved in `SelfServiceSignupController.ResolveCountryAsync` →
`GeoIpHelper.DetectCountryFromHeaders` → `IGeoLocationService`:

| # | Source | Trusted? | When it fires |
|---|--------|----------|---------------|
| 1 | `CF-IPCountry` header | ✅ Always (Cloudflare sets it at the edge; not client-spoofable) | Behind Cloudflare |
| 2 | `X-Country-Code` / `X-Forwarded-For` | ⚠️ Only if `GeoIp:TrustProxyHeaders=true` | Behind a trusted reverse proxy |
| 3 | `?debugCountry=EG` / `X-Debug-Country` | ⚠️ Only if `GeoIp:AllowDebugCountryOverride=true` | Local dev / QA |
| 4 | Free IP-geo API (`ipwho.is`) on the client IP | best-effort, cached 12h | Any host, if `EnableIpApiFallback=true` |
| 5 | _none_ → defaults to **USD** | — | All of the above failed |

Private/loopback IPs (localhost, `192.168.*`, etc.) are skipped at step 4 — so on a
bare `localhost` with no override you'll see **USD** (expected). Use `?debugCountry=` to test.

---

## 3. ✅ What YOU need to set up

### 3.1 Local development — nothing required
`appsettings.local.json` already ships with `AllowDebugCountryOverride: true`. To preview
localized pricing, just append a query param in the browser / Swagger:

```
GET https://localhost:5035/api/v1/auth/signup/pricing-context?debugCountry=EG
GET https://localhost:5035/api/v1/auth/signup/editions?currency=EGP
```

Or hit the signup page and the wizard will pick it up via the pricing-context call.
(The frontend currently calls pricing-context without the param; to force a country end
to end in dev, temporarily set a default in `appsettings.local.json` or send the
`X-Debug-Country` header from a browser extension.)

### 3.2 Production — pick ONE (recommended order)

**🥇 Option A — Put Cloudflare in front of the API (recommended, free, most secure).**
Cloudflare injects `CF-IPCountry` at the edge; it cannot be spoofed by the client and
needs **zero** outbound API calls. Once the API is proxied through Cloudflare, nothing
else is needed — detection "just works" and is trustworthy enough that the hard currency
lock is safe even against arbitrage on hand-set local prices.
- Cloudflare dashboard → your API hostname → proxied (orange cloud) ON.
- No code/config change required (`CF-IPCountry` is step 1, always trusted).

**🥈 Option B — Rely on the free IP-geo fallback (no Cloudflare).**
Already enabled (`EnableIpApiFallback: true`). The backend calls `https://ipwho.is/{ip}`
once per IP (cached 12h). Works anywhere. Caveats:
- Behind a proxy (e.g. Render), set `GeoIp:TrustProxyHeaders=true` so the **real** client
  IP (`X-Forwarded-For`) is used instead of the proxy's IP — already set in
  `appsettings.Production.json`.
- `X-Forwarded-For` leftmost is technically client-spoofable; since pricing is UX and
  checkout re-validates, the only residual risk is a spoofer choosing a country whose
  **hand-set** local price is cheaper than the FX equivalent. Prefer Option A to remove
  this entirely.

> **No API keys, accounts, or secrets are needed for either option.** `open.er-api.com`
> (FX rates) and `ipwho.is` (geo) are both free and key-less.

### 3.3 `.env` (frontend) — no change needed
Geo detection and FX conversion are **100% backend**. The frontend reads everything from
the existing `pricing-context` / `editions` endpoints via `NEXT_PUBLIC_API_URL`. None of
`.env`, `.env.local`, `.env.development`, `.env.production`, `.env.example` need new keys.

---

## 4. Configuration reference — `GeoIp` section

Added to **all** backend settings files: `appsettings.json`, `appsettings.local.json`,
`appsettings.Production.json`, `appsettings.example.json`,
`appsettings.Oracle.example.json`, `appsettings.PostgreSQL.example.json`.

```jsonc
"GeoIp": {
  "EnableIpApiFallback": true,        // call ipwho.is when no header resolved the country
  "IpApiProviderUrl": "https://ipwho.is", // free, no-key; must return { "country_code": "XX" }
  "CacheHours": 12,                   // per-IP cache TTL (IP→country is stable)
  "RequestTimeoutSeconds": 5,         // outbound geo call timeout
  "TrustProxyHeaders": false,         // true ONLY behind a trusted reverse proxy/CDN
  "AllowDebugCountryOverride": false  // true ONLY in dev/QA (honors ?debugCountry / X-Debug-Country)
}
```

| Environment | `TrustProxyHeaders` | `AllowDebugCountryOverride` | Notes |
|---|---|---|---|
| `appsettings.json` (base) | `false` | `false` | Safe defaults |
| `appsettings.local.json` (dev) | `false` | **`true`** | Lets you test with `?debugCountry=EG` |
| `appsettings.Production.json` | **`true`** | `false` | Behind proxy/CDN; CF-IPCountry still always trusted |

**Alternative free providers** (swap `IpApiProviderUrl`, all return `country_code`, all no-key):
`https://ipwho.is` (default), `https://ipapi.co` (1k/day), `https://freeipapi.com`.

---

## 5. Currency hard-lock (what changed in the UX)

- The plan picker no longer has a currency **dropdown**. It shows a read-only
  `BillingCurrencyBadge`: flag + symbol + code + "based on your location".
- Currency = the detected country's currency. To change it, the visitor's detected
  country must change (VPN / actual location).
- **Security:** `RegisterSelfServiceSagaHandler` now derives the checkout currency from
  the **server-detected** country only — it no longer trusts the client-submitted
  `region`. This closes a price-arbitrage hole.

---

## 6. How to verify (smoke test)

1. **FX rates load:** `GET /api/v1/auth/signup/pricing-context` → `supportedCurrencies[]`
   each has a non-1 `rateFromUsd` for non-USD currencies (e.g. EGP ≈ 50). If all are `1`,
   the FX API is unreachable → it falls back to the hardcoded table in `CurrencyExchangeService`.
2. **Country detected (dev):** `GET /api/v1/auth/signup/pricing-context?debugCountry=EG`
   → `detectedCountry: "EG"`, `recommendedCurrency: "EGP"`.
3. **Prices convert:** `GET /api/v1/auth/signup/editions?currency=EGP` → `monthlyPrice`
   is the USD price × rate (e.g. $20 → ~1017 EGP). Non-seeded currencies are flagged
   "≈ Approx." in the UI.
4. **Hard lock:** open `/signup`, reach the plan step → the currency badge shows the
   detected currency with a "Detected" pill and **no dropdown**.
5. **Recommendation reasons:** finish the 3 discovery questions → the recommended plan
   card shows a "Why we recommend this" list (e.g. "Fits a small team", "Tailored to your
   industry").

---

## 7. Files touched (for review)

**Backend**
- `Core.Application/Abstractions/IGeoLocationService.cs` *(new)*
- `Core.Application/Abstractions/GeoIpOptions.cs` *(new)*
- `Core.Infrastructure/Services/GeoLocationService.cs` *(new — ipwho.is + cache + private-IP guard)*
- `Core.Infrastructure/DependencyInjection.cs` *(register options + typed HttpClient)*
- `Host/API/Helpers/GeoIpHelper.cs` *(config-aware layered header detection + client-IP extractor)*
- `Host/API/Controllers/Auth/SelfServiceSignupController.cs` *(inject geo svc; `ResolveCountryAsync`)*
- `Host/API/Handlers/RegisterSelfServiceSagaHandler.cs` *(currency from server country, not client)*
- `appsettings*.json` ×6 *(new `GeoIp` section)*

**Frontend**
- `signup/src/data/helpers/currencyGeo.ts` *(new — single source for currency→country + flag)*
- `signup/src/presentation/components/BillingCurrencyBadge.tsx` *(new — read-only currency indicator)*
- `BillingCountrySelector.tsx` *(deleted — replaced by the badge)*
- `PlanPickerStep.tsx`, `SignupView.tsx`, `PlanCard.tsx`, `DiscoveryStep.tsx`,
  `useSignupWizardState.ts` + entities/models/repository *(reasons threading, hard-lock, hint)*
- `locales/signup.en.ts` + `signup.ar.ts` *(currencyLockedNote, whyRecommended, recommendation.reason.*)*

---

## 8. Known follow-ups (not blockers)

- `PlanPickerStep` still derives "is this price FX-converted?" from a hardcoded
  `SEEDED_CURRENCIES` set (`USD/EUR/SAR/EGP`) that mirrors `EditionSeeder`. If you add a
  hand-set currency to the seeder, update that set — or (cleaner) return an
  `isPriceFxConverted` flag per edition from the backend.
- Q3 priority options are still client-side lists (`discoveryConstants.ts`), not derived
  from the live feature catalog.
