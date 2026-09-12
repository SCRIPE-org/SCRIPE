# Optionen

Die zulässigen Antworten für Select- und MultiSelect-Felder schreiben: der zweisprachige Options-Editor, wie ein übermittelter Wert abgeglichen wird, und was das Hinzufügen, Umbenennen oder Entfernen einer Option mit bereits bestehenden Datensätzen macht.

Ein Select- oder MultiSelect-Feld trägt seine eigene Liste zulässiger Antworten. Die Liste gehört zum Feld — es gibt keine gemeinsam genutzte, über mehrere Felder wiederverwendete Liste —, und sie wird auf dem Definitionsformular geschrieben, im Feld Options, das erscheint, sobald Sie einen dieser beiden Werttypen wählen. Beide Typen verwenden genau dieselbe Liste und denselben Editor; der einzige Unterschied ist, dass eine MultiSelect-Antwort mehrere Einträge daraus gleichzeitig enthalten kann.

> [!WARNING]
> **Der englische Optionstext ist die gespeicherte Antwort**
> 
> Es gibt keinen separaten, verborgenen Code hinter einer Option. Die englische Bezeichnung, die Sie eintippen, ist buchstäblich das, was auf jeden Datensatz geschrieben wird, der sie wählt, und es ist das, wogegen das Produkt einen übermittelten Wert vergleicht. Die arabische Bezeichnung dient nur der Anzeige. Diese eine Tatsache erklärt jedes Verhalten auf dieser Seite.

## Der Options-Editor

Optionen werden als Liste von Zeilen bearbeitet, nicht als Freitext. Jede Zeile ist eine Option.

- Add option fügt am Ende der Liste eine Zeile hinzu.
- Jede Zeile nimmt eine englische und eine arabische Bezeichnung an.
- Remove option löscht eine Zeile.
- Die Zeilenreihenfolge ist die Reihenfolge, in der die Optionen auf dem Datensatzformular angeboten werden, von oben nach unten.
- Eine leere Liste zeigt eine Aufforderung, die erste Option hinzuzufügen — ein Select-Feld ohne Optionen kann nicht gespeichert werden.

Die beiden Bezeichnungen werden als zwei parallele Listen gespeichert, Zeile für Zeile zugeordnet. Ein arabischsprachiger Leser sieht die arabische Bezeichnung; die auf den Datensatz geschriebene Antwort ist so oder so die englische. Eine arabische Bezeichnung leer zu lassen ist erlaubt, und diese Option zeigt dann jedem ihre englische Bezeichnung.

## Ein durchgerechnetes Beispiel

Ein Feld für Hemdgröße vom Typ Select, mit drei Optionen. Die rechte Spalte ist das, was tatsächlich auf einem Datensatz landet.

| Englische Bezeichnung | Arabische Bezeichnung | Auf dem Datensatz gespeichert |
| --- | --- | --- |
| Small | صغير | Small |
| Medium | متوسط | Medium |
| Large | كبير | Large |

Ein arabischsprachiger Nutzer, der متوسط wählt, speichert Medium, genau wie ein englischsprachiger Nutzer, der Medium wählt. Beide sehen ihre eigene Sprache auf dem Hin- und dem Rückweg; die zugrunde liegenden Daten sind ein einziger, konsistenter Wert.

## Wie ein übermittelter Wert abgeglichen wird

Der übermittelte Wert wird getrimmt und dann exakt mit den englischen Bezeichnungen verglichen. Der Vergleich unterscheidet Groß-/Kleinschreibung. Anhand der drei obigen Optionen:

| Übermittelter Wert | Was passiert |
| --- | --- |
| Medium | Angenommen, und als Medium gespeichert. |
| " Medium" mit einem führenden Leerzeichen | Angenommen. Beide Seiten werden vor dem Vergleich getrimmt, sodass umgebende Leerzeichen nie eine unbegründete Zurückweisung verursachen. |
| medium | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Groß-/Kleinschreibung zählt — was auch bedeutet, dass Medium und medium rechtmäßig als zwei getrennte Optionen nebeneinander bestehen können, wenn Sie das wirklich möchten. |
| متوسط | Zurückgewiesen, sofern direkt an die API übermittelt: Nur die englischen Bezeichnungen werden abgeglichen. Das Wählen von متوسط in der Oberfläche funktioniert normal, weil die Oberfläche im Hintergrund die englische Bezeichnung übermittelt. |
| Extra-Large | Zurückgewiesen: VALIDATION_INVALID_FORMAT, mit einer Meldung, die sowohl den zurückgewiesenen Wert als auch den Schlüssel des Felds zitiert. |
| Ein leerer Wert | Als leer behandelt: bei einem optionalen Feld als gelöscht gespeichert, bei einem erforderlichen mit VALIDATION_REQUIRED zurückgewiesen. |

## Besonderheiten von MultiSelect

MultiSelect verwendet dieselbe Liste und denselben Editor wieder. Der Unterschied liegt im Wert: mehrere Antworten gleichzeitig, in der Reihenfolge, in der sie gewählt wurden, bis zu einer festen Obergrenze von 19.

