# Werttypen

Alle zweiundzwanzig Werttypen für benutzerdefinierte Felder: was jeder speichert, was er genau akzeptiert und zurückweist, durchgerechnete Beispieleingaben, und die Fehlercodes, die das Produkt zurückgibt.

Jedes benutzerdefinierte Feld hat genau einen Werttyp, gewählt bei der Definition des Felds. Der Werttyp bestimmt, welches Bedienelement im Formular erscheint, was das Produkt akzeptiert, wie der Wert gespeichert wird und wie er anschließend angezeigt wird. Diese Seite behandelt alle zweiundzwanzig, einen nach dem anderen, mit Beispieleingaben, die angenommen werden, und Beispieleingaben, die zurückgewiesen werden. Achtzehn davon speichern etwas, das Sie eingegeben haben; die übrigen vier speichern stattdessen einen Verweis — zwei auf einen Datensatz an anderer Stelle im Produkt, mit einer eigenen Seite dafür, und zwei auf eine einzelne hochgeladene Datei oder ein einzelnes Bild.

> [!WARNING]
> **Den Werttyp später zu ändern ist ein eigener, eingeschränkter Vorgang**
> 
> Neun bestimmte Typenpaare lassen sich nachträglich umwandeln, über die eigene Aktion des Felds im Zeilenmenü — siehe die Seite Felder verwalten —, aber jedes andere Paar wird rundheraus zurückgewiesen, und mit einer Umwandlung sollte man nicht planen: Wählen Sie den richtigen Typ von vornherein, wo immer Sie können, denn das weitaus häufigere Ergebnis einer falschen Wahl ist, das Feld zu löschen und neu anzulegen und dabei die bereits dazu gespeicherten Antworten zu verlieren.

## Wie ein übermittelter Wert geprüft wird

Jeder Speichervorgang durchläuft für jeden Typ dieselben vier Schritte in derselben Reihenfolge. Diese Reihenfolge zu kennen erklärt die meisten Überraschungen.

1. Ist der Wert leer? Ein fehlender Wert, eine leere Zeichenkette oder eine Zeichenkette aus nichts als Leerzeichen zählt als leer. Bei MultiSelect zählt auch eine explizit leere Liste, und bei DateTime, Currency sowie den vier referenzförmigen Typen (EntityReference, UserReference, File, Image) gilt ein Wert nur dann als leer, wenn beide seiner Teile fehlen.
2. Ist er leer und das Feld ist Required, wird der Speichervorgang mit VALIDATION_REQUIRED zurückgewiesen. Ist er leer und das Feld ist nicht Required, wird der gespeicherte Wert gelöscht und nichts weiter läuft ab — keine Typprüfung, kein Validator.
3. Ist er nicht leer, laufen die typeigenen Regeln: Längenobergrenzen, Zahlen-Parsing, Bereichsprüfungen, Abgleich zulässiger Optionen, Formatprüfungen.
4. Bei einem Textfeld mit angehängtem Validator, und nur dann, läuft der Validator zuletzt — nach der globalen Obergrenze von 4.000 Zeichen und nach der eigenen, kürzeren Längenobergrenze des Validators.

Ein Detail, das sich zu kennen lohnt, bevor Sie irgendeine Fehlermeldung lesen: Die Meldung nennt den Schlüssel des Felds, nicht seine Bezeichnung. Ein Feld mit der Bezeichnung Nationality und dem Schlüssel nationality erzeugt "'nationality' expects a date.", nicht "'Nationality'".

## Text und Auswahl

### Text

Eine einzelne Zeile frei formulierbaren Textes, bis zu 4.000 Zeichen. Wird als gewöhnliches einzeiliges Eingabefeld dargestellt.

Die einzige Prüfung ist die Längenobergrenze — sofern kein Validator angehängt ist, was Text zum einzigen Typ macht, der eine Formatprüfung tragen kann. Der Wert wird exakt so gespeichert, wie er übermittelt wurde; anders als Select entfernt Text keine umgebenden Leerzeichen.

| Beispieleingabe | Was passiert |
| --- | --- |
| Egyptian | Angenommen, und exakt so gespeichert, wie übermittelt. |
| Ein Wert mit einer Länge von 4.500 Zeichen | Zurückgewiesen: VALIDATION_MAX_LENGTH. Text endet bei 4.000 Zeichen — verwenden Sie LongText für alles, was länger ist. |
| Drei Leerzeichen, bei einem Feld, das nicht Required ist | Angenommen, und als gelöscht gespeichert. Reine Leerzeichen zählen als leer, sodass ein angehängter Validator darauf nie läuft. |
| Drei Leerzeichen, bei einem Required-Feld | Zurückgewiesen: VALIDATION_REQUIRED. Reine Leerzeichen zählen auch hier als leer. |

### LongText

Längerer frei formulierbarer Inhalt, bis zu 10.000 Zeichen. Wird als echtes mehrzeiliges Textfeld dargestellt, nicht als höher gezogenes einzeiliges Feld.

Nur die Obergrenze von 10.000 Zeichen. LongText kann keinen Validator tragen. Der Zähler auf dem Bildschirm wird rot, sobald Sie die Obergrenze überschreiten, hindert Sie aber nicht am Weitertippen — die Zurückweisung kommt erst beim Speichern.

| Beispieleingabe | Was passiert |
| --- | --- |
| Eine Beschreibung mit 6.000 Zeichen | Angenommen. Das liegt deutlich über der eigenen 4.000-Zeichen-Grenze von Text, was der Grund ist, warum LongText existiert. |
| Eine Beschreibung mit 12.000 Zeichen | Zurückgewiesen: VALIDATION_MAX_LENGTH, unter Nennung der Obergrenze von 10.000 Zeichen. |

