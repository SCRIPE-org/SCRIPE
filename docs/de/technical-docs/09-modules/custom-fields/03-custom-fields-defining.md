# Ein Feld definieren

Das Definitionsformular Element für Element, die vollständige Schritt-für-Schritt-Anleitung, die Regeln für Schlüssel, das Anlegen eines Felds direkt aus einem Datensatz heraus, jede Zurückweisung, und was sich nach dem Speichern noch ändern lässt.

Felddefinitionen leben auf dem Bildschirm Benutzerdefinierte Felder im Arbeitsbereich Administration. Diese Seite geht das gesamte Formular durch: jedes Element, was es sichtbar macht, was es tut, und was passiert, wenn ein Speichervorgang zurückgewiesen wird. Namen von Bedienelementen werden so angegeben, wie sie in der englischsprachigen Oberfläche erscheinen.

> [!TIP]
> **Zwei Entscheidungen, bevor Sie das Formular öffnen**
> 
> Der Datensatztyp und der Werttyp sind beide nach dem Speichern dauerhaft, und ebenso der Schlüssel. Alles andere lässt sich später bearbeiten. Sind Sie unsicher, welcher Werttyp passt, lesen Sie zuerst die Seite Werttypen — ein Feld neu anzulegen bedeutet, jede bereits dazu gespeicherte Antwort zu verlieren.

## Wo sich der Bildschirm befindet

Benutzerdefinierte Felder werden von vier verwandten Bildschirmen aus verwaltet.

- Der Bildschirm Benutzerdefinierte Felder selbst, im Arbeitsbereich Administration, ist, wo Definitionen angelegt, bearbeitet, deaktiviert und gelöscht werden, und wo ein Validator angehängt wird.
- Der Bildschirm Feldgruppen, erreichbar über einen Link im Seitenkopf dieser Seite, fasst die Felder eines Datensatztyps unter Überschriften zusammen.
- Die Bildschirme Werttypen und Entitätstypen, ebenfalls über diesen Seitenkopf erreichbar, sind schreibgeschützte Referenzen. Sie haben absichtlich keinen eigenen Eintrag in der Seitenleiste.
- Der Link Add custom field am Ende des Abschnitts Benutzerdefinierte Felder auf einem Datensatzformular öffnet dasselbe Definitionsformular in einem Seitenpanel, ohne den Datensatz zu verlassen.

## Das Formular, Element für Element

Nicht jedes Element ist immer sichtbar. Mehrere erscheinen erst, sobald ein bestimmter Werttyp oder Geltungsbereich gewählt ist, weshalb das Formular an einem gegebenen Tag kürzer aussieht als diese Tabelle.

