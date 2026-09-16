# Benutzerdefinierte Felder

Fügen Sie den Datensätzen, die Sie bereits verwenden, eigene Felder hinzu — was ein benutzerdefiniertes Feld ist, woraus es besteht, wie sein Geltungsbereich festgelegt wird und wo Sie die übrige Dokumentation finden.

Mit benutzerdefinierten Feldern fügen Sie den Datensätzen, mit denen Sie ohnehin arbeiten, eigene Informationen hinzu — eine Nationalität bei einer Person, den bevorzugten Fuß bei einem Spieler, eine Bestellnummer bei einer Buchung — ohne auf ein Release zu warten und ohne dass jemand Code schreiben muss. Sie definieren das Feld einmal auf dem Bildschirm Benutzerdefinierte Felder, und von diesem Moment an zeigt jedes Erstellungs- und Bearbeitungsformular für diese Art von Datensatz es an, die Datensatzliste erhält dafür eine Spalte, und der eingegebene Wert wird bei genau diesem Datensatz gespeichert.

> [!TIP]
> **In einem Satz**
> 
> Ein benutzerdefiniertes Feld ist eine Frage, die Sie sich entscheiden, zu einem Datensatz zu stellen: einmal von einem Administrator definiert und von da an von jedem beantwortet, der diesen Datensatz ausfüllt.

## Was Sie bekommen

Benutzerdefinierte Felder sind keine frei formulierbare Notizbox, die seitlich an einen Datensatz angeflanscht ist. Jedes ist ein echtes, typisiertes, benanntes Feld mit eigenen Validierungsregeln, einem eigenen Platz im Formular, einer eigenen Spalte in der Liste und einem eigenen Prüfpfad.

### settings Einmal definiert, überall verwendet

Fügen Sie das Feld auf dem Bildschirm Benutzerdefinierte Felder hinzu, und jedes Erstellungs- und Bearbeitungsformular für diesen Datensatztyp übernimmt es, zusammen mit einer zusätzlichen Spalte in der Datensatzliste. Kein Release, kein Code, keine Wartezeit.

### check Geprüft beim Eingeben

Jeder Werttyp hat seine eigenen Regeln — eine echte E-Mail-Adresse, eine Hex-Farbe, eine Bewertung von 1 bis 5 —, sodass ein falscher Wert mit einer konkreten Meldung zurückgewiesen wird, statt still gespeichert und erst sechs Monate später entdeckt zu werden.

### layers Zweiundzwanzig Werttypen

Text und langer Text, formatierter Rich Text, Einzel- und Mehrfachauswahl, Zahlen, Prozentsätze, Bewertungen, Geldbeträge, Zeitdauern, Datumsangaben, Datum und Uhrzeit mit echter Zeitzone, Uhrzeiten, E-Mail, Webadressen, Telefonnummern, Ja/Nein und Farbe — dazu eine Datei und ein Bild sowie zwei Typen, die überhaupt keinen Text speichern, sondern stattdessen auf einen Datensatz in einem anderen Teil des Produkts verweisen.

### building Ihr eigenes, oder das der ganzen Plattform

Ein von Ihnen erstelltes Feld gehört ausschließlich Ihrem Arbeitsbereich. Plattformadministratoren können globale Felder anlegen, die jeder Arbeitsbereich erbt und die kein Arbeitsbereich bearbeiten oder löschen kann.

### shield Feld für Feld einschränkbar

Eine Rolle oder eine Benutzergruppe kann ein bestimmtes Feld vor den Personen verbergen, die sie innehaben, und das Produkt lässt niemanden, der einen Wert nicht sehen darf, diesen durch Bearbeiten des umgebenden Datensatzes löschen.

### chart Nachvollziehbar

Jede Änderung an einer Definition wird mit Wer und Wann protokolliert, ein Nutzungsbericht zeigt Ihnen, wie viele Antworten ein Feld enthält, bevor Sie es löschen, und die gesamte Menge der Definitionen lässt sich in eine Tabellenkalkulation exportieren.

## Woraus ein Feld besteht

Dies ist die vollständige Menge dessen, was eine Felddefinition trägt. Drei davon sind nach dem Speichern dauerhaft, weil bereits erfasste Antworten keinen Sinn mehr ergäben, wenn sie sich änderten. Namen von Bedienelementen werden so angegeben, wie sie in der englischsprachigen Oberfläche erscheinen.