### Select

Eine Antwort, gewählt aus einer selbst verfassten Liste. Wird als Dropdown dargestellt, das genau Ihre Optionen anbietet.

Der übermittelte Wert muss exakt mit einer der konfigurierten Optionen des Felds übereinstimmen. Beide Seiten werden vor dem Vergleich getrimmt, und der Vergleich unterscheidet Groß-/Kleinschreibung. Für eine Optionsliste aus Small, Medium, Large gilt:

| Beispieleingabe | Was passiert |
| --- | --- |
| Medium | Angenommen, und als der Optionstext selbst gespeichert. |
| " Medium" mit einem führenden Leerzeichen | Angenommen. Umgebende Leerzeichen werden vor dem Vergleich entfernt. |
| medium | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Der Abgleich unterscheidet Groß-/Kleinschreibung, sodass Medium und medium unterschiedliche Antworten sind — was auch bedeutet, dass beide rechtmäßig als getrennte Optionen existieren können. |
| Extra-Large | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Die Meldung zitiert den zurückgewiesenen Wert und den Schlüssel des Felds. |

### MultiSelect

Mehrere Antworten aus derselben Art von Liste, bis zu 19 davon. Wird als Mehrfachauswahl-Combobox mit einem live mitlaufenden Zähler "N of 19 selected" dargestellt.

Jede übermittelte Antwort muss eine der konfigurierten Optionen des Felds sein, keine Antwort darf sich wiederholen, und es dürfen höchstens 19 sein. Die Reihenfolge, in der Sie auswählen, bleibt durchgehend erhalten. Für eine Optionsliste aus Red, Green, Blue, Yellow gilt:

| Beispieleingabe | Was passiert |
| --- | --- |
| Blue, dann Red | Angenommen, und in der gewählten Reihenfolge zurückgelesen — zuerst Blue, dann Red — nicht neu sortiert in die Reihenfolge, in der die Optionen aufgeführt waren. |
| 20 Auswahlen | Zurückgewiesen: VALIDATION_MAX_LENGTH, unter Nennung der Obergrenze von 19. Die Auswahlkomponente selbst macht die zwanzigste Option nicht auswählbar, sodass dies nur über eine Anfrage erreichbar ist, die das Formular umgeht. |
| Red, dann noch einmal Red | Zurückgewiesen: VALIDATION_UNIQUE. Eine wiederholte Antwort wird zurückgewiesen, statt still auf eine zusammengeführt zu werden. |
| Purple | Zurückgewiesen: VALIDATION_INVALID_FORMAT — Purple gehört nicht zu den Optionen des Felds. |
| Eine explizit leere Liste | Als leer behandelt: gelöscht, wenn das Feld optional ist, zurückgewiesen mit VALIDATION_REQUIRED, wenn es Required ist. |

## Zahlen und Maße

### Number

Eine beliebige Zahl, ganzzahlig oder mit Dezimalstellen, positiv oder negativ, mit bis zu sechs Nachkommastellen.

Es wird nur geprüft, ob sich der Wert als Zahl parsen lässt. Es gibt keine Mindest-, Höchst-, Präzisions- oder Rundungsregel, wählen Sie Number also, wenn wirklich jede Zahl eine gültige Antwort ist — und wählen Sie Percent, Rating, Currency oder Duration, wenn das nicht der Fall ist.

| Beispieleingabe | Was passiert |
| --- | --- |
| 42 | Angenommen. |
| -17.5 | Angenommen. Negative Werte sind für diesen Typ vollkommen gültig. |
| 1.2345678 | Angenommen, und auf sechs Nachkommastellen gespeichert. Alles Feinere als das bleibt nicht erhalten. |
| "about 40" | Zurückgewiesen: VALIDATION_INVALID_FORMAT — die Meldung lautet "expects a number". Eine als Wort geschriebene Zahl wird nicht geparst. |

### Percent

Ein Prozentsatz zwischen 0 und 100 einschließlich, Dezimalstellen erlaubt. Wird als einfaches numerisches Eingabefeld dargestellt und anschließend als die Zahl mit angehängtem %-Zeichen angezeigt.

Der Wert muss sich als Zahl parsen lassen und zwischen 0 und 100 liegen. Er wird exakt so gespeichert, wie eingegeben — das ist das Detail, das Sie richtig haben müssen, falls Sie je die Rohdaten lesen oder einen Export bauen.

| Beispieleingabe | Was passiert |
| --- | --- |
| 25 | Angenommen, und anschließend als 25% angezeigt. |
| 33.5 | Angenommen, und als 33,5% angezeigt. Bruchteile eines Prozentpunkts bleiben exakt erhalten. |
| 0.25 | Angenommen — bedeutet aber ein Viertel eines Prozents, angezeigt als 0,25%. Percent speichert die Zahl, die Sie laut aussprechen würden, nie einen Bruch zwischen 0 und 1. |
| 150 | Zurückgewiesen: VALIDATION_RANGE, unter Nennung der Grenzen 0 und 100. |
| -5 | Zurückgewiesen: VALIDATION_RANGE. Die Untergrenze ist 0, und sie ist einschließend. |

### Rating

Eine ganze Zahl von 1 bis 5, erfasst über einen Schieberegler. Wird anschließend als "4 / 5" angezeigt.