| Element | Was es tut | Wann es erscheint |
| --- | --- | --- |
| Entity Type | Wählt den Datensatztyp, zu dem das Feld gehört. Datensatztypen ohne eigenen Bildschirm in dieser Anwendung werden nach den übrigen aufgeführt und mit API only markiert — ein Feld auf einem davon ist über die API erreichbar, hat aber nirgends, wo es dargestellt werden könnte. | Bei der Erstellung. Fest und nicht bearbeitbar, wenn das Formular aus einem Datensatz heraus geöffnet wird, und dauerhaft nach dem Speichern. |
| Key | Setzt den maschinenlesbaren Namen, der in Fehlermeldungen, Exporten und der API verwendet wird. Kleinbuchstaben, muss mit einem Buchstaben beginnen, und darf nur Buchstaben, Ziffern und Unterstriche enthalten. | Nur bei der Erstellung. Dauerhaft nach dem Speichern. |
| Label (English) | Die englische Bezeichnung, die über dem Eingabefeld auf jedem Formular gezeigt wird. Erforderlich. | Immer. |
| Label (Arabic) | Die arabische Bezeichnung. Optional — ein arabischsprachiger Leser sieht die englische Bezeichnung, wenn dies leer bleibt. | Immer. |
| Value Type | Wählt einen der zweiundzwanzig Typen und entscheidet damit über das Bedienelement, die Validierung und die Speicherung. Diese Wahl ist es, die das Feld Options, das Dropdown Validator oder das Dropdown Target Entity Type sichtbar macht. | Nur bei der Erstellung. Dauerhaft nach dem Speichern. |
| Placeholder (English) | Optionaler, grau dargestellter Hinweis im leeren Eingabefeld, auf Englisch — zum Beispiel "e.g. Enter your shirt size". | Nur bei den Werttypen, deren Bedienelement überhaupt einen Platzhalter hat. Boolean, Rating, Color, Date und die anderen auswahlbasierten Typen haben keinen. |
| Placeholder (Arabic) | Derselbe Hinweis auf Arabisch. | Nur bei den Werttypen, deren Bedienelement überhaupt einen Platzhalter hat. Boolean, Rating, Color, Date und die anderen auswahlbasierten Typen haben keinen. |
| Options | Enthält die Liste der zulässigen Antworten, eine Zeile pro Option, mit einer englischen und einer arabischen Bezeichnung für jede. Siehe die Seite Optionen. | Nur wenn der Werttyp Select oder MultiSelect ist. |
| Validator | Hängt eine der 13 integrierten Formatprüfungen an. Voreingestellt ist kein Validator. Siehe die Seite Validatoren. | Nur wenn der Werttyp Text ist. Für die anderen einundzwanzig Typen wird es nie gezeigt. |
| Validator Parameter | Liefert die Einstellung, die eine parametrisierte Prüfung braucht — ein Länder-Dropdown für Postal Code, Freitext für die anderen fünf. | Nur sobald einer der sechs parametrisierten Validatoren gewählt ist. |
| Target Entity Type | Legt das Feld auf eine Art von Datensatz fest, sodass jeder Wert auf einen Datensatz dieser Art zeigen muss. Seine erste Option, Not pinned — any allowed type, ist eine echte und dauerhafte Wahl statt eines Platzhalters: Lassen Sie sie stehen, und jeder Wert benennt stattdessen seine eigene Art von Datensatz. Es ist der einzige Weg, eine Festlegung zu löschen, bleibt also auch verfügbar, wenn die Liste der Arten leer ist oder nicht lädt, und das Element wird nie deaktiviert. | Nur wenn der Werttyp Entity Reference ist. Ein User-Reference-Feld zeigt es nie, weil sein einziges rechtmäßiges Ziel von der Plattform festgelegt ist und es nichts zu wählen gibt. Anders als die drei dauerhaften Einstellungen lässt sich diese später ändern — lesen Sie die Warnung auf dem Bearbeitungsformular, bevor Sie es tun. |
| Field Group | Ordnet das Feld einer der Feldgruppen des Datensatztyps zu, oder keiner Gruppe. Das Ändern des Datensatztyps löscht die Wahl. | Nur wenn Sie die Ansichtsberechtigung für Feldgruppen besitzen und — auf dem Hauptbildschirm für Definitionen — sobald ein Datensatztyp gewählt wurde; das Inline-Panel zeigt es bereits, sobald Sie die Berechtigung besitzen, da es den Datensatztyp bereits kennt. In beiden Fällen auch dann gezeigt, wenn der gewählte Datensatztyp noch keine Gruppen hat, wobei bis dahin nur "no group" angeboten wird. |
| Required | Weist einen Speichervorgang zurück, der das Feld leer lässt. Reine Leerzeichen zählen bei jedem Werttyp als leer. | Immer. |
| Sort Order | Positioniert das Feld im Verhältnis zu den anderen benutzerdefinierten Feldern im Formular. Niedrigere Zahlen kommen zuerst. | Immer. |
| Sensitivity | Beschriftet, wie der Inhalt des Felds behandelt werden soll — Unclassified, Internal, Confidential oder Restricted. Voreingestellt ist Unclassified. Es ist ein Label für Berichte und den Umgang beim Export; es steuert nicht, wer das Feld sehen kann. | Immer. |
| Include in exports | Markiert, ob die Werte dieses Felds in Exporte aufgenommen werden sollen. Standardmäßig eingeschaltet. Das ist Aufräumen, keine Berechtigung — wer das Feld bereits lesen kann, kann seine Werte weiterhin anderswo lesen —, und es entfernt das Feld nicht aus dem Definitionsexport, der es so oder so auflistet. | Immer. |
| Active | Ob das Feld weiterhin in Formularen angeboten wird. Es auszuschalten legt das Feld still, ohne die bereits dazu gespeicherten Antworten anzufassen. | Bei der Bearbeitung. Ein neu angelegtes Feld ist aktiv. |
| Global (all tenants) | Legt das Feld für jeden Arbeitsbereich der Plattform an statt für einen einzelnen. Globale Felder umgehen das Kontingent pro Arbeitsbereich, und nur ein Plattformadministrator kann sie anschließend bearbeiten oder löschen. | Nur für einen Plattform-Super-Admin, der ohne ausgewählten Arbeitsbereich arbeitet. Nur bei der Erstellung — der Geltungsbereich eines Felds ist dauerhaft. |