| Einstellung | Was sie ist | Später änderbar? |
| --- | --- | --- |
| Entity Type | Die Art von Datensatz, zu der das Feld gehört — Personen, Mitarbeitende, Buchungen und so weiter. | Nein — nach dem Speichern dauerhaft |
| Key | Der maschinenlesbare Name, verwendet in Fehlermeldungen und Exporten. Kleinbuchstaben, beginnt mit einem Buchstaben, nur Buchstaben, Ziffern und Unterstriche. | Nein — nach dem Speichern dauerhaft |
| Value Type | Einer der zweiundzwanzig Typen; er legt fest, was eingegeben werden kann und wie es geprüft wird. | Nein — nach dem Speichern dauerhaft |
| Label (English) | Die englische Bezeichnung, die Personen über dem Eingabefeld sehen. | Ja, jederzeit |
| Label (Arabic) | Die arabische Bezeichnung, optional. Fällt bei leerem Wert auf die englische zurück. | Ja, jederzeit |
| Placeholder (English / Arabic) | Optionaler, grau dargestellter Hinweistext im leeren Eingabefeld, für jede Sprache einzeln. | Ja, jederzeit |
| Required | Ob ein Datensatz gespeichert werden kann, während dieses Feld leer bleibt. | Ja, sofern keine Rolle oder Gruppe das Feld einschränkt |
| Sort Order | Wo das Feld im Verhältnis zu den anderen benutzerdefinierten Feldern im Formular steht. | Ja, jederzeit |
| Field Group | Die optionale Überschrift, unter der das Feld zusammengefasst wird. | Ja, jederzeit |
| Options | Die Liste der zulässigen Antworten. Nur bei Select und MultiSelect. | Ja, aber lesen Sie zuerst die Warnhinweise |
| Validator / Validator Parameter | Eine optionale zusätzliche Formatprüfung samt ihrer Einstellung. Nur bei Textfeldern. | Ja, aber lesen Sie zuerst die Warnhinweise |
| Target Entity Type | Die eine Art von Datensatz, auf die die Werte dieses Felds verweisen dürfen, oder nichts, damit jeder Wert seine eigene Art wählt. Nur bei EntityReference-Feldern. | Ja, aber lesen Sie zuerst die Warnhinweise |
| Sensitivity | Ein Klassifizierungs-Label — Unclassified, Internal, Confidential oder Restricted — für Berichte und den Umgang beim Export. | Ja, jederzeit |
| Include in exports | Eine Markierung, die angibt, ob die Werte dieses Felds in Exporte aufgenommen werden sollen. Sie wirkt sich nicht auf den Definitionsexport aus, der das Feld immer auflistet und den Wert dieser Markierung mit ausweist. | Ja, jederzeit |
| Active | Ob das Feld weiterhin in Formularen angeboten wird. Ein inaktives Feld behält seine gespeicherten Antworten. | Ja, jederzeit |
| Scope | Ob das Feld Ihrem Arbeitsbereich gehört oder der gesamten Plattform. Entschieden durch die Person, die es anlegt. | Nein — nach dem Speichern dauerhaft |

## Ein durchgerechnetes Beispiel, von Anfang bis Ende

Angenommen, die Akademie muss die Nationalität jedes Spielers erfassen, und das Produkt hat noch kein solches Feld. Nichts davon braucht einen Entwickler.

### Step 1: Entscheiden Sie, wonach Sie fragen

Die Frage lautet: "Welche Nationalität hat dieser Spieler?". Die Antwort ist ein kurzer Text ohne feste Auswahlliste, also ist der Werttyp Text. Wollten Sie tatsächlich eine feste Liste, wäre stattdessen Select die richtige Wahl — und diese Entscheidung ist dauerhaft, also lohnt sich ein Moment des Nachdenkens.

### Step 2: Definieren Sie das Feld

Wählen Sie auf dem Bildschirm Benutzerdefinierte Felder Hinzufügen. Wählen Sie den Datensatztyp für Personen, setzen Sie den Schlüssel auf nationality, die englische Bezeichnung auf Nationality, den Werttyp auf Text, und lassen Sie Required vorerst ausgeschaltet. Speichern.

### Step 3: Füllen Sie es aus

Öffnen Sie einen beliebigen Spielerdatensatz. Ein Abschnitt Benutzerdefinierte Felder zeigt nun ein Eingabefeld Nationality, leer. Geben Sie einen Wert ein und speichern Sie den Datensatz. Keine Fehlermeldung bedeutet, dass der Wert angenommen und bei diesem Spieler gespeichert wurde.

