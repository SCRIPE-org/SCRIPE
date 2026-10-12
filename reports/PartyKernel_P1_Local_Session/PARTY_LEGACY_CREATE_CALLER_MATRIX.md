# Party create caller matrix

Source inspection only; no frontend or Venue files were modified.

| Caller | Current create behavior | Required cutover |
|---|---|---|
| Party Directory frontend: `SCRIPE-Frontend/src/modules/party-kernel/party-kernel/party/src/data/services/PartyService.ts` | Generic `POST /api/v1/Parties` with `displayName` + `type`; produces root-only identity. `PartyRepository.create(data)` dispatches complete supported payloads to typed creates but retains a generic fallback. `usePartyViewModel` has no current routed UI imports in source search; service/repository APIs remain callable. | Replace generic form/service path and remove unsafe fallback after consumers migrate. Use Person `POST /api/v1/Parties/people` (exact FullName + stable `Idempotency-Key`) or Organization `POST /api/v1/Parties/organizations` (distinct LegalName + DisplayName). Keep encrypted Party ID in follow-up reads. |
| Venue CustomerPickerService: `SCRIPE-Frontend/src/modules/venue/booking/src/data/services/CustomerPickerService.ts` | Typed Person/Organization endpoints. Person key generation currently depends on `crypto.randomUUID` availability; Organization key is not currently passed. Optional phone/contact write is a separate request, and failure is caught before profile refetch. | P1 frontend: always supply a stable Person key per action and add the same to Organization calls; preserve keys across transport retries. Show partial save/recovery when ContactPoint creation fails. Do not represent ContactPoint creation as atomic with Party create. P2 integration: adopt typed Party lookup routes for encrypted canonical Party IDs, then typed profile preview as allowed. |
| Other backend callers | Repository-wide backend source search found no internal HTTP caller of legacy Party create. | Continue to monitor external/API consumers. No telemetry evidence was available to prove there are no external consumers. |

## Compatibility boundary

Keep legacy `POST /api/v1/Parties` during P1 while the Party Directory migrates. It is intentionally not coerced into an Organization because `displayName` is not the legal name; it remains a root-only compatibility exception and leaves the full-system root/profile invariant open. No repair/delete sweep is proposed. Retire only after known consumers migrate and external usage has been measured, with a published deprecation window and explicit error behavior.

## Frontend contract

Use typed Person/Organization create endpoints. For contact selectors, use:

- `GET /api/v1/Parties/people/lookup?page=1&pageSize=20&search={encoded}`
- `GET /api/v1/Parties/organizations/lookup?page=1&pageSize=20&search={encoded}`

Both return encrypted canonical Party `id` values and a narrow typed projection. Required permissions are `parties.view` plus the matching subtype `.view`. Never send tenant authority from the client. Fetch preview with `GET /api/v1/Parties/{encryptedPartyId}/profile` (`parties.view`). The generic entity lookup mechanism returns subtype IDs and is not interchangeable with these routes.
