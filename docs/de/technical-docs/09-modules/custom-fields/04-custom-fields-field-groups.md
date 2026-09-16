# Feldgruppen

Die benutzerdefinierten Felder eines Datensatztyps unter von Hand geordneten Überschriften zusammenfassen: eine Gruppe anlegen, der dauerhafte stabile Schlüssel, die Reihenfolge, das Löschen, globale Gruppen, und was eine Gruppe nicht beeinflusst.

Eine Feldgruppe fasst mehrere benutzerdefinierte Felder eines Datensatztyps unter einer Überschrift zusammen, in einer von Hand festgelegten Reihenfolge. Ohne Gruppen erscheinen benutzerdefinierte Felder schlicht in der Sort Order unter einer einzigen Überschrift Custom Fields; mit ihnen können Sie Kontaktdaten von medizinischen Details von Ausrüstungspräferenzen auf demselben Formular trennen. Gruppen werden auf dem Bildschirm Feldgruppen verwaltet, erreichbar über einen Link im Seitenkopf der Seite Benutzerdefinierte Felder.

> [!NOTE]
> **Feldgruppen brauchen ihre eigenen Berechtigungen**
> 
> Die gesamte Funktion ist über einen von Felddefinitionen getrennten Satz Berechtigungen gesperrt, einschließlich einer eigenen für das Umsortieren. Eine Rolle, die bereits jede Berechtigung für benutzerdefinierte Felder besitzt, erhält diese nicht automatisch mit. Ohne sie gibt es weder einen Link Manage field groups noch ein Field-Group-Auswahlfeld auf dem Definitionsformular — nichts ist defekt, die Funktion ist schlicht nicht gewährt. Ein Feld zu bearbeiten, das bereits eine Gruppe hat, und zu speichern, behält diese Gruppe, statt sie zu löschen.

## Woraus eine Gruppe besteht

Gruppen gehören zu genau einem Datensatztyp, sodass der Bildschirm nichts zeigt, bis Sie einen wählen — und der Leerzustand sagt das, statt defekt zu wirken.

| Einstellung | Was sie ist | Später änderbar? |
| --- | --- | --- |
| Entity Type | Der Datensatztyp, dessen Felder diese Gruppe zusammenfassen kann. | Nein — nach dem Speichern dauerhaft |
| Stable Key | Ein maschinenlesbarer Name für die Gruppe, eindeutig innerhalb des Datensatztyps. Kleinbuchstaben, beginnt mit einem Buchstaben, nur Buchstaben, Ziffern und Unterstriche. | Nein — nach dem Speichern dauerhaft |
| Label (English) | Die englische Überschrift über den Feldern der Gruppe. | Ja, jederzeit |
| Label (Arabic) | Die arabische Überschrift. | Ja, jederzeit |
| Sort Order | Wo die Gruppe im Verhältnis zu den anderen Gruppen des Datensatztyps steht. | Ja, jederzeit |
| Scope | Ob die Gruppe Ihrem Arbeitsbereich gehört oder der gesamten Plattform. | Nein — nach dem Speichern dauerhaft |

## Eine Gruppe anlegen

Vier Schritte, auf dem Bildschirm Feldgruppen.

### Step 1: Wählen Sie den Datensatztyp

Bevor Sie das tun, ist nichts aufgelistet. Eine Gruppe ist immer nur für einen Datensatztyp gültig, es gibt also keine datensatztypübergreifende Ansicht, von der aus zu starten wäre.

### Step 2: Geben Sie ihr einen stabilen Schlüssel

Das Formular verlangt einen. Es wandelt beim Tippen in Kleinbuchstaben um und weist Zeichen außerhalb der Grammatik zurück. Wählen Sie sorgfältig — dieser ist dauerhaft.

### Step 3: Geben Sie ihr Bezeichnungen und eine Reihenfolge

Eine englische Überschrift, eine arabische Überschrift, und eine Zahl, die entscheidet, wo die Gruppe unter den anderen Gruppen des Datensatztyps steht.

### Step 4: Speichern, dann Felder zuordnen

Die Gruppe erscheint in der Liste. Öffnen Sie eine beliebige Felddefinition für denselben Datensatztyp, und ein Field-Group-Auswahlfeld bietet sie nun an, neben einem Eintrag no group.

## Der stabile Schlüssel

Der stabile Schlüssel ist der maschinenlesbare Name der Gruppe. Er folgt derselben Grammatik wie ein Feldschlüssel — Kleinbuchstaben, beginnt mit einem Buchstaben, Buchstaben, Ziffern und Unterstriche — und muss unter den Gruppen dieses Datensatztyps eindeutig sein.

