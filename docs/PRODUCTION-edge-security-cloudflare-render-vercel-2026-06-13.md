# 🔐 SCRIPE Production Edge Security & Deployment Runbook

> **Architecture of record:** `Client → Cloudflare → api.scripe.org → Render`
> **Date:** 2026-06-13 · **Owner:** Platform / Security
> **Why this lives in `docs/` (not the frontend docs portal):** it contains secret
> placeholders and operational runbook steps that must **never** ship to the public
> `admin.scripe.org` docs site. Treat it as internal ops documentation.

---

## 0. TL;DR — what changed in the app

| Control | Behavior |
|---|---|
| **Cloudflare origin verification** | In production, every non-health request MUST carry a secret header (`X-Scripe-Origin-Verify`) that Cloudflare injects at the edge. Missing/invalid → **403**. Fail-closed at startup if the secret is unset. |
| **Edge-header trust gating** | `CF-IPCountry`, `CF-Connecting-IP`, `X-Forwarded-For` are trusted **only after** origin verification succeeds. A request that didn't transit Cloudflare cannot spoof its country. |
| **Country-locked pricing** | Country + currency are re-derived **server-side**; client-submitted country/region/currency/price/discount/amount are **never trusted**. Checkout uses a server-computed amount + the pre-synced Stripe catalog Price + an immutable price snapshot on the `PendingPayment` subscription. |
| **Hardened CORS** | HTTPS-only, exact origins + label-boundary wildcard subdomains, lookalike-safe, no `AllowAnyOrigin`-with-credentials. |
| **Debug country override** | `?debugCountry=EG` / `X-Debug-Country` works **only** in Development/QA (`GeoIp:AllowDebugCountryOverride`), never in production. |
| **Health probes** | `/health/live`, `/health/ready`, `/health/startup` bypass origin verification (Render calls them directly). |

All values are **placeholders** until you provide the real ones (see §8).

---

## 1. Security design (how it works)

```
                 ┌─────────────────────────────────────────────────────────┐
  Browser ──────▶│ Cloudflare (proxied, orange cloud)                       │
  (SPA on        │  • adds CF-IPCountry (edge geo, not spoofable)           │
   admin/scripe) │  • Transform Rule adds:  X-Scripe-Origin-Verify: <secret>│
                 └───────────────┬─────────────────────────────────────────┘
                                 │  HTTPS (Full strict)
                                 ▼
                         api.scripe.org  (Render custom domain)
                                 │
                  ┌──────────────▼───────────────────────────────────────┐
                  │ ASP.NET pipeline                                       │
                  │  ForwardedHeaders → … → CORS →                         │
                  │  CloudflareOriginVerificationMiddleware  ◀── 403 here  │
                  │     if secret missing/invalid (except health probes)   │
                  │  → rate limit → auth → controllers                     │
                  │  GeoIpHelper trusts CF-IPCountry ONLY if verified      │
                  └───────────────────────────────────────────────────────┘
```

- **Middleware order:** runs *after* CORS (so browser preflights succeed) and *before*
  rate limiting / auth / controllers, so unverified traffic is rejected before it can
  consume buckets, touch auth, or reach business logic.
- **Fixed-time comparison:** the secret is compared with
  `CryptographicOperations.FixedTimeEquals` — no timing oracle. The secret is **never logged**.
- **Fail-closed:** if `GeoIp:RequireCloudflareOriginVerification=true` and the secret is
  empty, the app throws at startup (mirrors the existing CORS fail-closed guard).
- **Direct-to-origin hits** (someone finds the `*.onrender.com` URL) lack the header → 403.
  Disable the public onrender domain after cutover for defense-in-depth (§3).

---

## 2. Cloudflare

DNS is **delegated to Cloudflare** (authoritative); Squarespace stays the registrar (§5).

1. **Add the zone** `scripe.org` in Cloudflare → it gives you 2 nameservers (record them in §8).
2. **DNS records (proxied = orange cloud):**
   - `api` → CNAME → `<RENDER_ORIGIN_HOST>` (e.g. `scripe-backend-xxxx.onrender.com`) — **Proxied**.
   - `admin`, `@`, `www` → your Vercel targets (Vercel will tell you CNAME/A) — proxied or per Vercel's guidance.
   - `*.admin` → tenant wildcard (CNAME to your platform target) — **do not blindly change** (§4).
3. **SSL/TLS → Overview:** set mode to **Full (strict)**. (Render serves a valid cert on the
   custom domain, so strict works and prevents downgrade/MITM.)
4. **SSL/TLS → Edge Certificates:** enable **Always Use HTTPS** and **TLS 1.3**. Enable HSTS
   only after you've confirmed HTTPS everywhere (the app also emits HSTS in production).