## Schritt für Schritt

Der gesamte Ablauf, für den gewöhnlichen Fall eines auf den Arbeitsbereich beschränkten Felds.

### Step 1: Öffnen Sie den Bildschirm Benutzerdefinierte Felder und wählen Sie Add

Der Bildschirm listet jedes Feld, das Ihr Arbeitsbereich sehen kann, einschließlich geerbter globaler Felder von der Plattform. Globale Zeilen tragen ein Abzeichen und bieten keine Bearbeitungs- oder Löschelemente.

### Step 2: Wählen Sie den Datensatztyp

Wählen Sie die Art von Datensatz, zu der das Feld gehört. Ist Ihr Datensatztyp als API only markiert, halten Sie inne und überdenken Sie es — das Feld wird gespeichert, aber nichts in der Oberfläche wird es darstellen.

### Step 3: Wählen Sie den Werttyp

Wählen Sie aus den zweiundzwanzig. Das ist die Entscheidung, die sich später nicht rückgängig machen lässt, und sie ist auch das, was das Feld Options, das Dropdown Validator oder das Dropdown Target Entity Type weiter unten im Formular erscheinen lässt.

### Step 4: Benennen Sie das Feld

Geben Sie die englische Bezeichnung ein, eine arabische, falls Sie eine haben, und den Schlüssel. Der Schlüssel ist dauerhaft, wählen Sie also etwas, das Sie auch in einem Jahr noch in einer Fehlermeldung erkennen.

### Step 5: Füllen Sie die eigenen Einstellungen des Typs aus

Fügen Sie bei Select und MultiSelect die Optionen hinzu. Wählen Sie bei Text einen Validator, falls Sie einen möchten, und liefern Sie dessen Einstellung. Entscheiden Sie bei Entity Reference, ob Sie einen Target Entity Type festlegen. Fügen Sie Platzhalter hinzu, wenn das Element sie annimmt.

### Step 6: Legen Sie Verhalten und Position fest

Schalten Sie Required ein oder aus, setzen Sie die Sort Order, und wählen Sie eine Field Group, falls Sie welche verwenden. Eine Gruppe bietet sich nur an, wenn sie zu dem gewählten Datensatztyp gehört.

### Step 7: Legen Sie die Klassifizierung fest

Sensitivity ist standardmäßig Unclassified, und Include in exports ist standardmäßig eingeschaltet. Lassen Sie beides unverändert, sofern Sie keinen Grund haben — insbesondere die Export-Voreinstellung existiert, damit Felder nie still aus einer Tabelle fehlen.

### Step 8: Speichern, und die Meldung lesen, falls zurückgewiesen