Der Wert muss sich als Zahl parsen lassen, eine ganze Zahl sein und zwischen 1 und 5 einschließlich liegen. Es gibt weder ein Sterne-Element noch eine Freitexteingabe.

| Beispieleingabe | Was passiert |
| --- | --- |
| 4 | Angenommen, und als 4 / 5 angezeigt. |
| 0 | Zurückgewiesen: VALIDATION_RANGE. Eine 0 ist ein echter übermittelter Wert, der die Prüfung von 1 bis 5 nicht besteht; sie wird nicht als "unbewertet" gelesen. |
| 3.5 | Zurückgewiesen: VALIDATION_RANGE. Halbe Bewertungen werden nicht unterstützt — das ist ein echter Unterschied zu Number, das jede Dezimalzahl erlaubt. |
| 6 | Zurückgewiesen: VALIDATION_RANGE, mit derselben Meldung, die auch eine 0 erhält. |
| Der Schieberegler, unberührt gelassen bei einem neuen Datensatz | Wird als leer gespeichert, nicht als 1. Der Schieberegler muss irgendwo stehen, sodass ein unberührtes Feld an seiner äußersten linken Position erscheint — das ist ein Anzeigeartefakt, keine gespeicherte Antwort. |

### Currency

Ein Betrag zusammen mit seinem dreibuchstabigen Währungscode, gehalten als zwei unabhängige Eingaben innerhalb einer beschrifteten Gruppe. Wird anschließend über die eigene Zahlenformatierung des Lesers angezeigt, wobei der Code statt eines Symbols gezeigt wird, sodass EUR und USD nie mehrdeutig sind.

Beide Teile sind zusammen erforderlich. Der Betrag muss sich als Zahl parsen lassen; der Code muss aus genau drei großgeschriebenen ASCII-Buchstaben bestehen. Das Code-Eingabefeld wandelt beim Tippen in Großbuchstaben um und filtert Buchstaben, weil die Prüfung selbst Kleinschreibung nicht umwandelt — sie weist sie zurück.

| Beispieleingabe | Was passiert |
| --- | --- |
| 100.50 mit dem Code USD | Angenommen. Wird als Betrag neben dem Code angezeigt, zum Beispiel USD 100.50. |
| 100.50 mit dem Code usd | Zurückgewiesen, sofern es je den Server erreicht: VALIDATION_INVALID_FORMAT, unter Nennung der Anforderung von drei Buchstaben nach ISO 4217. Im Formular selbst erzwingt das Eingabefeld beim Tippen Großschreibung, sodass Sie das normalerweise nicht zu sehen bekommen. |
| 100.50 mit leer gelassenem Code | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Das Formular blockiert dies bereits, bevor es den Server aufruft, mit einer Meldung, dass das Feld sowohl einen Betrag als auch einen Währungscode braucht. |
| Der Betrag leer gelassen, mit dem Code USD | Auf dieselbe Weise zurückgewiesen. Ein Code ohne Betrag ist ein defekter Wert, kein gelöschter — nur wenn beide Teile fehlen, zählt das als leer. |
| 100.50 mit dem Code ZZZ | Angenommen. Geprüft wird nur die Form des Codes, nie seine Mitgliedschaft in der echten ISO-4217-Liste, sodass ein wohlgeformter, aber nicht existierender Code durchkommt. Die Anzeige weicht für einen Code, den der Browser des Lesers nicht erkennt, auf "ZZZ 100.50" aus. |
| 10050 mit dem Code USD | Angenommen, und bedeutet zehntausendfünfzig. In der Speicherung benutzerdefinierter Felder gibt es nirgends kleinste Währungseinheiten — 100.50 wird als 100.50 gespeichert, nie als 10050. |

### Duration

Eine Zeitdauer, gezählt in Minuten. Wird als numerisches Eingabefeld mit sichtbarer Beschriftung "minutes" daneben dargestellt, nie als nackte, unbeschriftete Zahl.

Der Wert muss sich als Zahl parsen lassen und darf nicht negativ sein. Null wird angenommen — ein rechtmäßiger "kein Puffer"-Wert. Es gibt überhaupt keine Obergrenze.

| Beispieleingabe | Was passiert |
| --- | --- |
| 90 | Angenommen, und als 90 minutes angezeigt. |
| 1.5 | Angenommen, und exakt als 1.5 gehalten — neunzig Sekunden. Dezimalstellen werden nicht auf ganze Minuten gerundet. |
| 0 | Angenommen. Null ist eine echte Antwort, keine leere. |
| 5400 | Angenommen — 5.400 Minuten, das sind dreieinhalb Tage. Nichts warnt Sie, denn es gibt kein Maximum. |
| -5 | Zurückgewiesen: VALIDATION_RANGE, mit einer Meldung, dass der Wert nicht negativ sein darf. |

## Daten und Uhrzeiten

### Date

Ein Kalenderdatum ganz ohne Zeitanteil — ein Geburtstag, ein Vertragsdatum, ein Ablaufdatum. Wird als Datumsauswahl dargestellt.

Es wird nur geprüft, ob sich der Wert als Datum parsen lässt. Da der gespeicherte Wert ein reines Kalenderdatum ist und kein Zeitpunkt, liest er sich für jeden Betrachter unabhängig von dessen Zeitzone identisch zurück.

| Beispieleingabe | Was passiert |
| --- | --- |
| 2026-08-21 | Angenommen, und für jeden Betrachter, überall, als dasselbe Kalenderdatum zurückgelesen. |
| Ein Datum mit angehängtem Zeitanteil | Ignoriert. Date hält keinen Zeitanteil, sodass eine zusammen mit dem Datum übermittelte Uhrzeit schlicht nicht gespeichert wird. Verwenden Sie DateTime, wenn die Uhrzeit eine Rolle spielt. |
| "next Tuesday" | Zurückgewiesen: VALIDATION_INVALID_FORMAT — die Meldung lautet "expects a date". |

