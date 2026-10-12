# ContactPoint Frontend Contract Implementation & Architecture

> **Module:** `party-kernel/contact-point` & `party-kernel/party`  
> **Backend Counterpart:** `Scripe.Host.API.Controllers.PartyKernel.ContactPointsController`  
> **Status:** FULLY IMPLEMENTED & LIVE VERIFIED

---

## 1. Architectural Overview & Design Rationales

In the SCRIPE platform, ContactPoints represent telecom and digital communication coordinates (`Phone`, `Email`, `Fax`, `Other`) linked to a central Party identity (`Person` or `Organization`).

Per Platform Decision **ADR-002 (Separation of Identity Creation from Communication Channels)**:
1. Party identity creation (`POST /api/v1/Parties/people` and `POST /api/v1/Parties/organizations`) is atomic and independent.
2. Initial contact details provided during registration are dispatched as secondary, non-blocking writes to `POST /api/v1/contact-points`.
3. Subsequent contact methods are added, modified, and removed through dedicated operations on the Party Profile workspace.

---

## 2. Wire Contract Specifications

### 2.1 Endpoint
- **URL:** `POST /api/v1/contact-points` (slugified route matching `ContactPointsController`)
- **Authorization:** `Bearer <JWT_ACCESS_TOKEN>`
- **Required Permission:** `contact-points.create`
- **Replay Protection:** `X-Request-Timestamp` and `X-Request-Nonce` headers

### 2.2 Request Payload Schema (`CreateContactPointRequest`)
```json
{
  "partyId": "tQkX0Op5hS53Jsg-Prd2ewNhnlylkIyh_KoXg15fMm5IdnNTqOAaCHt0p7w",
  "type": "Phone",
  "value": "+971509876543",
  "isPrimary": true
}
```

#### Field Specifications:
- `partyId` (*string, required*): Opaque canonical encrypted token representing the target party.
- `type` (*string/enum, required*): `Phone`, `Email`, `Fax`, or `Other`. Case-insensitive string matching configured via `JsonStringEnumConverter`.
- `value` (*string, max 300 chars, required*): Sanitized phone number or email address.
- `isPrimary` (*bool*): Designates whether this contact point is the primary channel for its kind.

### 2.3 Response Payload
- **Status:** `201 Created`
- **Headers:** `Location: /api/v1/contact-points/{encryptedContactPointId}`
- **Body:**
```json
{
  "id": "2KIQ0UWeE_8741_9..."
}
```

---

## 3. Implementation Across the Clean Architecture Layers

### 3.1 Backend Controller (`ContactPointsController.cs`)
```csharp
[HttpPost]
[PermissionRequired("contact-points.create")]
public async Task<IActionResult> Create([FromBody] CreateContactPointRequest request, CancellationToken ct = default)
{
    if (!TryDecryptPartyId(request.PartyId, out var partyId))
    {
        return this.ErrorResult(Error.NotFound(ErrorCodes.InvalidId, "Party ID is invalid."));
    }

    var command = new CreateContactPointCommand(
        partyId,
        request.Type,
        request.Value,
        request.IsPrimary
    );
    var result = await _mediator.Send(command, ct);

    if (!result.IsSuccess)
    {
        return this.ErrorResult(result.Error);
    }

    return CreatedAtAction(nameof(GetById), new { id = result.Value }, new { id = result.Value });
}
```
**Key Fix Applied:** `TryDecryptPartyId` decrypts canonical transport tokens using `_idEncryption.TryDecrypt(token)` into internal `Guid partyId` while retaining backward-compatible parsing for legacy raw GUIDs.

### 3.2 Frontend Service (`ContactPointService.ts`)
```typescript
export class ContactPointService implements IContactPointService {
  constructor(private readonly api: IApiService) {}

  async create(data: Record<string, unknown>): Promise<{ id: string }> {
    return this.api.post<{ id: string }>(CONTACT_POINT_ENDPOINTS.CREATE, data);
  }
}
```

### 3.3 Frontend Repository (`PartyRepository.ts` & `ContactPointRepository.ts`)
```typescript
// Inside PartyRepository.ts createPerson:
const response = await this.service.createPerson(payload, idempotencyKey);
const partyId = response.id;

if (params.phone && this.contactPointRepo) {
  try {
    await this.contactPointRepo.create({
      partyId,
      type: "phone",
      value: params.phone.trim(),
      isPrimary: true,
    });
  } catch (err) {
    if (params.onContactPointFailure) {
      params.onContactPointFailure(err instanceof Error ? err : new Error(String(err)), partyId);
    }
  }
}
```

### 3.4 Presentation Dialog (`AddContactDialog.tsx`)
Features:
- Mandatory `@core/ui/*` primitives (`<Dialog>`, `<Select>`, `<Input>`, `<Button>`, `<Checkbox>`).
- Client-side type normalization preventing any raw or invalid enum string submission:
```typescript
let mappedType = type;
if (type.toLowerCase() === "phone" || type.toLowerCase() === "mobile") mappedType = "Phone";
else if (type.toLowerCase() === "email") mappedType = "Email";
else if (type.toLowerCase() === "fax") mappedType = "Fax";
else mappedType = "Other";

await onSubmit({
  type: mappedType,
  value: value.trim(),
  isPrimary,
});
```

---

## 4. Verification Record

1. **Direct API Mutating Call (Release Mode Host):**
   - Calling `POST /api/v1/contact-points` with encrypted token `hZ7EId84k...` and `type: "Phone"` created contact point `Fla_eeMs...` with HTTP 201.
   - Calling `POST /api/v1/contact-points` with `type: "Email"` created contact point `2KIQ0UW...` with HTTP 201.
2. **Browser End-to-End Test (Test 07 in `party-real-browser-e2e.spec.ts`):**
   - Created Person "أمير رشيد" with phone `+971509876543`.
   - Verified navigation to profile workspace.
   - Opened `AddContactDialog`, submitted email `amir.rashid@test.local`.
   - Both phone and email rendered cleanly from live PostgreSQL on the profile view.
   - 0 HTTP 400 errors encountered.
