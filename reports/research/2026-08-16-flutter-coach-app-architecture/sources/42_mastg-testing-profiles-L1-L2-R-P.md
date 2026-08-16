# OWASP MASTG — MAS Testing Profiles (MAS-L1, MAS-L2, MAS-R, MAS-P)

- URL: https://mas.owasp.org/MASTG/0x03b-Testing-Profiles/ — raw source at https://raw.githubusercontent.com/OWASP/owasp-mastg/master/Document/0x03b-Testing-Profiles.md
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — the normative definition of the profiles, in the MASTG's own repo.
- Recency: unknown exact revision date; file is on `master` of OWASP/owasp-mastg as of retrieval 2026-08-16.
- Bias: none material.

## Verbatim quotes

Framing:

> "To maximize the effectiveness of the OWASP MASVS, applications should undergo a threat model to identify relevant threats and select appropriate security controls. When creating a custom profile isn't feasible, default **L1, L2, R, and P profiles** are available."

> "The profiles are divided into **two groups**, reflecting the distinct but complementary goals of **security** and **privacy**:
> - **Security profiles (L1, L2, R)**: address technical threats and adversarial behavior.
> - **Privacy profile (P)**: focuses on protecting users' personal data and ensuring responsible data handling."

### MAS-L1 — Essential Security

> "MAS-L1 provides a baseline for the most fundamental security requirements and best practices that every mobile app should meet to protect against **common threats**."

> "This profile emphasizes adhering to secure defaults provided by the OS and frameworks and implementing well-recognized security measures considered 'essential'. These include, for example, using TLS or up-to-date strong cryptography. Certain tests are included due to their minimal implementation effort relative to their significant security enhancement."

> "It assumes that:
> - the **security controls of the mobile operating system** can be trusted (e.g. the device is not rooted/jailbroken).
> - the **primary user of the device** is not viewed as an adversary.
> - **other applications** installed on the device are viewed as an adversary."

> "MAS-L1 is recommended for
> - all mobile apps as a baseline
> - apps that only deal with (user) **low-risk sensitive data** and do **not contain sensitive functionality**."

### MAS-L2 — Advanced Security

> "MAS-L2 extends MAS-L1, introducing additional security measures and best practices for mobile apps to address **advanced threats** requiring more rigorous threat modeling and testing strategies."

> "It assumes that:
> - the **security controls of the mobile operating system** cannot be trusted (e.g. the device is rooted/jailbroken).
> - the **primary user of the device** is not viewed as an adversary.
> - **other applications** installed on the device are viewed as an adversary.
> - a **third party with or without physical access** is viewed as an adversary."

> "MAS-L2 is recommended for
> - apps that handle **high-risk sensitive data** and **contain sensitive functionality**"

### MAS-R — Resilient Security

> "MAS-R tries to prevent an attacker from extracting intellectual property, bypassing security controls (e.g., license checks, DRM, authentication) or negatively impacting the ecosystem (e.g. cheating at a game, unlocking paid features for free, …)."

> "It assumes that:
> - the **security controls of the mobile operating system** cannot be trusted (e.g. the device is rooted/jailbroken).
> - the **primary user of the device** is viewed as an adversary (e.g. a reverse engineer or cheater).
> ..."

The single most important sentence for scoping decisions:

> "Note that the absence of any MAS-R measures does not inherently introduce vulnerabilities. Rather, these measures offer additional, threat-specific protection to applications."

> "Crucially, **MAS-R is meant to augment and not replace MAS-L1 and MAS-L2.** It should not be used standalone but as an extra layer of defense, supplementing the base security controls in a defense-in-depth strategy."

> "Note that these measures cannot assure a 100% effectiveness, as the reverse engineer will always have full access to the device and will therefore end up succeeding given enough time and resources."

### MAS-P — Baseline Privacy

> "MAS-P provides a baseline for **user privacy protection**."

> "It is intended to work cohesively with other OWASP MAS profiles, such as MAS-L1 and MAS-L2, ensuring a holistic approach to both privacy and security."

> "MAS-P is recommended for
> - all mobile apps that deal with user-sensitive data."

### On not chasing 100% compliance

> "When it comes to selecting and tailoring MAS Testing Profiles, it is crucial to follow a defense-in-depth approach, understanding that **the goal is not to comply with every profile or every test within a profile**."

> "For example, some apps might not incorporate certain features, such as server communication, Multi-Factor Authentication (MFA), or biometrics. In such cases, it is unnecessary to apply tests that aren't relevant to the app's functionality."

Worked example from the profiles page (verbatim cell content), for an app with "No business assets / Moderate/High-risk sensitive data / Sensitive functionality":

> "**Example sensitive data:** location, payment, health, access tokens, API keys, crypto key encrypting user data"

> "**Example apps:** Messenger, Health, Sport"

— that combination is filed by OWASP under **MAS L2+P**, not L1.

## What this supports / refutes

- SUPPORTS: L1/L2/R/P exist in 2026, but as **MASTG testing profiles named MAS-L1 / MAS-L2 / MAS-R / MAS-P**, not MASVS levels.
- SUPPORTS: MAS-R (root detection, anti-tamper, obfuscation) is explicitly optional and explicitly NOT a vulnerability when absent. This is the strongest possible authority for descoping RASP-style work from a baseline build.
- REFUTES any claim that root/jailbreak detection is needed for a baseline-compliant app.
- IMPORTANT for a sports/coaching app: OWASP's own example table places apps holding **access tokens** and **health data** in the **L2+P** bucket, and names "Health, Sport" apps as L2 examples. An app storing player/athlete data and auth tokens is arguably above pure L1 by OWASP's own worked example.