Eine Zurückweisung ist immer konkret darüber, was falsch ist. Die Tabelle weiter unten auf dieser Seite listet jede Ablehnung, auf die Sie stoßen können, und was sie bedeutet.

## Einen Schlüssel wählen

Der Schlüssel ist der maschinenlesbare Name des Felds. Er erscheint in jeder Fehlermeldung, im Tabellenexport und in der API. Er muss aus Kleinbuchstaben bestehen, mit einem Buchstaben beginnen, und darf nur Buchstaben, Ziffern und Unterstriche enthalten — und er muss für diesen Datensatztyp innerhalb Ihres Arbeitsbereichs eindeutig sein.

| Schlüssel | Was passiert |
| --- | --- |
| shirt_size | Angenommen. Das ist die Form, die Sie anstreben sollten. |
| preferred_foot_2 | Angenommen. Ziffern und Unterstriche sind nach dem ersten Zeichen in Ordnung. |
| Shirt_Size | Zurückgewiesen. Schlüssel bestehen aus Kleinbuchstaben. |
| 2nd_language | Zurückgewiesen. Ein Schlüssel muss mit einem Buchstaben beginnen. |
| shirt-size | Zurückgewiesen. Bindestriche gehören nicht zur Grammatik — verwenden Sie einen Unterstrich. |
| shirt size | Zurückgewiesen. Leerzeichen sind nicht erlaubt. |

> [!WARNING]
> **Der Schlüssel ist dauerhaft**
> 
> Sobald das Feld gespeichert ist, kann der Schlüssel von niemandem mehr geändert werden, weil bereits gespeicherte Antworten über ihn adressiert werden. Ist ein Schlüssel falsch, muss das Feld gelöscht und neu angelegt werden — und das Löschen zerstört die bereits dazu erfassten Antworten. Das ist das mit Abstand häufigste Bedauern, wenn ein Feld in Eile definiert wird.

## Ein Feld direkt aus einem Datensatz heraus hinzufügen

Sie müssen nicht verlassen, woran Sie gerade arbeiten, um ein Feld hinzuzufügen. Jedes Formular, das benutzerdefinierte Felder unterstützt, beendet seinen Abschnitt Benutzerdefinierte Felder mit einem Link Add custom field, gesperrt hinter der Erstellungsberechtigung.

### Step 1: Klicken Sie auf Add custom field

Das Definitionsformular öffnet sich in einem Seitenpanel statt in einem Dialog über einem Dialog. Das dahinterliegende Datensatzformular bleibt sichtbar und lesbar, und nichts, was Sie bereits eingetippt haben, geht verloren.

### Step 2: Beachten Sie, dass der Datensatztyp feststeht

Der Datensatztyp wird als Kontext gezeigt statt als Dropdown — es ist, welcher Bildschirm auch immer Sie sich gerade befinden. Jedes andere Element verhält sich exakt wie auf dem vollständigen Bildschirm, Validator-Dropdown eingeschlossen, mit einer Ergänzung, die dieses Panel hat und der vollständige Bildschirm nicht — siehe den nächsten Punkt.

### Step 3: Optional ein gemeinsam genutztes Option Set anhängen

Bei Select oder MultiSelect bietet dieses Panel — und nur dieses Panel, nicht das eigene Formular des Hauptbildschirms für Definitionen — neben dem manuellen Options-Editor eine Option-Set-Auswahl an. Eines zu wählen bindet es in demselben Schritt an das Feld, in dem Moment, in dem es angelegt wird: Manuell weiter oben eingetippte Optionen bleiben erhalten und werden mit denen des Sets zusammengeführt, statt durch sie ersetzt zu werden. Nur gezeigt, wenn Sie sowohl die Ansichts- als auch die Bindungsberechtigung für Option Sets besitzen.

### Step 4: Ausfüllen und speichern