### DateTime

Ein genauer Zeitpunkt zusammen mit der Zeitzone, zu der er gehört. Beide Hälften werden gespeichert, sodass ein Anstoß um 18:00 Uhr in Kairo für jemanden, der von London aus schaut, weiterhin als 18:00 Uhr in Kairo gelesen wird.

Der Zeitpunkt muss sich parsen lassen, und die Zeitzone muss ein Zonen-Bezeichner sein, den der Server erkennt — in der Praxis ein IANA-Bezeichner wie "Africa/Cairo", wobei die zugrunde liegende Prüfung plattformabhängig ist und eine unter Windows gehostete Bereitstellung auch einen nativen Windows-Bezeichner wie "Egypt Standard Time" akzeptiert. Die Zone ist erforderlich, sobald eine der beiden Hälften vorhanden ist — ein Zeitpunkt ohne Zone wird zurückgewiesen, nicht still interpretiert. Das Formular zeigt die Zone als kleinen Hinweis neben der eingegebenen Uhrzeit, mit einem Link Change, der eine durchsuchbare Auswahl öffnet.

| Beispieleingabe | Was passiert |
| --- | --- |
| 18:00 Uhr am 21. August 2026, Zone Africa/Cairo | Angenommen. Sowohl der Zeitpunkt als auch seine Zone werden exakt wie eingegeben zurückgelesen. |
| 18:00 Uhr am 21. August 2026, Zone leer gelassen | Zurückgewiesen: VALIDATION_INVALID_TIMEZONE. Ein Zeitpunkt ohne Zone ist genau das, was DateTime verhindern soll. |
| 18:00 Uhr am 21. August 2026, Zone Not/AZone | Zurückgewiesen: VALIDATION_INVALID_TIMEZONE, unter Nennung des nicht erkannten Bezeichners. Zonen sind echte IANA-Namen wie Africa/Cairo oder Asia/Tokyo. |
| Sowohl der Zeitpunkt als auch die Zone leer gelassen | Als leer behandelt: gelöscht, wenn das Feld optional ist, zurückgewiesen mit VALIDATION_REQUIRED, wenn es Required ist. Nur wenn beide Hälften fehlen, zählt das als leer. |

### Time

Eine Tageszeit im 24-Stunden-Format, einschließlich Sekunden, ohne zugehöriges Datum — eine Öffnungszeit, eine Sperrstunde, ein Anstoßzeitpunkt. Wird als native Zeitauswahl mit aktivierten Sekunden dargestellt und anschließend im jeweils eigenen lokalen Zeitformat des Lesers angezeigt.

Der Wert muss aus durch Doppelpunkte getrennten Stunden, Minuten und Sekunden bestehen, mit Stunden von 0 bis 23, Minuten von 0 bis 59 und Sekunden von 0 bis 59. Nicht aufgefüllte Eingaben werden angenommen und normalisiert statt zurückgewiesen.

| Beispieleingabe | Was passiert |
| --- | --- |
| 14:30:00 | Angenommen, und im eigenen Format des Lesers angezeigt — zum Beispiel 2:30:00 PM für einen englischsprachigen (US-)Leser. |
| 9:5:0 | Angenommen, und vor der Speicherung auf 09:05:00 normalisiert. Zwei Übermittlungen derselben Uhrzeit mit unterschiedlicher Ziffernbreite landen immer identisch. |
| 24:00:00 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Stunden laufen von 0 bis 23, sodass 24 außerhalb des Bereichs liegt. |
| 12:60:00 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Minuten laufen von 0 bis 59. |
| 2:30 PM | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Zwölf-Stunden-Text wird nicht geparst — die gespeicherte Form ist immer 24-Stunden, auch wenn die Anzeige es nicht ist. |

## Kontaktdaten und Links

### Email

Eine E-Mail-Adresse. Wird als natives E-Mail-Eingabefeld dargestellt und anschließend als klickbarer Mail-Link angezeigt.

Die Adresse wird als echte Adresse geparst statt gegen ein Muster abgeglichen, und sie darf nichts als die Adresse enthalten. Groß-/Kleinschreibung bleibt exakt wie eingegeben erhalten — keine Umwandlung in Kleinbuchstaben.

| Beispieleingabe | Was passiert |
| --- | --- |
| User.Name+Tag@Example.COM | Angenommen, mit exakter Groß-/Kleinschreibung gespeichert, und als klickbarer Mail-Link angezeigt. |
| "Test User <test@example.com>" | Zurückgewiesen: VALIDATION_INVALID_EMAIL. Eine Umhüllung mit Anzeigenamen lässt sich zwar als Adresse parsen, wird aber zurückgewiesen statt still entfernt, weil ein Email-Feld keinen Anzeigenamen zu bewahren hat. |
| not-an-email | Zurückgewiesen: VALIDATION_INVALID_EMAIL. |

### Url

Eine Webadresse. Wird als natives URL-Eingabefeld dargestellt und anschließend als echter Link angezeigt, der sich in einem neuen Tab öffnet.

Der Wert muss eine absolute Adresse sein, deren Schema exakt http oder https ist. Jedes andere Schema wird zurückgewiesen. Das Schema wird beim Ausgeben erneut geprüft, bevor der Wert je als Link gerendert wird.

