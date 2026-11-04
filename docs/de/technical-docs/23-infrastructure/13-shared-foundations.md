# Gemeinsame Grundlagen für Idempotenz und Suche

Wiederholung modulgebundener Geschäftsvorgänge und mehrsprachige Suche mit Autorisierungsprüfung.

SCRIPE stellt wiederverwendbare Idempotenz- und Suchbausteine bereit. Sie besitzen weder die Geschäftsdaten noch die Richtlinien der Module; jeder abgegrenzte Kontext bindet sie über seine eigenen Anwendungs- und Infrastrukturschichten ein.

## Modulverantwortung und Grenzen

Das verantwortliche Modul behält seinen DbContext, dauerhafte Belege, Tenant-Filter, PBAC- und Feldsicherheitsprüfungen, Funktions- und Quotenregeln sowie den Antwortvertrag. Gemeinsamer Core darf übergebene Werte normalisieren oder bewerten, aber weder auf die Persistenz eines anderen Moduls zugreifen noch Party-Richtlinien für Kontakte, Duplikate oder Zusammenführungen festlegen.

## Backend-Idempotenz

Verwenden Sie einen stabilen Schlüssel pro Geschäftsvorgang. Das verantwortliche Modul speichert seinen Beleg zusammen mit der Änderung und erforderlichen Quoten- oder Outbox-Effekten in derselben lokalen Transaktion, sofern seine Implementierung dies garantiert. Ein übereinstimmender Schlüssel und eine kanonische Anfrage können das gespeicherte Ergebnis erneut liefern; eine geänderte Anfrage mit demselben Schlüssel sollte einen Konflikt auslösen. Prüfen Sie Tenant und aktuelle Berechtigung vor der Wiederholung erneut. Die Outbox liefert mindestens einmal; dauerhafte Verbraucher benötigen daher idempotente Verarbeitung und einen Inbox-Beleg, der zusammen mit der eigenen Wirkung gespeichert wird.

```text
Intent key K1 + payload A → first request
Retry K1 + payload A → same-intent replay candidate
Retry K1 + payload B → conflict candidate
New business intent → new key K2
```

> [!TIP]
> Der Schlüssel gehört zu einer Benutzerabsicht, nicht zu einem Netzwerkversuch. Prüfen Sie Endpoint-Vertrag, Schlüsselbereich und Aufbewahrung sowie die aktuelle Autorisierungsprüfung, bevor Sie sich auf eine Wiederholung verlassen.

## Lebenszyklus einer Frontend-Absicht

Erzeugen Sie den Idempotenzschlüssel beim Start einer Geschäftsabsicht und behalten Sie ihn für Wiederholungen derselben unveränderten Absicht, auch nach einem Antwortverlust. Geänderte Nutzdaten oder eine neue Absicht benötigen einen neuen Schlüssel. Replay-Schutz-Nonces gelten pro Übertragungsversuch und ersetzen nicht den stabilen Geschäftsschlüssel. Der gemeinsame Axios-Transport macht nicht automatisch jeden POST wiederholbar; Aufrufer müssen den Idempotenzvertrag des Endpunkts ausdrücklich nutzen.

## Mehrsprachige Suche und Autorisierung

Verwenden Sie ein versioniertes Normalisierungsprofil und klare Trefferklassen: exakt, Präfix, Token oder unscharf. Profil 3 entfernt arabische Harakat und lateinische Akzentzeichen, bewahrt aber kombinierende Zeichen anderer Schriftsysteme. OrganizationCore liest die Profile 3, 2 und 1 und schreibt während eines begrenzten, manuell gestarteten Backfills die Profile 3 und 2. Ähnlichkeit hilft beim Auffinden, beweist aber weder Identität noch erlaubt sie eine Zusammenführung. Das verantwortliche Modul wendet Tenant-, PBAC-, Feldsicherheits-, Funktions- und Quotenfilter vor Ergebnissen und beobachtbaren Zählwerten an; es begrenzt Seiten und definiert eine deterministische Sortierung. Telefon- und E-Mail-Normalisierung unterstützt nur den Vergleich und begründet keine Identitätsgleichheit.

## Adoption und Grenzen der Nachweise

OrganizationCore ist ein verifizierter Verbraucher für die Branchensuche mit PostgreSQL und SQL Server. HRMS ist ein verifizierter Verbraucher für eine begrenzte Suche nach E-Mail-Domain-Aliasen über seinen registrierten HTTP-Pfad mit PostgreSQL. Die Ergebnisse belegen nur das Verhalten der jeweiligen Tests. Party bleibt unabhängig verantwortlich: gemeinsame Hilfsfunktionen und der Übergabevertrag bedeuten weder, dass Party sie übernommen hat, noch erlauben sie Zugriff auf Party-Persistenz. Die Identity-Suche für Benutzer und Administratoren ist durch Repository-/Provider-Tests für PostgreSQL und SQL Server LocalDB belegt. Ein gezielter API-/PostgreSQL-Test prüft außerdem die Suche nach Unicode-gespeicherten E-Mail-Domänen über ihr ASCII-IDNA-Alias sowie die Unterdrückung von Treffern und Anzahl bei eingeschränkter E-Mail-Feldsichtbarkeit (Stufen 268 und 290). Oracle wurde zur Laufzeit nicht verifiziert.

---

## See Also

- [Outbox-Muster](../../technical-docs/23-infrastructure)
- [Personalverzeichnis & Kompetenzrahmen](../../technical-docs/09-module-hrms)