### Step 4: Lesen Sie ihn wieder aus

Öffnen Sie den Datensatz erneut, und der Wert ist da. Die Datensatzliste hat jetzt ebenfalls eine Spalte Nationality, sodass Sie die Antwort für jeden Spieler auf einen Blick sehen, ohne einen einzigen davon zu öffnen.

### Step 5: Ziehen Sie es an

Später entscheiden Sie, dass das Feld immer ausgefüllt sein muss. Bearbeiten Sie die Definition und schalten Sie Required ein. Von da an kann ein Spieler nicht mehr mit leerem Nationality gespeichert werden — aber Spieler, die zuvor mit leerem Feld gespeichert wurden, bleiben unverändert, bis jemand sie bearbeitet.

## Ihr Arbeitsbereich, oder die gesamte Plattform

Ein Feld, das ein Administrator innerhalb eines Arbeitsbereichs anlegt, gehört diesem Arbeitsbereich. Niemand in einem anderen Arbeitsbereich sieht es, und seine Antworten sind außerhalb davon nie sichtbar. Das ist der Normalfall und erfordert kein weiteres Nachdenken.

Ein Plattformadministrator, der ohne ausgewählten Arbeitsbereich arbeitet, legt stattdessen ein globales Feld an, und das Formular zeigt in diesem Fall einen Schalter Global (all tenants). Ein globales Feld wird von jedem Arbeitsbereich geerbt: Jeder kann es ausfüllen, und niemand außer einem Plattformadministrator kann es bearbeiten, umsortieren oder löschen. Globale Felder umgehen außerdem das Feldkontingent pro Arbeitsbereich.

> [!NOTE]
> **Der Geltungsbereich wird bei der Erstellung festgelegt**
> 
> Es gibt keine Möglichkeit, ein Arbeitsbereichsfeld nachträglich in ein globales umzuwandeln oder umgekehrt. Ist der Geltungsbereich falsch, muss das Feld im richtigen Geltungsbereich neu angelegt werden — und bereits zum alten Feld erfasste Antworten verbleiben beim alten Feld.

## Was benutzerdefinierte Felder nicht sind

Ein paar Dinge, die man vernünftigerweise von ihnen erwarten könnte, die sie aber bewusst nicht leisten.

- Sie sind kein Ersatz für eine echte Funktion. Ein benutzerdefiniertes Feld speichert und zeigt eine Antwort an; es berechnet nichts, löst nichts aus und erscheint in keinem Bericht, den Sie nicht selbst gebaut haben.
- Sie sind kein Zugriffskontrollmechanismus. Die Einstellung Sensitivity ist ein Label. Die Sicherheit auf Feldebene, konfiguriert auf Rollen und Benutzergruppen, ist das, was ein Feld tatsächlich verbirgt.
- Sie sind keine vollständige Dokumentenverwaltung. File und Image halten jeweils genau einen verwalteten Verweis, keinen Versionsverlauf und keine Galerie — umfassendere Anhang-Workflows gehören zu den eigenen Anhangfunktionen des Datensatzes. Das Anhängen eines neuen File- oder Image-Werts ist über diesen Bildschirm noch nicht möglich; beide Typen lassen sich definieren, und ein vorhandener Wert lässt sich ansehen oder löschen.
- Sie sind nicht frei formbar. Jedes Feld hat genau einen Werttyp, im Voraus gewählt und dauerhaft, und jeder Wert wird beim Eingeben dagegen geprüft.
- Sie wirken nicht rückwirkend. Ein Feld zu verschärfen — es als Pflichtfeld zu markieren oder eine Formatprüfung anzuhängen — geht nie zurück, um bereits gespeicherte Antworten erneut zu prüfen.

## Wie es weitergeht

Der Rest dieses Abschnitts behandelt jeden Teil vollständig.

