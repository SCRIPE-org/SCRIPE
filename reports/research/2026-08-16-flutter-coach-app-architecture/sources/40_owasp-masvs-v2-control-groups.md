# OWASP MASVS — control groups and the full v2 control catalogue

- URL: https://mas.owasp.org/MASVS/ (canonical) — machine-readable source retrieved from https://raw.githubusercontent.com/OWASP/owasp-masvs/master/OWASP_MASVS.yaml and https://raw.githubusercontent.com/OWASP/owasp-masvs/master/controls/<ID>.md
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — OWASP flagship standard; retrieved from the project's own source repository, not a mirror.
- Recency: Latest tagged release **v2.1.0, published 2024-01-18T11:15:29Z** (from https://api.github.com/repos/OWASP/owasp-masvs/releases). Prior tags: v2.0.0 (2023-04-01), v1.5.0 (2023-01-31).
- Bias: OWASP is a non-profit standards body; no commercial incentive. Bias risk is toward comprehensiveness/over-inclusion rather than vendor promotion.

## Retrieval method note

`https://mas.owasp.org/MASVS/` fetched through the summarizing WebFetch path returned only the site navigation
(the MkDocs nav is large enough to truncate the body). All content below was therefore retrieved by direct
HTTP GET against `raw.githubusercontent.com`, which is the same content the site is generated from.
HTTP 200 confirmed on every file listed.

## Verbatim quotes

The eight control groups, from `Document/03-Using_the_MASVS.md`:

> "MASVS-STORAGE: Secure storage of sensitive data on a device (data-at-rest)."

> "MASVS-CRYPTO: Cryptographic functionality used to protect sensitive data."

> "MASVS-AUTH: Authentication and authorization mechanisms used by the mobile app."

> "MASVS-NETWORK: Secure network communication between the mobile app and remote endpoints (data-in-transit)."

> "MASVS-PLATFORM: Secure interaction with the underlying mobile platform and other installed apps."

> "MASVS-CODE: Security best practices for data processing and keeping the app up-to-date."

> "MASVS-RESILIENCE: Resilience to reverse engineering and tampering attempts."

> "MASVS-PRIVACY: Privacy controls to protect user privacy."

On group/control naming:

> "These control groups, labeled **MASVS-XXXXX**"

> "Each of these control groups contains individual controls labeled **MASVS-XXXXX-Y**"

Group titles, verbatim from `OWASP_MASVS.yaml`:

| id | index | title |
|---|---|---|
| MASVS-STORAGE | 1 | Storage |
| MASVS-CRYPTO | 2 | Cryptography |
| MASVS-AUTH | 3 | Authentication and Authorization |
| MASVS-NETWORK | 4 | Network Communication |
| MASVS-PLATFORM | 5 | Platform Interaction |
| MASVS-CODE | 6 | Code Quality |
| MASVS-RESILIENCE | 7 | Resilience Against Reverse Engineering and Tampering |
| MASVS-PRIVACY | 8 | Privacy |

## The complete control catalogue — exactly 24 controls

Enumerated from `https://api.github.com/repos/OWASP/owasp-masvs/contents/controls` (24 files, no more, no fewer).
Each "Control" line below is the verbatim `## Control` sentence from that control's own markdown file.

| Control ID | Control statement (verbatim) |
|---|---|
| MASVS-STORAGE-1 | "The app securely stores sensitive data." |
| MASVS-STORAGE-2 | "The app prevents leakage of sensitive data." |
| MASVS-CRYPTO-1 | "The app employs current strong cryptography and uses it according to industry best practices." |
| MASVS-CRYPTO-2 | "The app performs key management according to industry best practices." |
| MASVS-AUTH-1 | "The app uses secure authentication and authorization protocols and follows the relevant best practices." |
| MASVS-AUTH-2 | "The app performs local authentication securely according to the platform best practices." |
| MASVS-AUTH-3 | "The app secures sensitive operations with additional authentication." |
| MASVS-NETWORK-1 | "The app secures all network traffic according to the current best practices." |
| MASVS-NETWORK-2 | "The app performs identity pinning for all remote endpoints under the developer's control." |
| MASVS-PLATFORM-1 | "The app uses IPC mechanisms securely." |
| MASVS-PLATFORM-2 | "The app uses WebViews securely." |
| MASVS-PLATFORM-3 | "The app uses the user interface securely." |
| MASVS-CODE-1 | "The app requires an up-to-date platform version." |
| MASVS-CODE-2 | "The app has a mechanism for enforcing app updates." |
| MASVS-CODE-3 | "The app only uses software components without known vulnerabilities." |
| MASVS-CODE-4 | "The app validates and sanitizes all untrusted inputs." |
| MASVS-RESILIENCE-1 | "The app validates the integrity of the platform." |
| MASVS-RESILIENCE-2 | "The app implements anti-tampering mechanisms." |
| MASVS-RESILIENCE-3 | "The app implements anti-static analysis mechanisms." |
| MASVS-RESILIENCE-4 | "The app implements anti-dynamic analysis techniques." |
| MASVS-PRIVACY-1 | "The app minimizes access to sensitive data and resources." |
| MASVS-PRIVACY-2 | "The app prevents identification of the user." |
| MASVS-PRIVACY-3 | "The app is transparent about data collection and usage." |
| MASVS-PRIVACY-4 | "The app offers user control over their data." |

Selected control descriptions that matter for a Flutter build:

MASVS-STORAGE-1 description:
> "Apps handle sensitive data coming from many sources such as the user, the backend, system services or other apps on the device and usually need to store it locally. The storage locations may be private to the app (e.g. its internal storage) or be public and therefore accessible by the user or other installed apps (e.g. public folders such as Downloads). This control ensures that any sensitive data that is intentionally stored by the app is properly protected independently of the target location."

MASVS-STORAGE-2 description:
> "There are cases when sensitive data is unintentionally stored or exposed to publicly accessible locations; typically as a side-effect of using certain APIs, system capabilities such as backups or logs. This control covers this kind of unintentional leaks where the developer actually has a way to prevent it."

MASVS-NETWORK-2 description (pinning):
> "Instead of trusting all the default root CAs of the framework or device, this control will make sure that only very specific CAs are trusted. This practice is typically called certificate pinning or public key pinning."

MASVS-PLATFORM-3 description (screenshots / shoulder surfing):
> "Sensitive data has to be displayed in the UI in many situations (e.g. passwords, credit card details, OTP codes in notifications). This control ensures that this data doesn't end up being unintentionally leaked due to platform mechanisms such as auto-generated screenshots or accidentally disclosed via e.g. shoulder surfing or sharing the device with another person."

MASVS-CODE-3 description (dependency scanning):
> "To be truly secure, a full whitebox assessment should have been performed on all app components. However, as it usually happens with e.g. for third-party components this is not always feasible and not typically part of a penetration test. This control covers \"low-hanging fruit\" cases, such as those that can be detected just by scanning libraries for known vulnerabilities."

MASVS-RESILIENCE-3 description (obfuscation):
> "Understanding the internals of an app is typically the first step towards tampering with it (either dynamically, or statically). This control tries to impede comprehension by making it as difficult as possible to figure out how an app works using static analysis."

Applicability to Flutter specifically, verbatim from `03-Using_the_MASVS.md`:

> "Apps based on cross-platform (Flutter, React Native, Xamarin, Ionic, etc.) and hybrid (Cordova, PhoneGap, Framework7, Onsen UI, etc.) frameworks may be susceptible to platform-specific vulnerabilities that don't exist in native apps."

> "The MASVS is agnostic to the type of mobile application being developed. This means that the guidelines and best practices outlined in the MASVS can be applied to all types of mobile apps, including cross-platform and hybrid apps."

## What this supports / refutes

- SUPPORTS: the modern MASVS is organised as exactly the eight groups the brief listed — STORAGE, CRYPTO, AUTH, NETWORK, PLATFORM, CODE, RESILIENCE, PRIVACY. Confirmed against the project's own YAML.
- SUPPORTS: there are exactly **24** controls. Any ID outside this table (e.g. "MASVS-STORAGE-3", "MASVS-NETWORK-3", "MASVS-CODE-5") does not exist.
- REFUTES: the older `MSTG-STORAGE-*` / `MSTG-AUTH-*` requirement IDs (MASVS v1.x, up to v1.5.0, Jan 2023) are gone. The v1 changelog in the repo still references them ("Requirement MSTG-PLATFORM-11 added"), which is why stale blog posts still cite them.
- Note: MASVS itself carries **no verification level annotation on any control**. There is no "L1" field in `OWASP_MASVS.yaml` groups or in any `controls/*.md` file. See source 41.