Das Panel schließt sich, und das neue Feld erscheint sofort im weiterhin geöffneten Datensatzformular, leer und bereit zum Ausfüllen.

### Step 5: Mit dem Datensatz fortfahren

Füllen Sie das neue Feld zusammen mit allem anderen aus und speichern Sie den Datensatz einmal. Die Definition und die Antwort sind zwei getrennte Speichervorgänge, in dieser Reihenfolge.

> [!NOTE]
> **Wenn der Link nicht da ist**
> 
> Der Link Add custom field erscheint nur für jemanden mit der Erstellungsberechtigung. Ohne sie funktioniert der Abschnitt Benutzerdefinierte Felder weiterhin normal zum Ausfüllen bestehender Felder — nur die Abkürzung zum Definieren eines neuen fehlt. Und bei einem Datensatztyp ohne bisher definierte benutzerdefinierte Felder erscheint der Abschnitt Benutzerdefinierte Felder überhaupt nicht.

## Was zurückgewiesen wird, und warum

Jede Zurückweisung bei der Definition trägt eine konkrete Meldung. Dies sind diejenigen, auf die Sie tatsächlich vom Formular aus oder über eine Anfrage stoßen können, die es umgeht.

| Situation | Was Sie sehen |
| --- | --- |
| Ein Schlüssel, der für diesen Datensatztyp bereits existiert | Als bereits vorhanden zurückgewiesen. Schlüssel sind pro Datensatztyp innerhalb eines Arbeitsbereichs eindeutig — derselbe Schlüssel bei einem anderen Datensatztyp ist in Ordnung. |
| Ein Datensatztyp, der nicht registriert ist | Zurückgewiesen, unter Nennung des Schlüssels: Er ist kein registrierter Entitätstyp. Nur durch Umgehen des Dropdowns erreichbar. |
| Ein Select- oder MultiSelect-Feld ohne Optionen | Zurückgewiesen: Optionen sind für Select-Felder erforderlich. |
| Optionen geliefert für einen Typ, der sie nicht annimmt | Zurückgewiesen: Optionen sind nur für Select-Felder erlaubt. |
| Ein Validator, angehängt an ein Nicht-Text-Feld | Zurückgewiesen, unter Nennung des Typs: Ein Validator kann nur an ein Textfeld angehängt werden. Das Dropdown wird für diese Typen nicht einmal gezeigt, dies ist also der Server, der dasselbe ein zweites Mal zurückweist. |
| Ein parametrisierter Validator mit leer gelassener Einstellung | Zurückgewiesen, unter Nennung des Validators: Er benötigt einen Parameter. |
| Eine Einstellung für einen Validator geliefert, der keine annimmt | Zurückgewiesen, unter Nennung des Validators: Er akzeptiert keinen Parameter. |
| Ein Feld als Required markieren, während eine Rolle oder Gruppe es einschränkt | Zurückgewiesen, unter Nennung des Felds: Es kann nicht als erforderlich markiert werden, während es eingeschränkt ist. Entfernen Sie zuerst die Einschränkung, oder lassen Sie das Feld optional. |
| Eine Feldgruppe, die zu einem anderen Datensatztyp gehört | Zurückgewiesen: Die gewählte Feldgruppe gehört zu einem anderen Entitätstyp. Das Ändern des Datensatztyps auf dem Formular löscht die Gruppenwahl genau aus diesem Grund. |
| Ein Ziel festlegen, das kein registrierter Datensatztyp ist | Zurückgewiesen, unter Nennung des Bezeichners: Er ist kein registrierter Entitätstyp. Nur durch Umgehen des Dropdowns erreichbar, das nichts Unregistriertes anbietet. |
| Ein User-Reference-Feld auf etwas anderes als ein Benutzerkonto festlegen | Zurückgewiesen, unter Nennung des Werttyps und Auflistung dessen, was er tatsächlich erlaubt. Das Dropdown wird für diesen Typ überhaupt nicht gezeigt, dies ist also der Server, der zurückweist, was das Formular bereits abgelehnt hat anzubieten. |
| Ein globales Feld anlegen, ohne Plattform-Super-Admin zu sein | Zurückgewiesen: Nur ein Plattform-Super-Admin kann ein globales benutzerdefiniertes Feld anlegen. |
| Die Feldgrenze Ihres Plans überschreiten | Wegen Kontingent zurückgewiesen. Die Free-Edition erlaubt null Felder; jeder andere Plan hat sein eigenes Maximum pro Arbeitsbereich. Globale Plattformfelder zählen nicht dagegen. |

