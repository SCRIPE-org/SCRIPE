# Production Secrets Setup Guide

`SCRIPE-Backend/src/Host/API/appsettings.Production.json` no longer carries real secret
values — every credential in it is an empty string, and the app fails closed at startup
(`SecretValidationExtensions.ValidateProductionSecrets`, wired into `HostConfiguration.cs`) if
a required one is missing when `ASPNETCORE_ENVIRONMENT` is not `Development`. Real values must
be supplied as environment variables on the deployment host (Render, per the configured
`AllowedHosts`/`ServiceDiscovery` URLs) — never committed to a file, even a gitignored one.

## Why

Real secrets sitting in a local JSON file — even one excluded from git — are still plaintext
on disk: readable by anything else with filesystem access, swept into ad-hoc backups, or
pasted into a share by mistake. Environment variables injected by the hosting platform at
deploy time are the standard, portable way to avoid that (works identically on Render, Docker,
Kubernetes, or any other host) without locking the app to a specific cloud vendor's secrets API.

## How the mapping works

.NET's configuration system automatically overlays environment variables on top of
`appsettings.json`, using `__` (double underscore) in place of `:` for nested keys. No code
change is needed to pick up a value once the env var is set — `WebApplication.CreateBuilder`
already includes `AddEnvironmentVariables()` by default, and `Section__Key` overrides
`Section:Key` from any JSON file loaded earlier in the chain.

## Required environment variables (Production / Staging)

Set every one of these on the hosting platform before deploying. The app will refuse to start
and print exactly which ones are missing if any are absent — see `SecretValidationExtensions.cs`.

| Environment variable | Maps to | Notes |
|---|---|---|
| `Jwt__Secret` | `Jwt:Secret` | Min 32 chars. Generate fresh — do not reuse a value that ever sat in the old committed history. |
| `IdEncryption__Key` | `IdEncryption:Key` | Min 32 chars. Rotating this invalidates every previously-encrypted ID currently in use (URLs, stored references) — coordinate before rotating on a live system. |
| `Database__ConnectionString` | `Database:ConnectionString` | Full connection string, including credentials. `Database:Mode` is `Single` in production, so this one string serves every module. |
| `Csrf__Secret` | `Csrf:Secret` | Min 32 chars. |
| `SignupSecurity__HmacKey` | `SignupSecurity:HmacKey` | Signs the self-service signup email-verification token. |
| `Email__Pass` | `Email:Pass` | SMTP app password. Required whenever `Email:Mode` is not `Dev`. |
| `BlobStorage__AwsAccessKey` | `BlobStorage:AwsAccessKey` | Cloudflare R2 access key. Not enforced at startup (media uploads fail per-request instead) — set it before relying on file uploads. |
| `BlobStorage__AwsSecretKey` | `BlobStorage:AwsSecretKey` | Cloudflare R2 secret key. Same as above. |
| `Stripe__SecretKey` | `Stripe:SecretKey` | Currently a `sk_test_...` value — swap for the live key through this same env var when going live, never by editing the JSON file. |
| `Stripe__PublishableKey` | `Stripe:PublishableKey` | Not itself sensitive (shipped to the browser) but kept out of the file for consistency and to avoid drift from the secret key's environment. |
| `Stripe__WebhookSecret` | `Stripe:WebhookSecret` | Verifies incoming Stripe webhook signatures. |
| `Stripe__ConnectWebhookSecret` | `Stripe:ConnectWebhookSecret` | Verifies incoming Stripe Connect webhook signatures. |
| `GeoIp__OriginVerificationSecret` | `GeoIp:OriginVerificationSecret` | Already documented inline in the JSON file; required because `RequireCloudflareOriginVerification` is `true`. |

## Setting these on Render

1. Render dashboard → the service → **Environment**.
2. Add each variable above with its real value.
3. Redeploy (Render restarts the service automatically after an environment change; the new
   `SecretValidationExtensions` check runs on that restart and will surface any variable you
   missed in the deploy logs).

## Credential rotation checklist

The values that were previously in `appsettings.Production.json` were never pushed to git
(the file is gitignored and confirmed untracked), but they did sit in plaintext on local disk.
As routine hygiene, rotate each of the following through its own provider dashboard, then set
the new value via the environment variable above — this session did not do this part, since it
requires access to accounts outside this repository:

- [ ] Database password (SQL Server host)
- [ ] JWT signing secret
- [ ] ID-encryption key (coordinate — see note in the table above)
- [ ] CSRF secret
- [ ] Signup HMAC key
- [ ] Gmail SMTP app password
- [ ] Cloudflare R2 access/secret key pair
- [ ] Stripe keys (lower urgency while still in test mode; still good hygiene)