| Seite | Was sie behandelt |
| --- | --- |
| Werttypen | Alle zweiundzwanzig Typen, einer nach dem anderen: was jeder speichert, was er akzeptiert, was er zurückweist, sowie durchgerechnete Beispieleingaben mit dem Fehlercode, den das Produkt zurückgibt. |
| Referenzfelder | Die beiden Typen, die auf einen Datensatz in einem anderen Teil des Produkts verweisen: welchen davon Sie verwenden, was tatsächlich gespeichert wird, warum niemals ein Name mitgespeichert wird, das Festlegen eines Ziels, was referenziert werden darf, sowie die Arbeitsbereichsregeln. |
| Referenz-Lookups | Die drei Lookups hinter einem Referenzfeld, was jede Antwort bedeutet, die fünf Fehlerzustände und wessen Problem jeder davon ist, was beim Löschen des referenzierten Datensatzes passiert, und wie sich die Auswahlkomponente verhält. |
| Ein Feld definieren | Das Definitionsformular Element für Element, die vollständige Schritt-für-Schritt-Anleitung, die Regeln für Schlüsselnamen, das Anlegen eines Felds direkt aus einem Datensatz heraus, und jede Ablehnung, auf die Sie stoßen können. |
| Feldgruppen | Das Zusammenfassen der Felder eines Datensatztyps unter Überschriften, der stabile Schlüssel, die Reihenfolge, das Löschen, globale Gruppen, und was Gruppen beeinflussen und was nicht. |
| Optionen | Das Schreiben der zulässigen Antworten für Select und MultiSelect, der zweisprachige Options-Editor, wie ein übermittelter Wert abgeglichen wird, und was eine spätere Änderung der Liste mit bestehenden Datensätzen macht. |
| Validatoren | Alle 13 integrierten Formatprüfungen mit gültigen und ungültigen Beispieleingaben, die sechs, die eine Einstellung benötigen, die sieben unterstützten Länder für Postleitzahlen, und wie eine Ablehnung aussieht. |
| Sicherheit auf Feldebene | Das Einschränken eines Felds auf einer Rolle oder Benutzergruppe, was eine eingeschränkte Person sieht, warum ihre Speichervorgänge verborgene Werte nicht zerstören, und warum sich Pflichtfeld und eingeschränkt nicht kombinieren lassen. |
| Felder verwalten | Bearbeiten, Deaktivieren, der Dialog zum Definitionsverlauf, der Nutzungs- und Auswirkungsbericht, das Löschen ohne Datenverlust, der Tabellenexport, und die beiden schreibgeschützten Referenzbildschirme. |
| Grenzwerte und Verhalten | Jede feste Obergrenze, jede bewusste Einschränkung und der Grund dafür — damit Sie keinen Nachmittag mit der Suche nach einer Einstellung verbringen, die es gar nicht gibt. |

## Berechtigungen

Die Arbeit mit Definitionen braucht eigene Berechtigungen. Ein von jemand anderem definiertes Feld auszufüllen braucht nichts weiter als Zugriff auf den Datensatz selbst.

| Berechtigung | Was sie erlaubt |
| --- | --- |
| custom-fields.view | Den Bildschirm Benutzerdefinierte Felder sehen, die Liste der Definitionen, die Dialoge History und Usage sowie die beiden schreibgeschützten Referenzbildschirme. |
| custom-fields.create | Eine Definition anlegen, auch über den Link Add custom field innerhalb eines Datensatzformulars. |
| custom-fields.update | Eine bestehende Definition bearbeiten. |
| custom-fields.delete | Eine Definition löschen, einschließlich der Bestätigung eines zerstörerischen Löschvorgangs. |
| custom-field-groups.view / .create / .update / .delete / .reorder | Die Feldgruppen-Funktion, gesondert freigeschaltet. Eine Rolle, die bereits jede der obigen Berechtigungen für benutzerdefinierte Felder besitzt, erhält diese nicht automatisch mit. |

> [!NOTE]
> **Benutzerdefinierte Felder sind Teil Ihres Plans**
> 
> Die Funktion ist berechtigungs- und kontingentgebunden: Die Free-Edition erlaubt null Felder, und jeder Plan hat eine Höchstzahl an Feldern pro Arbeitsbereich. Fehlt der Bildschirm Benutzerdefinierte Felder, fehlt die Schaltfläche Add, oder wird ein Speichervorgang wegen des Kontingents abgelehnt, ist das eine Frage des Plans und kein Fehler. Globale Plattformfelder zählen nicht gegen das Kontingent eines Arbeitsbereichs.

---

## See Also

- [Werttypen](../../technical-docs/09-modules/custom-fields)
- [Referenzfelder](../../technical-docs/09-modules/custom-fields)
- [Ein Feld definieren](../../technical-docs/09-modules/custom-fields)

