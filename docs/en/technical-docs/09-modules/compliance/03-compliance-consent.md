# Consent Management

Record, track, and audit user consent grants and withdrawals for GDPR Article 6 and CCPA compliance.

Consent Management records every time a user grants or withdraws consent for a specific purpose (e.g. marketing emails, analytics tracking). NEXORA stores the full consent audit trail including timestamp, IP address, user agent, and the exact consent version shown.

## [modules.compliance.consent.flowTitle]

**[modules.compliance.consent.flowTitle]**

```mermaid
graph TD
    purpose(["Consent Purpose"])
    %% purpose: Defines what is being consented to (e.g. Marketing)
    record(["Consent Record"])
    %% record: User's current state (Granted/Revoked) per purpose
    snapshot{{"Consent Snapshot"}}
    %% snapshot: Immutable point-in-time capture of consent grant/revoke
    job["Consent Expiry Job"]
    %% job: Daily job revokes expired consents
    purpose -->|"templates"| record
    record -->|"generates on change"| snapshot
    job -->|"auto-revokes if expired"| record
```

## [modules.compliance.consent.immutabilityTitle]

[modules.compliance.consent.immutabilityIntro]

<!-- ConsentSnapshot.cs -->
```csharp
public class ConsentSnapshot : BaseEntity<Guid>
{
    public Guid ConsentRecordId { get; set; }
    public ConsentState State { get; set; } // Granted/Revoked
    public DateTime Timestamp { get; set; }
    
    // Hash of (RecordId + State + Timestamp + PreviousHash) for tampering detection
    [MaxLength(256)]
    public string IntegrityHash { get; set; } = null!;
}
```

---

## See Also

- [Compliance Module](../../technical-docs/09-modules/compliance)

