# SCRIPE • Executive Profile & Security Architecture Transfer Specification
## Complete Blueprint for Migrating the MMC Enterprise Profile, FIDO2/Passkey Vault, Session Control & Compliance Suite to SCRIPE B2B/B2B2C SaaS

> **Author:** Antigravity AI Engineering & Senior Architecture Pair  
> **Source Platform:** MMC (Military Management Center • Defense Logistics & Enterprise Operations)  
> **Target Platform:** SCRIPE (`F:\Projects\SCRIPE` • Sports Academy OS, Coach Intelligence & Enterprise B2B/B2B2C Platform)  
> **Date:** November 2026  
> **Status:** Architecture Reference Standard • Production Ready

---

## 1. Executive Summary & Core Transfer Thesis

### 1.1 The Fork & Transcend Philosophy
The MMC platform underwent a comprehensive architectural overhaul of its user profile, cryptographic authentication, and security infrastructure. Every legacy mock, brittle dialog, non-compliant CSS class, and broken challenge handshake was eliminated and replaced with a zero-exception, Clean Architecture-driven, FIDO2-compliant enterprise security suite.

**SCRIPE** (`F:\Projects\SCRIPE`) is the commercial sister platform of MMC. While MMC serves defense logistics and command operations, SCRIPE is designed for **high-scale B2B and B2B2C SaaS** (headquartered around the Football Academy OS, Club Intelligence, and multi-tenant commercial organizations). 

The goal of this specification is to provide the exact, granular, copy-and-adapt blueprint so that SCRIPE inherits 100% of the architectural rigor, biometric passkey capabilities, session kill-cluster control, and layout elegance developed in MMC, while seamlessly adopting SCRIPE’s **Relay vNext** visual language (Signal Lime, Carbon, Graphite, Mineral Silver) and multi-tenant enterprise terminology.

```
┌────────────────────────────────────────────────────────────────────────┐
│                   MMC DEFENSE PLATFORM (Source)                       │
│  - Military Units & Command HQs          - Tactical Night Theme       │
│  - Call signs & Military IDs             - Forensic Blackbox Audit    │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ TRANSLATION & PORTING
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   SCRIPE B2B/B2B2C PLATFORM (Target)                   │
│  - Academies, Clubs & Enterprise Tenants - SCRIPE Relay vNext (Lime)   │
│  - Staff Codes, Coach Handles & Roles    - Enterprise Compliance Audit │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Terminology & Concept Translation Matrix

When transferring assets and code from MMC to SCRIPE, apply this strict ontological mapping:

| MMC Concept (Defense Logistics) | SCRIPE Concept (B2B / B2B2C SaaS) | Context & Justification |
|---|---|---|
| **Unit / Command HQ** | **Academy / Organization / Club** | Hard organizational and security boundary (`UnitId` → `TenantId` or `OrganizationId`). |
| **Operational Node** | **Facility / Campus / Training Ground** | Physical operational site or branch where activities take place. |
| **Call sign (`@superadmin`)** | **User Handle (`@coach_alex`)** | Unique platform username identifier. |
| **Military ID (`#MMC-VRK0PM`)** | **Staff / Member ID (`#SCR-8820X`)** | Immutable corporate identification code. |
| **Active • On Duty** | **Active • In Session / On Pitch** | Presence status indicator (Duty status vs Active coaching/admin status). |
| **Dossier & Personal Details** | **Executive Dossier & Bio** | Personal contact info, coaching badges, professional credentials. |
| **Security & Cryptographic Vault** | **Security & Identity Vault** | Password rotation, TOTP 2FA, FIDO2 Passkeys. |
| **Defense Key (Legacy mock)** | **Enterprise Security Key (Hardware FIDO2)** | Phishing-resistant WebAuthn token (YubiKey, Titan). |
| **Forensic Blackbox Audit** | **Enterprise Compliance Audit Trail** | Tamper-evident SOC2-compliant system and security activity log. |
| **Active Console Fleet** | **Active Workstations & Sessions** | Real-time concurrent login sessions with instant kill capability. |
| **Tactical Preferences & Audio** | **Workstation Preferences & Accessibility**| Theme (Dark/Light/System), Accent hues, Density, Locale (EN/AR). |
| **Tactical Night / Gold Palette** | **SCRIPE Relay vNext (Signal Lime & Carbon)**| Matte slate, Mineral Silver, Signal Lime (`#10b981` / `#84cc16`), deep carbon surfaces. |

