# Buchungs-Workspace & 2-Phasen-Sperren

Verteilte Mutex-Sperren, optimistische Parallelität und 15-Minuten-Reservierungssperren.

Der Buchungs-Workspace steuert Reservierungen in Echtzeit mit atomaren Sperren gegen Race Conditions.

> [!TIP]
> **Zwei-Phasen-Sperrprotokoll**
> 
> Schritt 1 setzt eine 15-minütige Redis-Sperre; Schritt 2 bestätigt die feste Buchung bei Zahlungsbestätigung.

## Zwei-Phasen-Buchungszyklus

Temporäre 15-Minuten-Reservierungen sichern Plätze während des Bezahlvorgangs.

<!-- Hold Expiration State Transitions -->
```text
[User Selects Slot]
        │
        ▼ (POST /api/v1/venue/booking-holds)
[Hold Active (10-minute Lock Acquired)] ──(No payment after 10m)──► [Expired / Slot Released]
        │
        ▼ (User Submits Sealed Price Quote & Payment)
[Hold Committed -> Reservation Confirmed]
        │
        ▼ (Customer Arrives)
[Checked-In] ────► [Completed]
```

## Sichere Wiederholungen und Buchungsbelege

Verwenden Sie bei Wiederholungen derselben Buchungsabsicht denselben Idempotenzschlüssel. Ein gespeichertes erfolgreiches Ergebnis wird erst nach erneuter Prüfung des aktuellen Mandanten und des betrieblichen Zugriffs auf den Standort zurückgegeben; die Buchung wird dabei weder erneut bestätigt noch das Kontingent erneut belastet. Derselbe Schlüssel mit anderer Buchung, anderem Preisangebot, Ziel, Zeitraum oder Stornierungs-/Nichterscheinensgrund führt zu einem Konflikt. In Booking 360 behält eine unveränderte Wiederholung denselben Schlüssel; eine geänderte Begründung für Stornierung oder Nichterscheinen startet eine neue Absicht mit einem neuen Schlüssel. Ein aktualisiertes Preisangebot erzeugt ebenfalls eine neue Bestätigungsabsicht. Ältere Belege ohne Anfrage-Fingerabdruck bleiben mit eingeschränkten Vergleichsgarantien lesbar. Venue-Mutationen senden denselben Schlüssel im Request-Body und im Header `Idempotency-Key`; Axios führt bei Netzwerk-/Zeitüberschreitungsfehlern sowie HTTP 500, 502, 503 oder 504 bis zu drei Wiederholungen aus und erneuert dabei den Anti-Replay-Nonce pro Versuch.

## Client-seitiger Zustands-Reducer

Vorausschauende UI-Aktualisierungen halten Schlitze über alle Browserfenster synchron.

<!-- src/modules/venue/booking/src/presentation/viewmodels/bookingWorkspaceState.ts -->
```typescript
export function reduceBookingWorkspace(
  state: BookingWorkspaceState,
  action: BookingWorkspaceAction
): BookingWorkspaceState {
  switch (action.type) {
    case "SET_CRITERIA":
      return { ...state, criteria: action.payload, candidates: [] };
    case "SET_HOLD_ACQUIRED":
      return {
        ...state,
        activeHold: action.payload,
        holdExpiryUtc: action.payload.expiryUtc,
        stage: "held",
      };
    case "SET_CONFIRMED":
      return { ...state, reservation: action.payload, stage: "confirmed" };
    default:
      return state;
  }
}
```

## Buchungssperren-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/venue/booking-holds` | Atomare 15-Minuten-Sperre auf Zeitschlitz anfordern | Bearer JWT | `venue.holds.create` |
| `POST` | `/api/v1/venue/reservations/{id}/confirm` | Buchung nach erfolgreicher Zahlung verbindlich bestätigen | Bearer JWT | `venue.reservations.update` |

---

## See Also

- [Sportstätten- & Ressourcenmanagement](../../technical-docs/05-module-venue)
- [Verfügbarkeits-Engine & Intervallbäume](../../technical-docs/05-module-venue)
- [Veranstaltungsort-Buchungsreise](../../technical-docs/27-tutorials/tut-user-journeys)