5. **IP Geolocation:** SSL/TLS or Network → enable **"Add visitor location headers" / IP
   Geolocation** so `CF-IPCountry` is added on every request.
6. **Cache:** add a **Cache Rule** for `api.scripe.org` → **Bypass cache** (APIs must never be
   edge-cached). The SPA hosts (admin/scripe.org on Vercel) can keep normal caching.
7. **Origin verification header (the key control):**
   - Rules → **Transform Rules → Modify Request Header → Create**.
   - When incoming requests match `Hostname equals api.scripe.org`,
     **Set static** header `X-Scripe-Origin-Verify` = `<ORIGIN_VERIFICATION_SECRET>`.
   - (Optional hardening: also create a WAF rule that blocks requests where the client
     somehow already sent `X-Scripe-Origin-Verify` *to* Cloudflare — Transform "Set static"
     overwrites it anyway, so this is belt-and-suspenders.)

### Secret rotation procedure (zero downtime)
The app accepts exactly one secret at a time, so rotate in this order:
1. Generate a new strong secret: `openssl rand -base64 48`.
2. **Render:** add/update `GeoIp__OriginVerificationSecret` = new value → wait for deploy to go live.
3. **Cloudflare:** update the Transform Rule header value to the new secret.
4. Verify (browser through Cloudflare works; direct-to-origin still 403s).
5. Because steps 2–3 briefly differ, do them within a short window during low traffic, or
   temporarily run a second Cloudflare rule with the old value until the Render deploy is live,
   then remove it. (A future enhancement could accept a comma-separated secret list for
   make-before-break rotation — not implemented today.)

---

## 3. Render (backend origin)

1. **Custom domain:** Service → Settings → Custom Domains → add `api.scripe.org`. Render shows
   the CNAME target → put it in Cloudflare (`api` record, proxied). Render issues its own TLS cert.
2. **Environment variables** (Service → Environment) — add:
   ```
   ASPNETCORE_ENVIRONMENT=Production
   GeoIp__RequireCloudflareOriginVerification=true
   GeoIp__OriginVerificationHeaderName=X-Scripe-Origin-Verify
   GeoIp__OriginVerificationSecret=<ORIGIN_VERIFICATION_SECRET>
   GeoIp__TrustProxyHeaders=true
   GeoIp__EnableIpApiFallback=true
   GeoIp__AllowDebugCountryOverride=false
   # After cutover (onrender disabled): AllowedHosts=api.scripe.org
   # During cutover include the render host: AllowedHosts=api.scripe.org;<RENDER_ORIGIN_HOST>
   ```
   (Plus the existing production secrets: `Jwt__Secret`, `IdEncryption__Key`, DB, Stripe, etc.)
3. **Health checks:** Render → Settings → **Health Check Path** = `/health/ready` (or
   `/health/live` for a pure liveness probe). These bypass origin verification by design, so
   Render's direct checks keep working.
4. **Disable the public onrender.com domain — ONLY after validation:** confirm
   `https://api.scripe.org/health/ready` is green through Cloudflare AND that direct origin hits
   to business endpoints return 403, then remove/disable the default `onrender.com` domain (or
   keep it but rely on origin verification). Until then, keep `<RENDER_ORIGIN_HOST>` in
   `AllowedHosts` so health checks don't 400.

---

## 4. Vercel (frontend)

1. **Environment variable:** `NEXT_PUBLIC_API_URL=https://api.scripe.org` (Production scope).
2. **Domains:** keep `admin.scripe.org` and the tenant wildcard `*.admin.scripe.org` exactly as
   configured. **Do not blindly modify the wildcard tenant-domain configuration** — changing it
   can break live tenant subdomains. Add `scripe.org` + `www.scripe.org` for the marketing/app
   surface as needed.
3. Redeploy so the new `NEXT_PUBLIC_API_URL` is baked into the client bundle.
4. The frontend needs **no** geo/secret config — geo + FX + origin verification are 100% backend.

---

## 5. Squarespace (registrar) + Google Workspace (email)

- **Squarespace stays the registrar.** Only the **nameservers** change to Cloudflare's
  (`CLOUDFLARE_NAMESERVER_1/2`). Domain ownership/billing is unaffected.
- **Before flipping nameservers, copy ALL existing DNS into Cloudflare** so nothing drops —
  especially **Google Workspace email records**:
  - **MX** records (e.g. `aspmx.l.google.com`, etc.) — set DNS-only (grey cloud); never proxy MX.
  - **SPF** (`TXT v=spf1 include:_spf.google.com ~all`)
  - **DKIM** (`google._domainkey` TXT/CNAME)
  - **DMARC** (`_dmarc` TXT)
  - Any **Google site-verification** TXT and Squarespace verification records.