---

## 3. What Was Deleted, Refactored & Eliminated

Before building or porting features into SCRIPE, engineering teams must understand the **anti-patterns that were eliminated in MMC** so they are never recreated in SCRIPE:

### 3.1 The "Fake Defense Key" Mock Graveyard
* **The Legacy Anti-Pattern:** A mock toggle or button that simulated a "defense key" without performing any cryptographic operations, leaving users with non-working UI and zero authentication value.
* **The Clean Replacement:** A genuine W3C WebAuthn Level 3 implementation backed by `Fido2NetLib` on ASP.NET Core and `navigator.credentials.create` / `get` on the frontend. Hardware keys (YubiKey 5, Titan) and platform authenticators (Windows Hello, Touch ID, Google Password Manager) now complete real ECDSA (ES256) and RSA (RS256) challenge-response handshakes.

### 3.2 WebAuthn Base64 Challenge Padding Mismatch
* **The Bug:** .NET’s `Convert.ToBase64String()` outputs standard Base64 with `==` padding (e.g. `iOazQkEcbhHokMs9HyJF3w==`). In contrast, W3C WebAuthn `clientDataJSON.challenge` is returned by all browsers as **URL-safe unpadded Base64** (e.g. `iOazQkEcbhHokMs9HyJF3w`). Cache lookups previously searched for the unpadded string, missed the padded cache key, and rejected valid logins with:
  ```json
  { "error": "Passkey assertion challenge has expired or is invalid. Please retry sign-in." }
  ```
* **The Permanent Architectural Fix:**
  1. The server stores **both** `stdBase64` and `b64Url` keys in `IMemoryCache`:
     ```csharp
     var stdBase64 = Convert.ToBase64String(options.Challenge);
     var b64Url = stdBase64.TrimEnd('=').Replace('+', '-').Replace('/', '_');
     _cache.Set($"passkey_assertion_challenge:{stdBase64}", options, ChallengeExpiry);
     _cache.Set($"passkey_assertion_challenge:{b64Url}", options, ChallengeExpiry);
     ```
  2. The verifier calculates padding dynamically before querying:
     ```csharp
     var padded = b64Url.Replace('-', '+').Replace('_', '/');
     padded = padded.PadRight(padded.Length + (4 - padded.Length % 4) % 4, '=');
     ```

### 3.3 Strict Reference Type Rejections on `ClientExtensionResults`
* **The Bug:** Direct binding of third-party `AuthenticatorAttestationRawResponse` models caused ASP.NET Core model validation to reject incoming browser payloads with `HTTP 400 Bad Request: The ClientExtensionResults field is required`, because some browsers omit extension dictionaries or send empty objects.
* **The Fix:** Introduction of tolerant transfer DTOs (`PasskeyAttestationInputDto`, `PasskeyAssertionInputDto`) where `ClientExtensionResults` is an optional `object?`, converting cleanly via `.ToRaw()`.

### 3.4 Unconstrained SVG Monster Scaling Bug
* **The Bug:** Writing unofficial or non-existent Tailwind utility classes such as `className="h-4.5 w-4.5"` on raw `<svg>` elements caused the browser to ignore the height/width rules. In flex containers, the SVG expanded to fill the entire card, ballooning into a 250px+ giant icon that pushed all labels off-screen.
* **The Rule:** In SCRIPE, **never use unconstrained raw `<svg>` tags**. Always use Lucide React icons with explicit attributes and inline fallback styles:
  ```tsx
  <Fingerprint
    className="h-4 w-4 shrink-0"
    style={{ width: 18, height: 18, minWidth: 18, minHeight: 18, color: iconColor }}
  />
  ```

### 3.5 Hardcoded Dark Mode CSS Tokens
* **The Bug:** Hardcoded color classes like `bg-[#10141a]` or `text-white/90` caused light-mode screens to show pitch-black buttons and unreadable dividers.
* **The Fix:** All surfaces, borders, text, and icons strictly consume dynamic HSL variables or semantic tokens from `SettingsProvider` and `useTheme()`.

### 3.6 OEM Hardware Hardcoding
* **The Bug:** Hardcoding phone manufacturer names (such as "Honor") in enrollment screens.
* **The Fix:** W3C-standard generic classifications: `"Android / iPhone"`, `"Phone or Tablet (Camera & Bluetooth)"`, and `"Physical FIDO2 Key"`.