| Beispieleingabe | Was passiert |
| --- | --- |
| https://example.com/team | Angenommen, und als Link angezeigt, der sich in einem neuen Tab öffnet. |
| http://localhost:3000 | Angenommen. Einfaches http ist bewusst erlaubt — eine Firmenseite oder eine interne Adresse während der Einrichtung ist legitime Daten. |
| example.com | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Ein nackter Host wird zurückgewiesen statt erraten, sodass nichts entscheiden muss, ob http oder https gemeint war. |
| javascript:alert(1) | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Das ist eine echte Sicherheitsgrenze, keine Stilregel — und weil das Schema erneut vor der Anzeige geprüft wird, erscheint sogar ein Wert, der vor Einführung dieser Prüfung gespeichert wurde, als reglosen Text statt als aktiver Link. |
| ftp://example.com | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Nur http und https stehen auf der Liste. |

### Phone

Eine Telefonnummer im internationalen Format. Wird über eine Länderauswahl mit Flaggen und Suche dargestellt und anschließend zur besseren Lesbarkeit umformatiert angezeigt — zum Beispiel +20 123 456 7890.

Der gespeicherte Wert muss mit einem + beginnen, seine erste Ziffer darf nicht Null sein, und er muss insgesamt zwischen 8 und 15 Ziffern enthalten. Das ist eine reine Formprüfung.

| Beispieleingabe | Was passiert |
| --- | --- |
| +201234567890 | Angenommen, und umformatiert angezeigt statt als nackte gespeicherte Zeichenkette. |
| 01234567890 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Das führende + ist Teil des Formats. |
| +0123456789 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Eine Landesvorwahl beginnt nie mit Null. |
| +1234567 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Sieben Ziffern liegen unter dem Minimum von acht. |
| +10000000000 | Vom Server angenommen, der nur die Form prüft und nicht, ob die Nummer wirklich existieren könnte. Die Auswahlkomponente des Formulars prüft die Nummer zusätzlich gegen den echten Nummernplan des gewählten Landes, sodass Sie diesen Wert nicht über die Oberfläche erzeugen können — nur über eine Anfrage, die das Formular umgeht. |

## Ja/Nein und Farbe

### Boolean

Ein einfaches Ja oder Nein. Wird als Ein/Aus-Schalter dargestellt. Hat weder Platzhalter noch Optionen.

Es werden nur die Wörter true und false geparst, unabhängig von Groß-/Kleinschreibung. Nichts anderes wird als Synonym behandelt.

| Beispieleingabe | Was passiert |
| --- | --- |
| true | Angenommen. |
| false | Angenommen. |
| 1 | Zurückgewiesen: VALIDATION_INVALID_FORMAT — die Meldung lautet "expects a boolean". Eine numerische 1 wird nicht als true gelesen. |
| yes | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Weder yes/no noch on/off wird angenommen. |

### Color

Eine Farbe, gespeichert als Hex-Wert. Wird als Raster aus zwanzig Farbfeldern plus einer benutzerdefinierten Hex-Eingabe dargestellt und anschließend als Hex-Text mit einem kleinen passenden Farbchip daneben angezeigt.

Der Wert muss aus einem # gefolgt von genau drei oder genau sechs Hexadezimalziffern bestehen. Groß-/Kleinschreibung wird beim Speichern auf Kleinbuchstaben normalisiert; die Länge nicht.

| Beispieleingabe | Was passiert |
| --- | --- |
| #AABBCC | Angenommen, und als #aabbcc gespeichert. Großbuchstaben werden auf Kleinbuchstaben umgelegt. |
| #abc | Angenommen, und als #abc beibehalten. Die Kurzform wird nie zu #aabbcc erweitert, auch wenn ein Renderer beide als dieselbe Farbe behandelt — sodass dieselbe Farbe über verschiedene Datensätze hinweg rechtmäßig auf zwei Arten gespeichert sein kann. |
| aabbcc | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Das führende # ist erforderlich. |
| #ab | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Drei oder sechs Ziffern, nichts dazwischen. |
| red | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Farbnamen werden nicht angenommen, nur Hex-Werte. |

## Verweise auf einen anderen Datensatz

Die letzten beiden Typen speichern selbst keinen Text. Jeder speichert einen Verweis auf einen Datensatz an anderer Stelle im Produkt, und der angezeigte Name wird jedes Mal, wenn das Feld angezeigt wird, frisch nachgeschlagen, statt zusammen mit dem Verweis gespeichert zu werden. Beide speichern dieselben zwei Bestandteile — die Art des Datensatzes und die Identität dieses Datensatzes — und beide behandeln einen Wert nur dann als leer, wenn beide Bestandteile fehlen. Es gibt weit mehr dazu zu sagen, als in eine Tabelle passt; die Seiten Referenzfelder und Referenz-Lookups sagen es.

### EntityReference

Ein Verweis auf einen Datensatz jeder Art, für die diese Installation zuständig sein kann und die Sie ansehen dürfen. Wird als durchsuchbare Auswahl über diese Art von Datensatz dargestellt — davor eine zweite Auswahl für die Art selbst, wenn die Definition keine festlegt.

Beide Bestandteile sind zusammen erforderlich. Die Art des Datensatzes muss registriert sein und, wenn die Definition eine festlegt, genau diese sein. Die Identität muss lesbar sein. Und Sie müssen in der Lage gewesen sein, diesen Datensatz im Moment des Speicherns zu lesen — das verhindert, dass ein Verweis benutzt wird, um an Daten zu gelangen, die Sie nicht direkt öffnen dürfen. Jede Prüfung weist mit ihrer eigenen Meldung zurück statt mit einer allgemeinen.

