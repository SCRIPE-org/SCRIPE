# NIST SP 800-124 Rev. 2 §4.2.1.2 — idle auto-lock AND "predetermined time interval without checking in" wipe

- URL: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-124r2.pdf (HTTP 200, 8,535,439 bytes, `application/pdf`, 61 pages)
- Landing page: https://csrc.nist.gov/pubs/sp/800/124/r2/final
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — NIST Special Publication, final (not draft, not withdrawn). Text extracted from the PDF NIST itself hosts.
- Recency: **May 2023** (running header on every page: "NIST SP 800-124r2 … May 2023"). Supersedes Rev. 1; the Rev. 2 *initial public draft* (March 2020) was obsoleted on 2023-05-17 by this final.
- Bias: US government standards body. No commercial incentive. Framing is enterprise/EMM-centric, which is a real scope limitation — see below.

## Exact document identification

Title, verbatim from the running header: "Guidelines for Managing the Security of Mobile Devices in the Enterprise".
Quotes below are from **Section 4.2.1.2 "User and Device Authentication"**, printed page **19** (PDF page index 28), within Section 4.2.1 on EMM general policy enforcement.

## Verbatim quotes

Section heading, verbatim:

> "4.2.1.2. User and Device Authentication
>
> User and device authentication can be defined and enforced using EMM technology. Some basic options and considerations include:"

**The idle-lock bullet** (relevant to the "inactivity lock" mandate), verbatim including the document's own duplicated punctuation:

> "• Have the device automatically lock itself after it is idle for a period of time (e.g., 45 seconds, 5 minutes).)."

**The offline-lease / check-in-TTL bullet** (relevant to "remote revocation with an offline device"), verbatim:

> "• Wipe the device after a certain number of incorrect authentication attempts or after a predetermined time interval without it checking into the EMM. Note that the ability to recover data via an EMM after it has been wiped is limited."

Remote-lock bullet, verbatim:

> "• Under the direction of an administrator, remotely lock the device if it is suspected that the device is lost or was left in an unlocked state in an unsecured location."

Authenticator bullets, verbatim:

> "• Require a password or other authenticator to unlock the device (e.g., passcode, biometric).)."

> "• Require a password/passcode and/or other authentication mechanism (e.g., token-based authentication, network-based device authentication, domain authentication, digital certificate) to access the organization's resources. This includes basic parameters for password strength, a limit on the number of retries permitted without negative consequences (e.g., locking out the account, wiping the device), and password aging."

From **Section 4.2.1.3 "Data Communication and Storage"**, printed page 20 (PDF index 29), verbatim:

> "• Strongly encrypt stored data on both built-in storage and removable media storage. Removable media also can be \"bound\" to particular devices so that encrypted information can only be decrypted when the removable media is attached to that specific device, thereby mitigating the risk of offline attacks on the media."

> "• Remotely wipe the device to scrub its stored data if it is suspected that the device has been lost, stolen, or otherwise fallen into untrusted hands and is at risk of its data being recovered by an untrusted party."

On extended-offline devices, from Section 5 area, printed page 29 (PDF index 38), verbatim:

> "If users are traveling, offline for extended periods of time, or only connected via low-bandwidth networks (e.g., legacy cellular ), updating software may be almost infeasible. To address these cases, administrators should develop mitigations in advance for unpatched mobile systems."

## What this supports / refutes

- **THIS IS THE CITABLE SOURCE FOR THE OFFLINE-LEASE / MAX-OFFLINE-TTL PATTERN.** The brief asked whether any standard supports a client-side lease after which cached data is refused or purged. NIST SP 800-124r2 §4.2.1.2 states the pattern directly: wipe **"after a predetermined time interval without it checking into the EMM."** That is a time-based, client-enforced dead-man's-switch keyed on failure to contact the server — structurally identical to a max-offline-TTL purge. It is a real, retrievable standard, not engineering folklore.
- **THIS IS ALSO THE CITABLE SOURCE FOR AN INACTIVITY LOCK**, which OWASP MASVS does not provide (sources 135, 137). NIST gives both the requirement and concrete magnitudes: "45 seconds, 5 minutes".
- **SCOPE CAVEAT — READ THIS BEFORE CITING.** Both bullets describe capabilities **an EMM enforces on a managed device**, not requirements on an application. NIST is specifying what enterprise mobility management should be able to do to a phone; it is not specifying that a Flutter app must implement its own lease. Applying it to an unmanaged, app-level context is an **analogical extension**: the control objective is established by NIST, but the app-level implementation is our engineering judgement. Claiming "NIST requires the app to purge after N days offline" would overstate it. Claiming "NIST establishes wipe-on-missed-check-in as a recognised control, which we implement at app level because we do not control device MDM" is accurate.
- **SUPPORTS the honest framing of remote revocation**: NIST's own remote-wipe bullet is conditioned on administrator action reaching the device. The check-in-interval bullet exists precisely *because* the administrator-initiated path cannot reach a device that is not talking to the server. NIST solved the same problem the same way.
- **CORROBORATES the "encrypt at rest" mandate** independently of OWASP.