## Nach dem Speichern: Was sich noch ändern lässt

Drei Dinge sind dauerhaft, und alles andere ist es nicht. Es lohnt sich, zu wissen, was was ist, bevor Sie speichern, statt danach.

| Jederzeit bearbeitbar | Nach dem Speichern dauerhaft |
| --- | --- |
| ✅ Beide Bezeichnungen, und beide Platzhalter | ❌ Der Datensatztyp |
| ✅ Required — sofern keine Rolle oder Benutzergruppe das Feld einschränkt | ❌ Der Schlüssel |
| ✅ Sort Order, und die Field Group | ❌ Der Werttyp |
| ✅ Sensitivity, und Include in exports | ❌ Der Geltungsbereich — Arbeitsbereich oder global |
| ✅ Active, was das Feld stilllegt, ohne seine gespeicherten Antworten anzufassen |  |
| ✅ Die Optionsliste — auch wenn das Umbenennen einer Option ändert, was bestehende Datensätze anzeigen |  |
| ✅ Der Validator und seine Einstellung — auch wenn dies bereits gespeicherte Antworten nie erneut prüft |  |
| ✅ Der Target Entity Type eines Entity-Reference-Felds — bereits gespeicherte Antworten funktionieren weiter, und der nächste Speichervorgang einer Antwort der alten Art wird zurückgewiesen, bis sie erneut gewählt wird |  |

Für keine der vier dauerhaften Einstellungen gibt es einen Migrationspfad. Eine davon falsch zu haben bedeutet, das Feld zu löschen und neu zu beginnen, was die bereits dazu erfassten Antworten zerstört.

## Prüfen, ob es funktioniert hat

Vier schnelle Prüfungen, die fast jeden Fehler abfangen.

1. Öffnen Sie einen Datensatz dieses Typs. Der Abschnitt Benutzerdefinierte Felder sollte Ihr neues Feld zeigen, leer, mit der von Ihnen gesetzten Bezeichnung und dem Platzhalter.
2. Geben Sie einen Wert ein und speichern Sie. Kein Fehler bedeutet, dass der Wert angenommen wurde; öffnen Sie den Datensatz erneut und bestätigen Sie, dass er noch da ist.
3. Löschen Sie den Wert und speichern Sie erneut. Bei einem optionalen Feld sollte dies gelingen und das Feld wirklich leer lassen, nicht den alten Wert zeigen.
4. Prüfen Sie die Datensatzliste. Ihr Feld sollte dort ebenfalls eine zusätzliche Spalte sein, die die Antwort für jeden Datensatz auf einmal zeigt.

> [!NOTE]
> **Wenn das Feld nicht erscheint**
> 
> Prüfen Sie zuerst den Datensatztyp — ein Feld, das gegen einen als API only markierten Datensatztyp definiert ist, hat nirgends, wo es dargestellt werden könnte. Prüfen Sie dann Active. Prüfen Sie dann, ob eine Rolle oder Benutzergruppe den Schlüssel des Felds einschränkt, denn ein eingeschränktes Feld wird vollständig ausgelassen statt leer gezeigt, und sieht genau wie ein Feld aus, das nie definiert wurde.

---

## See Also

- [Werttypen](../../technical-docs/09-modules/custom-fields)
- [Optionen](../../technical-docs/09-modules/custom-fields)