| Beispieleingabe | Was passiert |
| --- | --- |
| Ein über die Auswahlkomponente gewähltes Mitglied des Personals | Angenommen. Die Antwort erfasst sowohl die Art des Datensatzes als auch dessen Identität, und die Auswahlkomponente zeigt von da an den aktuellen Namen des Datensatzes. |
| Eine gewählte Art von Datensatz, ohne gewählten Datensatz | Als unvollständiger Verweis zurückgewiesen. Ein halber Verweis wird nicht als leeres Feld behandelt — er bedeutet, dass jemand mit dem Antworten begonnen und aufgehört hat. |
| Ein gewählter Datensatz, ohne übermittelte Art von Datensatz | Auf dieselbe Weise zurückgewiesen. Eine Identität ohne Art von Datensatz benennt eine Zeile, aber keine Tabelle, sodass es nichts gibt, worin nachgeschlagen werden könnte. |
| Eine Person, bei einem auf Mitarbeitende festgelegten Feld | Zurückgewiesen, und die Meldung nennt sowohl, was das Feld erwartet, als auch, was ankam. Die Festlegung ist eine bewusste Einschränkung, also ist dies die Zurückweisung, die funktioniert, statt zu versagen. |
| Eine Art von Datensatz, die nicht registriert ist | Zurückgewiesen: ENTITY_UNKNOWN_TYPE, unter Nennung des Bezeichners. Nur über eine Anfrage erreichbar, die die Auswahlkomponente umgeht, denn diese bietet nie eine nicht registrierte Art von Datensatz an. |
| Eine gespeicherte Identität, um ein Zeichen verändert | Zurückgewiesen: ENTITY_INVALID_ID. Eine Identität ist undurchsichtig und muss exakt so zurückgesendet werden, wie sie empfangen wurde — ein verändertes Zeichen macht sie unlesbar. |
| Ein Datensatz einer Art, die Sie nicht ansehen dürfen | Zurückgewiesen: AUTH_FORBIDDEN, unter Nennung des Felds. Einen Verweis auf einen Datensatz zu speichern ist eine aufgeschobene Lesung dieses Datensatzes, braucht also dieselbe Berechtigung, die auch dessen Lesen bräuchte. |
| Beide Teile leer gelassen | Als leer behandelt: gelöscht, wenn das Feld optional ist, zurückgewiesen mit VALIDATION_REQUIRED, wenn es Required ist. Nur wenn beide Bestandteile fehlen, zählt das als leer. |

### UserReference

Ein Verweis auf ein Benutzerkonto — assigned to, reviewed by, account manager. Wird als durchsuchbare Auswahl über Benutzerkonten dargestellt und zeigt nie ein Element zur Wahl einer Art von Datensatz, weil es nur eine gibt.

Jede Prüfung, die EntityReference vornimmt, plus eine engere Regel: Die einzige akzeptierte Art von Datensatz ist ein Benutzerkonto. Diese Liste ist von der Plattform festgelegt, nicht durch Konfiguration, und ein Versuch, diesen Typ auf etwas anderes zu richten, wird sowohl bei der Konfiguration einer Definition als auch beim Speichern eines Werts zurückgewiesen.

| Beispieleingabe | Was passiert |
| --- | --- |
| Ein über die Auswahlkomponente gewähltes Benutzerkonto | Angenommen, exakt wie bei EntityReference. Die Antwort ist auf dieselbe Weise selbstbeschreibend. |
| Ein Konto, dessen Anmeldung derzeit gesperrt ist | Angenommen. Ein gesperrtes Konto ist ruhend, nicht gelöscht: Es existiert weiterhin, wird von der Auswahlkomponente weiterhin mit einer Inaktiv-Markierung angeboten, und ist eine legitime Antwort für etwas, das bereits geschehen ist. |
| Ein Administrator-Datensatz | Zurückgewiesen, mit einer Meldung, die nennt, was erlaubt ist. Ein Administrator kann zu überhaupt keinem Arbeitsbereich gehören, was die eine Eigenschaft ist, die ein Referenzziel niemals haben darf. |
| Eine Benutzergruppe | Auf dieselbe Weise zurückgewiesen. Eine Gruppe ist gefahrlos zu lesen, aber keine Person, und ein als UserReference typisiertes Feld, das sich zu einer Gruppe auflöste, würde über das lügen, was es enthält. |
| Ein Anmelde-Theme | Auf dieselbe Weise zurückgewiesen. Eine gemeinsam genutzte Plattformkatalog-Zeile gehört zu keinem Arbeitsbereich und ist ebenfalls keine Person — doppelt ausgeschlossen. |
| Beide Teile leer gelassen | Zu genau denselben Bedingungen als leer behandelt wie bei EntityReference. |

## Medien und formatierter Text

File und Image sind auf dieselbe Weise gebaut wie die beiden Referenztypen oben — ein Verweis, kein gespeicherter Text —, aber jeder verweist auf eine einzelne hochgeladene Datei statt auf einen anderen Datensatz. RichText ist wieder anders: Es speichert echten formatierten Inhalt, verfasst im eigenen Editor des Produkts.

### File

Ein Verweis auf eine hochgeladene Datei — eine unterschriebene Haftungsfreistellung, ein ärztliches Attest, ein Versicherungsdokument. Wird als kleines Statuselement dargestellt, das anzeigt, ob eine Datei angehängt ist, mit einer Schaltfläche Clear, wenn das der Fall ist.