- Email records must be **DNS-only (not proxied)**. Only `api`/`admin`/web hosts are proxied.
- After nameserver propagation, send/receive a test email and verify MX/SPF/DKIM/DMARC with a
  mail tester before considering cutover done.

---

## 6. Validation checklist (run in order)

1. `https://api.scripe.org/health/ready` → 200 (through Cloudflare).
2. `https://api.scripe.org/api/v1/auth/signup/pricing-context` from the browser/SPA → 200 with
   `detectedCountry` populated and `recommendedCurrency` localized (e.g. `EGP` from Egypt).
3. Direct origin hit **without** the header (curl the render host) on a business endpoint → **403**.
4. SPA on `admin.scripe.org` can call the API (CORS ok); a random origin cannot.
5. Email round-trip works (Google Workspace intact).
6. Stripe checkout still completes (currency = server-detected country's currency).

---

## 7. Local development (unchanged, never broken)

- `appsettings.local.json`: `RequireCloudflareOriginVerification=false`,
  `AllowDebugCountryOverride=true`. No secret needed; no requests rejected.
- Force a country for testing:
  `GET https://localhost:5035/api/v1/auth/signup/pricing-context?debugCountry=EG`
  (or header `X-Debug-Country: EG`).

---

## 8. Values Required From Operator

Provide these and I'll finalize config (do **not** paste real secrets into source/commits):

```text
RENDER_ORIGIN_HOST=            # e.g. scripe-backend-xxxx.onrender.com (Render custom-domain CNAME target)
CLOUDFLARE_NAMESERVER_1=       # given by Cloudflare when you add the zone
CLOUDFLARE_NAMESERVER_2=
ORIGIN_VERIFICATION_SECRET=    # openssl rand -base64 48  → set in Render env + Cloudflare Transform Rule
CLOUDFLARE_ZONE_ID=            # optional — only for API-driven DNS/rule automation
CLOUDFLARE_ACCOUNT_ID=         # optional
CLOUDFLARE_API_TOKEN=          # optional — NOT used by the app at runtime; for tooling/automation only
```

> **Cloudflare API credentials are OPTIONAL and are NOT required at application runtime.**
> The app only needs `GeoIp__OriginVerificationSecret`. Zone/Account IDs + API token are only
> if you later automate DNS/Transform-Rule management — keep them out of the app entirely.

### App runtime env (Render) — required
```text
ASPNETCORE_ENVIRONMENT=Production
GeoIp__RequireCloudflareOriginVerification=true
GeoIp__OriginVerificationHeaderName=X-Scripe-Origin-Verify
GeoIp__OriginVerificationSecret=<ORIGIN_VERIFICATION_SECRET>
GeoIp__TrustProxyHeaders=true
GeoIp__EnableIpApiFallback=true
GeoIp__AllowDebugCountryOverride=false
AllowedHosts=api.scripe.org            # (or "api.scripe.org;<RENDER_ORIGIN_HOST>" during cutover)
```

---

## 9. Rollback

- **App breaks after deploy (everything 403):** set `GeoIp__RequireCloudflareOriginVerification=false`
  on Render and redeploy — verification is disabled instantly while you debug the Transform Rule.
  (Re-enable once the header matches.)
- **CORS blocks the SPA:** add the origin to `Cors:AllowedOrigins` (env
  `Cors__AllowedOrigins__N=https://...`) and redeploy. Never switch to AllowAnyOrigin+credentials.
- **Health checks failing on Render:** ensure `AllowedHosts` includes the host Render uses, and
  the health path is one of `/health/live` `/health/ready` `/health/startup`.
- **DNS/email problems after nameserver flip:** revert nameservers at Squarespace to the previous
  values (keep a copy before flipping); propagation restores the old zone.
- **Full revert of this change set:** the new behavior is gated entirely by
  `GeoIp__RequireCloudflareOriginVerification`. With it `false`, the app behaves exactly as before
  (geo fallback + USD), so a config flip is a complete functional rollback without redeploying code.

---

## 10. Residual risks (known, accepted)

- **ForwardedHeaders trusts any proxy** (`KnownProxies.Clear()`) — pre-existing, required for
  Render's dynamic proxy IPs. Mitigated because unverified requests are 403'd before any
  IP-based decision in production. Revisit if you move off Cloudflare.
- **Single active origin secret** — rotation has a brief make-before-break window (see §2). A
  multi-secret list could remove it.
- **Wildcard CORS depth** — `https://*.admin.scripe.org` allows any-depth subdomain by design
  (tenant subdomains). Tenant *custom* domains must be added to `Cors:AllowedOrigins` explicitly.
- **IP-geo provider (`ipwho.is`)** is best-effort and rate-limited; on failure the app falls back
  to USD. Cloudflare's `CF-IPCountry` is the primary, authoritative source in production.
