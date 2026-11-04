# SCRIPE Cryptographic Key Lifecycle Reference

Standards for AES-GCM envelope encryption, key rotation, and record re-wrapping.

---

## 1. Cryptographic Architecture

SCRIPE uses a dual-layer cryptographic design:
1. **Master Key (`KeyManagementService`):** Protects tenant-specific data encryption keys (DEKs).
2. **Entity ID Encryption (`IdEncryption`):** Encrypts internal GUID identifiers exposed in public URLs and client payloads using AES-GCM.
3. **Field-Level Data Encryption:** Sensitive PII and counterparty financial details are encrypted at rest inside the database using AES-256-GCM with associated authenticated data (AAD).

---

## 2. Key Lifecycle States

```
[ GENERATED ] ──> [ ACTIVE ] ──> [ RETIRED / DEPRECATED ] ──> [ REVOKED ]
```
- **Active:** Used for encrypting new records and decrypting existing records.
- **Retired:** Used for decrypting existing historical records during rewrap migration. Cannot be used to encrypt new records.
- **Revoked:** Permanently disabled due to suspected compromise.

---

## 3. The 4-Step Re-Wrapping Protocol

When rotating data encryption keys:
1. **Rotate Key:**
   ```bash
   scripe crypto rotate --key-type DataEncryption
   ```
2. **Verify Roundtrip Integrity:**
   ```bash
   scripe crypto verify
   ```
3. **Re-wrap Existing Entity Records:**
   ```bash
   scripe crypto rewrap -m Venue Court
   ```
4. **Inspect Status:**
   ```bash
   scripe crypto status
   ```