Ein gespeicherter Wert wird nur angenommen, wenn die referenzierte Datei tatsächlich an den Datensatz angehängt ist, den Sie gerade bearbeiten — eine Sicherheitsprüfung, die verhindert, dass eine für einen Datensatz bestimmte Datei von einem anderen aus referenziert wird. Das Anhängen einer neuen Datei ist über diesen Bildschirm noch nicht möglich: Das Feld lässt sich bereits heute definieren, und ein vorhandener Wert lässt sich ansehen oder löschen, aber ihn zum ersten Mal auszufüllen kommt erst mit einem künftigen Release.

| Beispieleingabe | Was passiert |
| --- | --- |
| Ein Datensatz, dessen File-Feld bereits einen Wert enthält | Wird als angehängt angezeigt, mit einem Element Clear. Ein Element zum Anhängen gibt es derzeit nicht daneben. |
| Eine angehängte Datei löschen, dann speichern | Angenommen — der Wert wird entfernt. |

### Image

Das Gegenstück zu File, beschränkt auf Bilder — ein Spielerfoto, eine Hero-Aufnahme einer Anlage, ein Vereinswappen. Dasselbe Statuselement, dieselbe derzeitige Einschränkung beim Anhängen eines neuen Werts.

Alles, was File prüft, plus die referenzierte Datei selbst muss ein Bild sein. Das Anhängen eines neuen Bildes ist über diesen Bildschirm ebenfalls noch nicht möglich — siehe File oben.

| Beispieleingabe | Was passiert |
| --- | --- |
| Ein Datensatz, dessen Image-Feld bereits einen Wert enthält | Wird als angehängt angezeigt, mit einem Element Clear. |

### RichText

Formatierte Prosa, verfasst im eigenen Editor des Produkts — eine Trainernotiz mit Absätzen und einer Aufzählungsliste, ein Hinweistext zu einer Richtlinie mit einem Link. Wird als echter Rich-Text-Editor dargestellt, nicht als schlichtes Feld.

Bis zu 50.000 Zeichen Markup, geprüft bevor es automatisch bereinigt wird: Ein Inline-Stil und ein eingebettetes Bild werden beide entfernt, weil ersteres die umgebende Seite optisch kapern kann und letzteres im Stillen nachverfolgen kann, wer das Feld später ansieht. Dabei erscheint keine gesonderte Warnung — öffnen Sie das Feld anschließend erneut, und was Sie sehen, ist genau das, was erhalten blieb.

| Beispieleingabe | Was passiert |
| --- | --- |
| Ein Absatz mit einem fett gedruckten Wort und einer Aufzählungsliste | Angenommen, und jedes Element bleibt erhalten. |
| Eingefügter Inhalt mit angewendetem Inline-Stil | Angenommen, mit entferntem Stil. Der sichtbare Text und die Struktur bleiben erhalten. |
| Inhalt mit eingebettetem Bild | Angenommen, mit entferntem Bild. Ein Bild gehört stattdessen in ein File- oder Image-Feld. |
| Mehr als 50.000 Zeichen Markup | Zurückgewiesen: VALIDATION_MAX_LENGTH — kürzen Sie es und versuchen Sie es erneut. |

## Leere Werte und der Schalter Required

Jeder Typ teilt eine Definition von leer, und sie wird vor allem anderen geprüft. Ein Wert zählt als leer, wenn:

- er beim Speichern vollständig fehlt;
- er leer ist oder aus nichts als Leerzeichen besteht;
- bei MultiSelect die Liste der Auswahlen explizit leer ist;
- bei DateTime sowohl der Zeitpunkt als auch die Zeitzone fehlen — nicht nur eines von beiden;
- bei Currency sowohl der Betrag als auch der Währungscode fehlen — nicht nur eines von beiden;
- bei EntityReference, UserReference, File und Image beide Hälften des Verweises fehlen — nicht nur eine davon.

Ein leerer Wert bei einem Required-Feld wird mit VALIDATION_REQUIRED zurückgewiesen. Ein leerer Wert bei einem optionalen Feld wird angenommen, und die gespeicherte Antwort wird gelöscht — die Zeile bleibt erhalten statt gelöscht zu werden, sodass der Verlauf nicht verloren geht.

> [!NOTE]
> **Rating ist die Ausnahme, die man sich merken sollte**
> 
> Eine explizit übermittelte 0 bei einem Rating-Feld ist ein echter, nicht leerer Wert und besteht die Bereichsprüfung von 1 bis 5 ebenso wenig wie eine 6. Nur eine wirklich fehlende oder leere Übermittlung zählt als unbewertet. Unabhängig davon, und aus demselben Grund, aus dem ein Schieberegler eine Position braucht, erscheint ein unberührtes Rating-Feld so, als stünde es auf 1, während es dabei leer bleibt.

## Fehlercodes, die Ihnen begegnen können

Fast jede Zurückweisung ist ein HTTP 422 mit einem dieser maschinenlesbaren Codes; zwei davon sind stattdessen ein 403, weil es dabei um Ihren Zugriff geht, nicht um die Form dessen, was Sie gesendet haben. Ein dritter verdient eine gesonderte Erwähnung: Sein Codename liest sich wie ein 404, aber die Antwort ist trotzdem ein 422 — siehe den Hinweis daneben weiter unten. Sollten Sie je einen 500 beim Speichern eines Werts für ein benutzerdefiniertes Feld sehen, ist das ein meldenswerter Fehler — der Validierungspfad ist so geschrieben, dass er sauber zurückweist, niemals versagt.