---

## 4. Complete Architecture Map of the Suite

The suite is comprised of 6 interconnected domains in the frontend, backed by dedicated CQRS handlers and services in the backend:

```
┌────────────────────────────────────────────────────────────────────────┐
│                   ACCOUNT CONSOLE & PROFILE ROUTING                     │
├───────────────────┬────────────────────────────────────────────────────┤
│ Route             │ View & Responsibility                              │
├───────────────────┼────────────────────────────────────────────────────┤
│ /profile          │ Personal Dossier, Bio, Contact, Org Affiliation   │
│ /profile/security │ Password Rotation, TOTP 2FA Wizard, FIDO2 Passkeys │
│ /profile/integrations│ Connected OAuth2/SAML IdPs, Federation Tokens   │
│ /profile/sessions │ Real-time Active Sessions, Kill-Cluster Action    │
│ /profile/activity │ Tamper-evident Audit Trail, Forensic JSON Drawer   │
│ /profile/preferences│ Theming, HSL Accents, Density, EN/AR Locales     │
└───────────────────┴────────────────────────────────────────────────────┘
```

---

## 5. Frontend Implementation Architecture

### 5.1 Sub-Module Directory Topology (Next.js 16)
In SCRIPE, structure `SCRIPE-Frontend/src/modules/profile/` following the Clean Architecture sub-module standard:

```
src/modules/profile/
├── index.ts                               # Public exports
├── di.ts                                  # DI container bindings
├── locales/
│   ├── profile.en.ts                      # English dictionary
│   └── profile.ar.ts                      # Arabic dictionary (100% parity)
└── src/
    ├── application/
    │   ├── dtos/                          # Profile, Session, Audit DTOs
    │   └── services/                      # IProfileService, ISecurityService
    ├── domain/
    │   └── models/                        # Enums, UserProfile, PasskeyCredential
    ├── infrastructure/
    │   └── repositories/                  # ProfileRepository (calls IApiService)
    └── presentation/
        ├── components/
        │   ├── ProfileRailLayout.tsx      # Persistent Command Console Layout
        │   ├── EnrollPasskeyModal.tsx     # 3-Option Passkey Enrollment Modal
        │   ├── TwoFactorWizardModal.tsx   # TOTP 2FA QR Code & Recovery Wizard
        │   └── ForensicPayloadDrawer.tsx  # Tamper-evident Audit JSON Inspector
        ├── viewmodels/
        │   ├── use-profile-dossier-vm.ts  # Personal Details ViewModel
        │   ├── use-security-vault-vm.ts   # Passkeys, 2FA, Password ViewModel
        │   ├── use-sessions-fleet-vm.ts   # Session List & Revocation ViewModel
        │   ├── use-audit-trail-vm.ts      # Filterable Activity Log ViewModel
        │   └── use-preferences-vm.ts      # Theme, HSL Accents, Ergonomics ViewModel
        └── views/
            ├── ProfileDossierView.tsx     # Main Profile View
            ├── ProfileSecurityView.tsx    # Security & Passkeys View
            ├── ProfileIntegrationsView.tsx# SSO & Connected Apps View
            ├── ProfileSessionsView.tsx    # Live Session Fleet View
            ├── ProfileActivityView.tsx    # Audit Log View
            └── ProfilePreferencesView.tsx # Ergonomics & Accessibility View
```

### 5.2 Layout Rail Architecture (`ProfileRailLayout.tsx`)
The user navigation rail provides immediate operational context and zero-latency switching between sub-views:

```tsx
// Key Anatomy of ProfileRailLayout:
<div className="flex flex-col lg:flex-row gap-6">
  {/* Left Rail (300px fixed on desktop) */}
  <aside className="w-full lg:w-72 shrink-0 space-y-4">
    {/* Identity Badge Card */}
    <Card className="p-4 border-border/70 bg-card">
      <Avatar className="h-16 w-16 border-2 border-primary" />
      <h3 className="font-bold text-foreground mt-2">{user.fullName}</h3>
      <div className="flex items-center gap-2 mt-1">
        <Badge variant="outline" className="text-emerald-500 border-emerald-500/30">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 me-1.5 animate-pulse" />
          Active • On Duty
        </Badge>
      </div>
      <div className="text-xs text-muted-foreground mt-2 font-mono">
        Staff Code: {user.staffCode}
      </div>
    </Card>

    {/* Navigation Links */}
    <nav className="space-y-1">
      {navItems.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
            pathname === item.href
              ? "bg-primary text-primary-foreground font-semibold"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <item.icon className="h-4 w-4 shrink-0" />
          <span>{item.label}</span>
        </Link>
      ))}
    </nav>
  </aside>

  {/* Main Active Panel */}
  <main className="flex-1 min-w-0">
    {children}
  </main>
</div>
```