| Übermittelter Wert | Was passiert |
| --- | --- |
| Blue, dann Red — bei einem Feld, dessen Optionsliste Red vor Blue führt | Angenommen, und als Blue dann Red zurückgelesen — die gewählte Reihenfolge, nicht die Reihenfolge, in der die Optionen aufgeführt waren. |
| Eine Auswahl von dreien entfernen | Angenommen. Das Entfernen einer Auswahl lässt die übrigen in ihrer bestehenden relativen Reihenfolge. |
| Eine zwanzigste Auswahl | Zurückgewiesen: VALIDATION_MAX_LENGTH, unter Nennung der Obergrenze von 19. Die Auswahlkomponente macht jede nicht gewählte Option ab 19 nicht mehr auswählbar und zeigt einen live mitlaufenden Zähler "N of 19 selected", sodass dies über die Oberfläche normalerweise unerreichbar ist. |
| Dieselbe Option zweimal gewählt | Zurückgewiesen: VALIDATION_UNIQUE. Eine wiederholte Auswahl wird zurückgewiesen, nicht zusammengelegt. |
| Eine explizit leere Liste | Als leer behandelt, genau wie ein leerer skalarer Wert bei jedem anderen Typ: bei einem optionalen Feld gelöscht, bei einem erforderlichen zurückgewiesen. |

> [!NOTE]
> **Die Auswahlreihenfolge ist nicht die Optionsreihenfolge**
> 
> Weil eine MultiSelect-Antwort die Reihenfolge bewahrt, in der sie gewählt wurde, ist eine Listenspalte, die diese Antwort zeigt, nicht garantiert in der Reihenfolge zu lesen, in der Sie die Optionen verfasst haben. Das ist es, was die Reihenfolge originalgetreu hin- und zurückreisen lässt, überrascht aber die meisten Menschen beim ersten Mal, wenn sie es bemerken.

## Die Liste später ändern

Die Optionsliste ist jederzeit bearbeitbar. Weil der Optionstext die gespeicherte Antwort ist, greifen manche Änderungen rückwirkend in bereits bestehende Datensätze ein, andere nicht.

| Bearbeitung | Wirkung auf bereits bestehende Datensätze |
| --- | --- |
| Eine neue Option hinzufügen | Keine. Bestehende Antworten bleiben unberührt; die neue Option wird schlicht verfügbar. |
| Eine englische Bezeichnung umbenennen | Jeder Datensatz, der bereits den alten Text trägt, zeigt nun den neuen Text. Nichts wird migriert und nichts geht verloren, weil die Optionszeile das ist, worauf der Datensatz zeigt — aber die Antwort, die Menschen sehen, hat sich unter ihnen geändert. |
| Eine Option entfernen | Datensätze, die sie bereits tragen, behalten ihre gespeicherte Antwort und zeigen sie weiterhin an. Die Option wird niemandem Neuem mehr angeboten, und beim nächsten Mal, wenn jemand einen dieser Datensätze bearbeitet, muss er eine andere Antwort wählen, um zu speichern. |
| Die Zeilen umsortieren | Ändert die Reihenfolge, in der die Optionen angeboten werden. Ändert keine gespeicherte Antwort, und sortiert eine bestehende MultiSelect-Antwort nicht um, die die Reihenfolge behält, in der sie gewählt wurde. |
| Nur eine arabische Bezeichnung ändern | Nur die Anzeige. Die gespeicherte Antwort ist die englische Bezeichnung, sodass sich an den Daten nichts ändert. |

> [!WARNING]
> **Mit Vorsicht umbenennen, und Hinzufügen bevorzugen**
> 
> Eine Option umzubenennen ist die eine Bearbeitung, die still umschreibt, wie sich der Verlauf liest: Ein Datensatz, der letztes Jahr mit "Medium" beantwortet wurde, liest sich als das, wozu Sie Medium umbenannt haben. Ist Ihnen die Unterscheidung wichtig, fügen Sie eine neue Option hinzu und bieten Sie die alte nicht mehr an, statt sie umzubenennen.

## Optionsfehler, die Ihnen begegnen können

| Situation | Was Sie sehen |
| --- | --- |
| Ein Select- oder MultiSelect-Feld mit leerer Liste speichern | Zurückgewiesen: Optionen sind für Select-Felder erforderlich. |
| Optionen geliefert bei einem Typ, der sie nicht annimmt | Zurückgewiesen: Optionen sind nur für Select-Felder erlaubt. |
| Ein Wert, der keine der Optionen ist | Zurückgewiesen: VALIDATION_INVALID_FORMAT, unter Zitat des Werts und des Schlüssels des Felds. |
| Mehr als 19 MultiSelect-Auswahlen | Zurückgewiesen: VALIDATION_MAX_LENGTH, unter Nennung der Obergrenze von 19. |
| Dieselbe MultiSelect-Option zweimal in einem Speichervorgang | Zurückgewiesen: VALIDATION_UNIQUE, unter Zitat des wiederholten Werts. |

## Was die Optionsliste nicht leistet

Drei Dinge, die vernünftigerweise nachgefragt werden, und was die Antwort heute ist.

- Die eigene Inline-Liste dieses Felds kann nicht selbst von einem anderen Feld wiederverwendet werden — die Options jedes Felds sind seine eigenen, hier eingetippt. Eine Länderliste, die drei Felder brauchen, muss deshalb aber nicht mehr dreimal geschrieben werden: Binden Sie stattdessen alle drei an ein gemeinsam genutztes, versioniertes Option Set (siehe Optionssets) und bearbeiten Sie es einmal.
- Es gibt keine Farbe, kein Symbol und keinen Code pro Option, den Sie setzen können. Die Bezeichnung ist, soweit es das Definitionsformular betrifft, die ganze Option.
- Es gibt keine Obergrenze dafür, wie viele Optionen eine Liste enthalten darf, aber eine MultiSelect-Antwort kann trotzdem nicht mehr als 19 davon auswählen.

---

## See Also

- [Werttypen](../../technical-docs/09-modules/custom-fields)
- [Ein Feld definieren](../../technical-docs/09-modules/custom-fields)