| Code | Wann er ausgelöst wird |
| --- | --- |
| VALIDATION_REQUIRED | Das Feld ist Required, und der übermittelte Wert ist leer oder besteht nur aus Leerzeichen. |
| VALIDATION_INVALID_FORMAT | Der Wert entspricht nicht der vom Typ erwarteten Form — eine nicht parsbare Zahl, ein nicht parsbares Datum oder eine nicht parsbare Uhrzeit, eine Option, die nicht auf der Liste steht, ein nicht zulässiges URL-Schema, eine falsche Telefonform, eine falsche Hex-Farbe, ein falscher Währungscode, oder die meisten Validator-Fehlschläge. |
| VALIDATION_INVALID_EMAIL | Der Wert eines Email-Felds ist keine echte Adresse oder trägt einen Anzeigenamen. |
| VALIDATION_INVALID_TIMEZONE | Bei einem DateTime-Wert fehlt die Zeitzone, sobald ein Zeitpunkt vorhanden ist, oder er nennt eine Zone, die der Server nicht erkennt. |
| VALIDATION_RANGE | Eine Zahl liegt außerhalb der Grenzen ihres Typs — Percent außerhalb von 0 bis 100, Rating außerhalb einer ganzen Zahl von 1 bis 5, eine negative Duration, oder außerhalb der eigenen Grenzen eines Numeric-Range-Validators. |
| VALIDATION_MAX_LENGTH | Text jenseits von 4.000 Zeichen, LongText jenseits von 10.000, RichText jenseits von 50.000, ein Email oder Url jenseits von 4.000, mehr als 19 MultiSelect-Auswahlen, oder die Obergrenze eines Length-Range-Validators. |
| VALIDATION_MIN_LENGTH | Die Untergrenze eines Length-Range-Validators. |
| VALIDATION_UNIQUE | Dieselbe MultiSelect-Option wurde in einem Speichervorgang mehr als einmal übermittelt. |
| ENTITY_UNKNOWN_TYPE | Ein Verweis nennt eine Art von Datensatz, die in dieser Installation nicht registriert ist. |
| ENTITY_INVALID_ID | Die gespeicherte Identität eines Verweises ließ sich nicht lesen — auf dem Weg irgendwo verändert, oder ein Wert, der von vor einer Änderung stammt. |
| AUTH_FORBIDDEN | Ein Verweis zeigt auf einen Datensatz, den Sie nicht lesen dürfen. Dies ist ein 403, kein 422, weil es um Ihren Zugriff geht und nicht um die Form des Werts. |
| AUTH_FORBIDDEN | Ein File- oder Image-Wert zeigt auf eine hochgeladene Datei, die nicht an den Datensatz angehängt ist, den Sie gerade bearbeiten. Dies ist ein 403, aus demselben Grund wie der Forbidden-Fall bei Referenzen oben — es geht um Eigentümerschaft, nicht um die Form. |
| ENTITY_NOT_FOUND | Die ID eines File- oder Image-Werts lässt sich nicht entschlüsseln, oder sie entschlüsselt sich zu einer hochgeladenen Datei, die nicht mehr existiert. Der Codename liest sich wie ein 404, aber die Antwort ist ein 422 — dieselbe Form, die jede andere Zurückweisung eines fehlerhaften Werts auf dieser Seite verwendet, nicht die Not-found-Form, die ein Client aufgrund des Namens erwarten könnte. |
| VALIDATION_INVALID_FORMAT | Der Wert eines Image-Felds zeigt auf eine Datei, die kein Bild ist. |
| VALIDATION_INVALID_FORMAT | Der Wert eines RichText-Felds wurde nicht als Objekt mit einer Eigenschaft 'html' gesendet. |

> [!NOTE]
> **Meldungen nennen den Schlüssel, nicht die Bezeichnung**
> 
> Fehlermeldungen zitieren den maschinenlesbaren Schlüssel des Felds — 'shirt_size' — statt seiner Anzeigebezeichnung. Wenn Sie eine Meldung einem Feld zuordnen, gleichen Sie über den Schlüssel ab.

## Der Bildschirm Werttypen im Produkt

Das Produkt führt einen eigenen schreibgeschützten Katalog dieser Typen, erreichbar über einen Link im Seitenkopf der Seite Benutzerdefinierte Felder. Das ist Dokumentation, keine Konfiguration: Nichts darauf kann hinzugefügt, bearbeitet oder entfernt werden, weil Werttypen von der Plattform festgelegt sind. Er ist hinter derselben Berechtigung wie der Bildschirm Benutzerdefinierte Felder selbst verborgen, und er ist vollständig übersetzt, rechts-nach-links eingeschlossen.

Jede Zeile zeigt den Namen des Typs, eine Beschreibung, wofür er gedacht ist, ob er einen Platzhalter annimmt, ob er eine Optionsliste besitzt, und ob er einen Validator unterstützt. Text ist die einzige Zeile, die Validator-Unterstützung zeigt — das macht die Text-exklusive Grenze sichtbar.

Auf diesem Bildschirm gibt es bewusst keine Plan- oder Berechtigungsspalte. Werttypen sind nicht einzeln planabhängig freigeschaltet, sodass eine Spalte, die das Gegenteil andeutet, etwas zeigen würde, das nicht existiert.

---

## See Also

- [Benutzerdefinierte Felder](../../technical-docs/09-modules/custom-fields)
- [Referenzfelder](../../technical-docs/09-modules/custom-fields)
- [Validatoren](../../technical-docs/09-modules/custom-fields)