### 5.3 Three-Tier Passkey Enrollment Modal (`EnrollPasskeyModal.tsx`)
The passkey enrollment modal presents three distinct, standards-compliant paths:

1. **Option A: This Computer / Workstation (`mode="platform"`)**
   * Invokes native platform authenticators: Windows Hello (PIN, Fingerprint, Facial Recognition) or macOS Touch ID.
   * If Google Chrome is active, it seamlessly offers Google Password Manager without requiring USB keys.
2. **Option B: Phone or Tablet (`mode="hybrid"`)**
   * Generates a FIDO Hybrid (CaBLE) handshake.
   * Displays a browser-native QR code that the user scans using their smartphone camera (Android or iOS) to pair via Bluetooth.
3. **Option C: Physical USB / NFC Security Key (`mode="security-key"`)**
   * Prompts the user to plug in a hardware FIDO2 token (YubiKey, Titan) and touch the sensor contact.

---

## 6. Backend Implementation Architecture (.NET 10)

### 6.1 Entity Domain Models (`Identity.Domain`)

#### `PasskeyCredential.cs`
```csharp
namespace Identity.Domain.Entities;

public sealed class PasskeyCredential : AuditableEntity
{
    public Guid UserId { get; set; }
    public string DisplayName { get; set; } = string.Empty;
    public byte[] CredentialId { get; set; } = Array.Empty<byte>();
    public byte[] PublicKey { get; set; } = Array.Empty<byte>();
    public uint SignatureCounter { get; set; }
    public Guid AaGuid { get; set; }
    public string DeviceType { get; set; } = "passkey"; // passkey | security_key
    public DateTime? LastUsedAt { get; set; }

    public void UpdateUsage(uint newCounter)
    {
        SignatureCounter = newCounter;
        LastUsedAt = DateTime.UtcNow;
    }
}
```

#### `UserSession.cs` (or Refresh Token Model)
```csharp
namespace Identity.Domain.Entities;

public sealed class UserSession : AuditableEntity
{
    public Guid UserId { get; set; }
    public string TokenHash { get; set; } = string.Empty;
    public string DeviceInfo { get; set; } = string.Empty;
    public string IpAddress { get; set; } = string.Empty;
    public string? City { get; set; }
    public string? Country { get; set; }
    public DateTime ExpiresAt { get; set; }
    public bool IsRevoked { get; set; }
    public DateTime? RevokedAt { get; set; }

    public bool IsActive => !IsRevoked && ExpiresAt > DateTime.UtcNow;
}
```

### 6.2 Passkey Service Engine (`PasskeyService.cs`)
Key invariants implemented in `Identity.Infrastructure`:

```csharp
public sealed class PasskeyService : IPasskeyService
{
    private readonly IFido2 _fido2;
    private readonly IMemoryCache _cache;
    private readonly IPasskeyRepository _passkeyRepository;
    private readonly IUnitOfWork _unitOfWork;
    private static readonly TimeSpan ChallengeExpiry = TimeSpan.FromMinutes(5);

    // 1. Dual-Index Challenge Caching
    public async Task<AssertionOptions> GenerateLoginOptionsAsync(string? username = null, CancellationToken ct = default)
    {
        // ... build options ...
        var stdBase64 = Convert.ToBase64String(options.Challenge);
        var b64Url = stdBase64.TrimEnd('=').Replace('+', '-').Replace('/', '_');
        
        _cache.Set($"passkey_assertion_challenge:{stdBase64}", options, ChallengeExpiry);
        _cache.Set($"passkey_assertion_challenge:{b64Url}", options, ChallengeExpiry);
        return options;
    }

    // 2. Normalized Challenge Verification
    public async Task<Result<(User, PasskeyCredential)>> VerifyLoginAsync(
        AuthenticatorAssertionRawResponse clientResponse,
        CancellationToken ct = default)
    {
        var clientDataDoc = JsonDocument.Parse(clientResponse.Response.ClientDataJson);
        var challengeBase64 = clientDataDoc.RootElement.GetProperty("challenge").GetString();

        AssertionOptions? origOptions = null;
        if (!string.IsNullOrEmpty(challengeBase64))
        {
            var b64Url = challengeBase64.Trim().TrimEnd('=').Replace('+', '-').Replace('/', '_');
            var padded = b64Url.Replace('-', '+').Replace('_', '/');
            padded = padded.PadRight(padded.Length + (4 - padded.Length % 4) % 4, '=');

            if (!_cache.TryGetValue($"passkey_assertion_challenge:{b64Url}", out origOptions)
                && !_cache.TryGetValue($"passkey_assertion_challenge:{padded}", out origOptions)
                && !_cache.TryGetValue($"passkey_assertion_challenge:{challengeBase64}", out origOptions))
            {
                origOptions = null;
            }
        }

        if (origOptions == null)
        {
            return Result.Failure<(User, PasskeyCredential)>(
                Error.Validation("Passkey.Expired", "Passkey assertion challenge has expired or is invalid. Please retry sign-in.")
            );
        }

        // Complete cryptographic signature assertion via Fido2NetLib
        var res = await _fido2.MakeAssertionAsync(new MakeAssertionParams {
            AssertionResponse = clientResponse,
            OriginalOptions = origOptions,
            StoredPublicKey = credential.PublicKey,
            StoredSignatureCounter = credential.SignatureCounter,
            IsUserHandleOwnerOfCredentialIdCallback = (args, token) => Task.FromResult(true)
        }, cancellationToken: ct);

        credential.UpdateUsage(res.SignCount);
        await _unitOfWork.SaveChangesAsync(ct);

        return Result.Success((user, credential));
    }
}
```

### 6.3 REST API Endpoints Specification

| Method | Endpoint | Authorization | Description |
|---|---|---|---|
| `GET` | `/api/v1/auth/me/passkeys` | `UserOnly` | List all enrolled passkeys and hardware keys. |
| `POST` | `/api/v1/auth/me/passkeys/register-options` | `UserOnly` | Request cryptographic registration challenge options. |
| `POST` | `/api/v1/auth/me/passkeys/register` | `UserOnly` | Verify attestation response and save credential. |
| `DELETE`| `/api/v1/auth/me/passkeys/{id}` | `UserOnly` | Revoke/delete an enrolled passkey. |
| `POST` | `/api/v1/auth/passkeys/login-options` | `AllowAnonymous`| Request login assertion options. |
| `POST` | `/api/v1/auth/passkeys/login` | `AllowAnonymous`| Complete passwordless sign-in with passkey assertion. |
| `GET` | `/api/v1/auth/me/sessions` | `UserOnly` | List all active device sessions for current user. |
| `DELETE`| `/api/v1/auth/me/sessions/{id}` | `UserOnly` | Kill a single remote session. |
| `DELETE`| `/api/v1/auth/me/sessions/others` | `UserOnly` | Nuclear action: revoke all sessions except current. |
| `GET` | `/api/v1/auth/me/audit-logs` | `UserOnly` | Query tamper-evident user activity log with pagination. |
| `GET` | `/api/v1/auth/me/2fa/status` | `UserOnly` | Check TOTP 2FA enabled status and backup codes left. |
| `POST` | `/api/v1/auth/me/2fa/setup` | `UserOnly` | Generate TOTP secret and QR code URI. |
| `POST` | `/api/v1/auth/me/2fa/enable` | `UserOnly` | Confirm 6-digit TOTP code and emit 10 backup codes. |
| `POST` | `/api/v1/auth/me/2fa/disable` | `UserOnly` | Disable TOTP 2FA (requires password confirmation). |

---

## 7. Step-by-Step SCRIPE Transfer & Adaptation Guide

Follow these sequential stages when implementing this architecture inside `F:\Projects\SCRIPE`:

### Stage 1: Backend Domain & Infrastructure (`SCRIPE-Backend`)
1. **NuGet Package Invariant:** Ensure `Fido2NetLib` (v4.0.0-beta+) is installed in `SCRIPE.Module.Identity.Infrastructure`.
2. **Entities:** Copy `PasskeyCredential.cs` and `UserSession.cs` into `SCRIPE.Module.Identity.Domain/Entities/`. Ensure they inherit from `AuditableEntity`.
3. **EF Core Configuration:** Configure entity schemas in `IdentityDbContext`:
   ```csharp
   builder.Entity<PasskeyCredential>(b => {
       b.ToTable("passkey_credentials", "identity");
       b.HasKey(x => x.Id);
       b.HasIndex(x => x.UserId);
       b.Property(x => x.CredentialId).IsRequired();
       b.Property(x => x.PublicKey).IsRequired();
   });
   ```