| Stabiler Schlüssel | Was passiert |
| --- | --- |
| contact_details | Angenommen. |
| Contact_Details | Angenommen, und beim Tippen in Kleinbuchstaben umgewandelt. Sie sehen, wie er zu contact_details wird. |
| contact-details | Beim Tippen zurückgewiesen. Das Eingabefeld weist Zeichen außerhalb der Grammatik zurück. |
| 1st_section | Zurückgewiesen. Ein stabiler Schlüssel muss mit einem Buchstaben beginnen. |
| Ein Schlüssel, den eine andere Gruppe desselben Datensatztyps bereits verwendet | Zurückgewiesen, unter Nennung des Schlüssels: Eine Feldgruppe mit diesem Schlüssel existiert für diesen Datensatztyp bereits. |

Sobald die Gruppe gespeichert ist, ist der stabile Schlüssel sichtbar, aber ausgegraut, und kann von niemandem geändert werden. Das ist beabsichtigt, kein Versehen: Ein exportiertes Schema benennt eine Gruppe über diesen Schlüssel, sodass ein Umbenennen einen künftigen erneuten Import als Update still in ein Anlegen verwandeln würde, gegen ein Paket, das bereits ausgeliefert wurde. Den Schlüssel sehen zu können zählt trotzdem — Sie brauchen ihn, um ein exportiertes Paket der Gruppe zuzuordnen, auf die es sich bezieht —, weshalb er gezeigt statt verborgen wird.

> [!NOTE]
> **Es gibt kein Umbenennen**
> 
> Ist ein stabiler Schlüssel falsch, muss die Gruppe gelöscht und neu angelegt werden, und jedes ihr zugeordnete Feld muss neu zugeordnet werden. Erwarten Sie nicht, dass eine Bearbeiten-Schaltfläche erscheint — ihr Fehlen ist das Design.

## Ein Feld einer Gruppe zuordnen

Die Zuordnung geschieht am Feld, nicht an der Gruppe. Es gibt keinen Bildschirm, um Felder in eine Gruppe zu ziehen.

- Öffnen Sie eine Felddefinition für denselben Datensatztyp. Ein Field-Group-Auswahlfeld bietet jede Gruppe dieses Datensatztyps an, plus einen Eintrag no group.
- No group zu wählen ist der einzige Weg, ein Feld aus einer Gruppe zu lösen. Es gibt sonst nirgends ein gesondertes Element zum Aufheben.
- Das Ändern des Datensatztyps auf einem Erstellungsformular löscht jede bereits gewählte Gruppe, weil eine Gruppe eines Datensatztyps für einen anderen nie gültig ist.
- Ein Feld kann höchstens einer Gruppe angehören. Es gibt keinen Weg, ein Feld unter zwei Überschriften zu zeigen.

## Gruppen ordnen

Gruppen werden auf dem Bildschirm Feldgruppen geordnet, durch Ziehen einer Zeile oder mit ihren Schaltflächen Move up und Move down. Beide tun dasselbe, und beide bleiben dauerhaft.

Die Schaltflächen sind keine bloße Annehmlichkeit. Jemand, der nur die Tastatur nutzt, hat keine Ziehgeste, die Schaltflächen sind also der barrierefreie Weg und sollen identisch funktionieren — bewegt sich eine Zeile durch Ziehen, aber nicht über die Schaltfläche, ist das ein Fehler.

> [!NOTE]
> **Das Umsortieren funktioniert ab 100 Gruppen nicht mehr**
> 
> Eine Umsortierungsanfrage trägt die gesamte umsortierbare Menge auf einmal, und mehr als 100 Gruppen für einen einzelnen Datensatztyp wird rundheraus zurückgewiesen. Ab diesem Punkt kann keine Gruppe dieses Datensatztyps mehr bewegt werden. Der Bildschirm sagt das, statt allgemein zu scheitern, aber die Obergrenze ist echt und nicht konfigurierbar.

> [!NOTE]
> **Sie können Ihre Gruppe nicht relativ zu einer globalen positionieren**
> 
> Das Umsortieren ist alles oder nichts und weist jede Gruppe zurück, die der Aufrufer nicht besitzt, sodass die Umsortierung eines Arbeitsbereichs nur dessen eigene Gruppen erfasst, die dann bei null neu nummeriert werden. Diese Zahlen können mit der eigenen Reihenfolge einer globalen Gruppe kollidieren, und der Gleichstand wird über die englische Bezeichnung entschieden. Der sichtbare Effekt ist, dass das Verschieben Ihrer Gruppe an die Spitze sie unterhalb einer globalen Gruppe landen lassen kann und so aussieht, als wäre nichts geschehen.

