# Revenue Analytics & Business Intelligence

MRR/ARR-Tracking, Kohortenanalysen, Abwanderungsprognosen und Mandanten-Gesundheitsscores.

Das Analytics-Modul verwandelt Buchungs- und Abonnementdaten in umsetzbare Erkenntnisse für die Unternehmensführung.

> [!NOTE]
> **BI-Qualität ohne externe Tools**
> 
> Automatisierte nächtliche Schnappschüsse liefern verlässliche Auswertungen ohne Performance-Einbußen im Tagesgeschäft.

## Was ist das Analytics-Ereignisfundament?

Ein Metrik-Ereignis ist ein unumstößlicher Fakt mit Ereignisname, Quellmodul, optionaler Entität, UTC-Zeitstempel und Messwert. Ereignisse werden append-only gespeichert und für performante Lesezugriffe täglich aggregiert.

### chart Nur-Anhängen (Append-Only)

Ereignisse sind unveränderliche Fakten, die einmalig erfasst und niemals über die Benutzeroberfläche geändert oder gelöscht werden.

### shield Mandantenbezogen (Tenant-Scoped)

Jedes Ereignis und jede Projektion ist streng mandantenisoliert; mandantenübergreifendes Auslesen ist ausgeschlossen.

### refresh Operative Tagesprojektion

Ereignisse werden automatisch in tägliche Rollups (Zähler und Summen) verdichtet, damit Dashboards ohne Tabellenscans laden.

### check Idempotente Erfassung

Ein idempotenter Schlüssel verhindert Doppelzählungen bei wiederholter Übertragung desselben Ereignisses.

## Datenmodell

Das Ereignismodell speichert Mandanten-ID, Modul, Zeitstempel und Kennzahl. Die Tagesmetrik verdichtet Zähler und Summen je Kalendertag.

## Ereigniserfassung im Prozess

Module nutzen den IAnalyticsRecorder direkt in ihrer Transaktion zur atomaren Speicherung und Verdichtung.

## Mandantenisolation

Ereignisströme und Projektionen werden durch den globalen Mandantenfilter strikt isoliert.

## Berechtigungen

Das Modul erfordert lediglich die Berechtigung analytics-events.view zur Einsichtnahme der Dashboards und Rohdaten.

---

## See Also

- [Aufgaben- & Arbeitsverwaltung](../../technical-docs/16-module-work-management)
- [Modulübergreifende Zusammenarbeit im Detail](../../architecture/cross-module-collaboration)

