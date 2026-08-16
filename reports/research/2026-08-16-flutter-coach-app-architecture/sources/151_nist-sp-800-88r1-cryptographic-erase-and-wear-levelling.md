# NIST SP 800-88 Rev. 1 — Cryptographic Erase (§2.6) and why overwriting flash cannot guarantee erasure (Table 5-1)

- URL: https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-88r1.pdf (HTTP 200, 714,563 bytes, `application/pdf`, 65 pages)
- Landing page: https://csrc.nist.gov/pubs/sp/800/88/r1/final
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — NIST Special Publication, retrieved from NIST's own server; text extracted from the PDF itself.
- Recency: Rev. 1, December 2014. It remains the current revision and is the canonical media-sanitization reference.
- Bias: US government standards body. No commercial incentive. Scope is media sanitization (disposal/reuse of storage devices), not mobile app design — see the scope caveat below.

## Exact document identification

Title, verbatim from the running header on every page: "Guidelines for Media Sanitization".
Quotes are located as: **Section 2.6 "Use of Cryptography and Cryptographic Erase"** (printed page 9, PDF page index 17), **Section 4.1 area** (printed page 18, PDF index 26), and **Table 5-1 "Sanitization Methods"** in **Section 5 "Summary of Sanitization Methods"** (printed page 24, PDF index 32).

## Verbatim quotes

### The three sanitization categories (printed page 9)

> "Clear applies logical techniques to sanitize data in all user-addressable storage locations for protection against simple non-invasive data recovery techniques; typically applied through the standard Read and Write commands to the storage device, such as by rewriting with a new value or using a menu option to reset the device to the factory state (where rewriting is not supported)."

> "Purge applies physical or logical techniques that render Target Data recovery infeasible using state of the art laboratory techniques."

> "Destroy renders Target Data recovery infeasible using state of the art laboratory techniques and results in the subsequent inability to use the media for storage of data."

### §2.6 — Cryptographic Erase, defined (printed page 9)

> "2.6 Use of Cryptography and Cryptographic Erase"

> "Cryptographic Erase (CE) leverages the encryption of target data by enabling sanitization of the target data's encryption key. This leaves only the ciphertext remaining on the media, effectively sanitizing the data by preventing read-access."

> "Without the encryption key used to encrypt the target data, the data is unrecoverable."

> "Many storage manufacturers have released storage devices with integrated encryption and access control capabilities, also known as Self-Encrypting Drives (SEDs). SEDs feature always-on encryption that substantially reduces the likelihood that unencrypted data is inadvertently retained on the device."

### Table 5-1 — the flash / wear-levelling limitation (printed page 24) — THE KEY QUOTE

> "Overwriting cannot be used for media that are damaged or not rewriteable, and may not address all areas of the device where sensitive data may be retained. The media type and size may also influence whether overwriting is a suitable sanitization method.  For example, flash memory-based storage devices may contain spare cells and perform wear levelling, making it infeasible for a user to sanitize all previous data using this approach because the device may not support directly addressing all areas where sensitive data has been stored using the native read and write interface."

Table 5-1, Purge row, verbatim:

> "Some methods of purging (which vary by media and must be applied with considerations described further throughout this document) include overwrite, block erase, and Cryptographic Erase, through the use of dedicated, standardized device sanitize commands that apply media-specific techniques to bypass the abstraction inherent in typical read and write commands."

### On Clear for devices that only expose a factory reset (printed page 24)

> "The Clear operation may vary contextually for media other than dedicated storage devices, where the device (such as a basic cell phone or a piece of office equipment) only provides the ability to return the device to factory state (typically by simply deleting the file pointers) and does not directly support the ability to rewrite or apply media-specific techniques to the non-volatile storage contents."

### Why CE is operationally attractive (printed page 18)

> "The increasing availability of rapidly applicable techniques, such as Cryptographic Erase, provides opportunities for organizations to reduce the risk of inadvertent disclosure by combining sanitization technologies and techniques."

### Mobile devices contain mixed media (printed page 18)

> "Many items used will contain multiple forms of media that may require different methods of sanitization. For example, a desktop computer may contain a hard drive, motherboard, RAM, and ROM, and mobile devices contain on-board volatile memory as well as nonvolatile removable memory."

## What this supports / refutes

- **DIRECTLY AND EXACTLY SUPPORTS the Q5 premise, from the named standard.** The document number is **NIST SP 800-88 Rev. 1**, the flash quote is in **Table 5-1, Section 5**, and the Cryptographic Erase definition is in **Section 2.6**. Both verified by extraction from the PDF, not recalled.
- **REFUTES any claim that an app can guarantee erasure by overwriting.** NIST's words: flash "may contain spare cells and perform wear levelling, making it infeasible for a user to sanitize all previous data using this approach because the device may not support directly addressing all areas where sensitive data has been stored using the native read and write interface." A Dart-level `file.delete()` or a SQL `DELETE` is far weaker than even the overwrite NIST is dismissing here.
- **ESTABLISHES CRYPTO-SHREDDING AS THE STANDARD-BLESSED ANSWER.** CE is listed in Table 5-1 as a **Purge**-grade method — the category NIST defines as rendering recovery "infeasible using state of the art laboratory techniques" — whereas logical overwrite is only **Clear**. Encrypt-everything-then-destroy-the-key is therefore a *higher* assurance class than deletion, by NIST's own taxonomy.
- **SUPPORTS the whole-DB-encryption design decision**: the SED description ("always-on encryption that substantially reduces the likelihood that unencrypted data is inadvertently retained") is exactly the argument for encrypting the entire local database rather than selectively encrypting "sensitive" columns. Selective encryption leaves plaintext in indexes, WAL files, temp files and journals — the app-level analogue of the "inadvertently retained" problem.
- **SCOPE CAVEAT — state this when citing.** SP 800-88 governs sanitization of *media* (disposal, reuse, decommissioning). It does not address application-level data lifecycle, and it does not say "mobile apps must crypto-shred". The physics claim (wear levelling defeats logical overwrite) and the taxonomy (CE = Purge) transfer soundly; the *obligation* to apply CE at app logout is our engineering judgement, not a NIST mandate.
- Additional honest limit: destroying an app-held key crypto-shreds the app's data, but NIST's CE discussion assumes the key itself is properly sanitized. On mobile, that reduces to "can the OS keystore really destroy the key?" — which rests on sources 145/148 (key material never leaves secure hardware; `ThisDeviceOnly` items are not migrated), not on this document.
