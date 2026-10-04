# Modul für benutzerdefinierte Felder

Mandantenkonfigurierbare Definitionen benutzerdefinierter Felder, die per stabilem Schlüssel an jeden registrierten Entitätstyp angehängt werden — ohne Schemaänderungen, ohne modulübergreifende Kopplung.

Das Modul für benutzerdefinierte Felder ermöglicht es jedem Mandanten, die Datensätze der Plattform um eigene typisierte Felder zu erweitern — zum Beispiel eine „Konfektionsgröße" bei einer Person oder einen „bevorzugten Fuß" bei einem Spieler — ganz ohne Datenbankmigration oder Codeänderung. Feldefinitionen sind mandantenbezogen und werden über das modulübergreifende Entitätstyp-Register an eine Basis-Entität angehängt, nicht über einen Fremdschlüssel, sodass sich das Modul niemals an das Schema eines anderen Moduls koppelt.

> [!NOTE]
> **Designprinzip**
> 
> Benutzerdefinierte Felder werden über einen stabilen Entitätstyp-Schlüssel angehängt (z. B. "party.person") und gegen das Entitätstyp-Register validiert, nicht über einen Datenbank-Fremdschlüssel. Das hält das Modul vollständig entkoppelt und sicher unabhängig weiterentwickelbar.

## Was sind benutzerdefinierte Felder?

Ein benutzerdefiniertes Feld ist eine vom Mandanten definierte Erweiterung einer bestehenden Entität. Jede Definition trägt einen maschinellen Schlüssel (eindeutig je Mandant und Entitätstyp), zweisprachige Beschriftungen, einen Werttyp, ein optionales Pflichtfeld-Flag, eine optionale Liste zulässiger Optionen für Auswahlfelder sowie eine Sortierreihenfolge. Werte werden typisiert gespeichert statt in einem untypisierten JSON-Blob.

### FormInput Mandantenbezogen

Jede Definition gehört einem Mandanten und wird durch den globalen Mandanten-Abfragefilter isoliert. Systemweite (gemeinsame) Definitionen werden für Plattformbetreiber unterstützt.

### Link Registerbasierte Anbindung

Felder werden über ihren kanonischen Entitätstyp-Schlüssel an eine Basis-Entität angehängt, validiert gegen das modulübergreifende Entitätstyp-Register — niemals über einen Fremdschlüssel.

### Type Typisierte Werte

Jedes Feld deklariert einen von zweiundzwanzig Werttypen — von einfachem Text und Zahlen über Referenzen bis hin zu einer hochgeladenen Datei oder einem Bild sowie formatiertem Rich-Text —, wodurch ein untypisierter Metadaten-Blob vermieden und eine ordnungsgemäße Validierung ermöglicht wird.

### ShieldCheck Unveränderliche Schlüssel

Der Entitätstyp-Schlüssel und der maschinelle Schlüssel sind nach der Erstellung unveränderlich, sodass bereits gespeicherte Werte adressierbar bleiben; nur Anzeige- und Verhaltensmetadaten können bearbeitet werden.

## Werttypen

Zweiundzwanzig Werttypen werden durchgängig unterstützt — die vollständige Liste findet sich auf der Seite „Werttypen" der Bedienerdokumentation. Auswahl- und Mehrfachauswahlfelder tragen eine durch Zeilenumbrüche getrennte Liste zulässiger Optionen; andere Typen dürfen keine Optionen tragen. Die API erzwingt dies sowohl bei der Erstellung als auch bei der Aktualisierung.

## Datenmodell

Ein CustomField trägt: EntityTypeKey (registriert), Key (maschineller Schlüssel, eindeutig je Mandant + Entitätstyp), LabelEn / LabelAr, ValueType, IsRequired, Options (nur Auswahl), SortOrder und IsActive. Die Eindeutigkeit wird je (TenantId, EntityTypeKey, Key) erzwungen.

## Mandantenisolation

Lesevorgänge laufen unter dem globalen Mandantenfilter des Moduls, sodass ein Mandant nur seine eigenen Definitionen sowie gemeinsame systemweite sieht. Die Erstellung stempelt automatisch den aktuellen Mandanten. Aktualisierung und Löschung erzwingen eine Eigentümerprüfung, sodass ein Mandanten-Administrator niemals eine gemeinsame oder die Definition eines anderen Mandanten ändern oder entfernen kann.

> [!WARNING]
> **Systemweite Felder**
> 
> Definitionen ohne Mandanten gelten als gemeinsam/global und sind für jeden Mandanten sichtbar. Nur Systemprinzipale (ohne Mandantenkontext) dürfen sie ändern oder löschen; mandantenbezogene Administratoren werden durch die Eigentümerprüfung blockiert.

## Berechtigungen

Das Modul besitzt die Ressource custom-fields mit den Standard-CRUD-Aktionen: custom-fields.view, custom-fields.create, custom-fields.update und custom-fields.delete.

---

## See Also

- [Modulübergreifende Zusammenarbeit im Detail](../../architecture/cross-module-collaboration)
- [Mandantenfähigkeit (Multi-Tenancy)](../../technical-docs/03-module-identity)