## Eine Gruppe löschen

Das Löschen einer Gruppe löscht nie Felder. Die Bestätigung sagt das ausdrücklich, und anschließend existieren die Felder weiterhin und sind schlicht nicht mehr gruppiert, erscheinen wieder unter der Standardüberschrift Custom Fields.

Ein Randfall, den man kennen sollte: Beginnen Sie, eine Gruppe zu bearbeiten, und löschen Sie dieselbe Gruppe dann aus ihrer Zeile heraus, während das Bearbeitungspanel noch offen ist, schließt sich das Panel, und keine neue Gruppe wird angelegt. Zu speichern erweckt die Gruppe an diesem Punkt nicht unter einer neuen Identität wieder.

## Globale Gruppen

Ein Plattformadministrator ohne ausgewählten Arbeitsbereich legt eine globale Gruppe an, und ein Hinweis auf dem Bildschirm erklärt das. Der Geltungsbereich-Schalter erscheint bei der Erstellung und nie bei der Bearbeitung, weil der Geltungsbereich einer Gruppe genauso dauerhaft ist wie der eines Felds.

Innerhalb eines Arbeitsbereichs zeigt eine globale Gruppe ein Abzeichen Global und bietet überhaupt keine Bearbeitungs-, Lösch- oder Verschiebeelemente. Das ist nicht die Oberfläche, die willkürlich etwas verbirgt — der Server würde diese Vorgänge zurückweisen, die Elemente werden also gar nicht erst angeboten.

## Was eine Gruppe beeinflusst und was nicht

| Eine Gruppe leistet | Eine Gruppe leistet nicht |
| --- | --- |
| ✅ Verwandte Felder auf dem Datensatzformular unter einer Überschrift zusammenzufassen | ❌ Zu steuern, wer ein Feld sehen kann — das ist Sicherheit auf Feldebene, ein unabhängiges Thema |
| ✅ Gruppen von Hand zu ordnen, durch Ziehen oder mit Move up und Move down | ❌ Ihre Felder zu löschen, wenn die Gruppe selbst gelöscht wird |
| ✅ Eine eigene englische und arabische Überschrift zu tragen, übersetzt wie alles andere | ❌ Datensatztypen zu überschreiten oder auf mehr als einen Datensatztyp gleichzeitig zu wirken |
| ✅ Das Löschen eines Felds zu überleben, und ein Feld über den Eintrag no group verlassen zu lassen | ❌ Zu ändern, wie ein Wert validiert, gespeichert, exportiert oder angezeigt wird |

## Gruppenfehler, die Ihnen begegnen können

| Situation | Was Sie sehen |
| --- | --- |
| Ein stabiler Schlüssel, der bei diesem Datensatztyp bereits verwendet wird | Zurückgewiesen, unter Nennung des Schlüssels: Eine Feldgruppe mit diesem Schlüssel existiert für diesen Entitätstyp bereits. |
| Ein Feld einer Gruppe eines anderen Datensatztyps zuordnen | Zurückgewiesen: Die gewählte Feldgruppe gehört zu einem anderen Entitätstyp. |
| Mehr als 100 Gruppen auf einmal umsortieren | Zurückgewiesen, unter Nennung der Obergrenze: So viele Gruppen lassen sich nicht in einer Anfrage umsortieren. |
| Dieselbe Gruppe zweimal in einer Umsortierung aufgeführt | Zurückgewiesen: Dieselbe Feldgruppe erscheint mehr als einmal in der Umsortierungsliste. |
| Gruppen aus zwei Datensatztypen in einer Umsortierung | Zurückgewiesen: Alle Feldgruppen in einer Umsortierungsanfrage müssen zum selben Entitätstyp gehören. |
| Eine globale Gruppe anlegen, ohne Plattform-Super-Admin zu sein | Zurückgewiesen: Nur ein Plattform-Super-Admin kann eine globale Feldgruppe anlegen. |
| Einem Feld ohne bisherigen Definitionsdatensatz eine Gruppe zuordnen | Zurückgewiesen, mit der Erklärung, dass das Feld keinen Definitionsdatensatz hat und die Nachbefüllung der Definitionen zuerst ausgeführt werden muss. Das passiert nur in einer Umgebung, die von einer älteren Version aktualisiert wurde. |

---

## See Also

- [Ein Feld definieren](../../technical-docs/09-modules/custom-fields)
- [Grenzwerte und Verhalten](../../technical-docs/09-modules/custom-fields)