4. **Service Engine:** Port `PasskeyService.cs` ensuring the **dual-index challenge caching** and **padding normalization** logic are preserved verbatim.
5. **CQRS Commands:** Create AstraFlow commands in `Identity.Application`:
   * `RegisterPasskeyCommand` & handler
   * `PasskeyLoginCommand` & handler
   * `RevokePasskeyCommand` & handler
   * `RevokeUserSessionCommand` & handler
   * `RevokeAllOtherSessionsCommand` & handler
6. **API Controller:** Expose the endpoints in `UserAuthController.cs`.

### Stage 2: Database Migration (`SCRIPE-Dev-Tools`)
Execute multi-DB migrations using the SCRIPE CLI:
```bash
scripe db add-migration AddPasskeysAndSessionManagement -m Identity
scripe db update -m Identity
```

### Stage 3: Frontend WebAuthn Service (`SCRIPE-Frontend`)
1. Create `src/core/services/webauthn.service.ts`:
   * Implement `bufferToBase64Url` and `base64UrlToBuffer`.
   * Implement `registerCredential()` with `residentKey: "preferred"` and W3C `hints`.
   * Implement `getAssertion()` for passwordless login.
   * Implement `detectClientDevice()` for automatic OS/browser badge identification.

### Stage 4: Profile Sub-Module Assembly (`SCRIPE-Frontend`)
1. **Scaffold Sub-module:** Under `src/modules/profile/`:
   * Place `ProfileRailLayout.tsx` as the persistent shell.
   * Wire the 6 views (`Dossier`, `Security`, `Integrations`, `Sessions`, `Activity`, `Preferences`).
2. **Port Modal Wizards:**
   * `EnrollPasskeyModal.tsx` (with 3-card selection and error resolution guide).
   * `TwoFactorWizardModal.tsx` (with QR code scanner and 10 recovery codes grid).
   * `ForensicPayloadDrawer.tsx` (slide-out sheet with syntax-highlighted JSON).
3. **Adaptive Theming for SCRIPE Relay vNext:**
   * Adjust accent styles to default to SCRIPE's **Signal Lime** (`#10b981` / `#84cc16`) instead of military gold.
   * Ensure dark/light mode parity on all cards, inputs, and borders.

### Stage 5: Passwordless Login Screen (`LoginView.tsx`)
1. In `src/modules/auth/signin/src/presentation/views/LoginView.tsx`:
   * Add the theme-adaptive divider: `"or sign in with passkey"`.
   * Add the Passkey button using `<Fingerprint className="h-4 w-4 shrink-0" style={{ width: 18, height: 18 }} />`.
   * Hook up `handlePasskeyLogin` to trigger `WebAuthnService.getAssertion()`.

### Stage 6: Quality & Verification Gates
Run the universal quality verification suite:
```bash
scripe build backend           # 0 compilation errors
scripe build frontend          # 0 route bundling errors
scripe validate-locales        # 0 missing EN/AR keys
scripe arch-check              # 0 boundary violations
```

---

## 8. Verification Checklist for SCRIPE

- [ ] **Dual-Index Caching:** Server caches both padded Base64 and unpadded Base64Url challenges.
- [ ] **ResidentKey Preferred:** `residentKey` is set to `"preferred"` to maximize device compatibility.
- [ ] **Tolerant DTOs:** Attestation/Assertion payloads allow optional `ClientExtensionResults`.
- [ ] **Zero Unconstrained SVGs:** All icons use Lucide components with explicit `width` and `height`.
- [ ] **100% Locale Parity:** All modal tips, guides, and error strings exist in both `profile.en.ts` and `profile.ar.ts`.
- [ ] **Session Fleet Kill:** "Revoke All Other Sessions" revokes all active refresh tokens except the current caller.
- [ ] **SOC2 Compliance:** Audit logs record actor ID, IP address, user-agent, action type, and diff payload.

---
*End of Specification • Antigravity AI Engineering • MMC to SCRIPE Architectural Bridge*
