# Sicherheit auf Feldebene

Ein bestimmtes benutzerdefiniertes Feld vor den Personen verbergen, die eine Rolle oder Benutzergruppe innehaben: wie es konfiguriert wird, was diese Personen sehen, warum ihre Speichervorgänge verborgene Werte nicht zerstören, und warum sich Pflichtfeld und eingeschränkt nicht kombinieren lassen.

Sicherheit auf Feldebene lässt Sie ein benanntes Feld vor den Personen verbergen, die eine bestimmte Rolle oder Benutzergruppe innehaben. Sie gilt für benutzerdefinierte Felder exakt so, wie für die eingebauten Felder eines Bildschirms — ein Feld, das ein Administrator bewusst eingeschränkt hat, ist auch über die API für benutzerdefinierte Felder nicht lesbar. Das ist der Mechanismus, zu dem Sie greifen, wenn ein Wert wirklich nicht gesehen werden darf.

> [!WARNING]
> **Das ist nicht die Einstellung Sensitivity**
> 
> Die Einstellung Sensitivity einer Felddefinition — Unclassified, Internal, Confidential, Restricted — ist ein Label für Berichte und den Umgang beim Export. Sie schränkt den Zugriff auf nichts ein, und die beiden Mechanismen sind völlig unabhängig voneinander. Möchten Sie ein Feld verborgen haben, konfigurieren Sie es hier, auf der Rolle oder Benutzergruppe, nicht auf der Felddefinition.

## Wo Einschränkungen konfiguriert werden

Einschränkungen werden auf der Sache gesetzt, die Zugriff gewährt, nicht auf dem Feld. Es gibt zwei Stellen, und sie addieren sich.

- Pro Rolle: die Liste eingeschränkter Felder bei einer Berechtigung, im Berechtigungsdialog dieser Rolle.
- Pro Benutzergruppe: die eigenen Einschränkungen der Gruppe.

Feldnamen werden von Hand eingetippt, und sie sind über die Berechtigungsressource verschlüsselt, die den Datensatz bereits schützt — employees, party-people — statt über den Datensatztyp. Die folgenden Details lohnt es sich, einmal zu lesen, bevor Sie irgendetwas konfigurieren.

| Aspekt | Verhalten |
| --- | --- |
| Zwei Quellen | Eine Rolleneinschränkung und eine Gruppeneinschränkung vereinigen sich. Eine Gruppe kann nie erweitern, was eine Rolle eingeschränkt hat, und es gibt in keiner Richtung eine Überschreibung. |
| Groß-/Kleinschreibung | Der Abgleich ignoriert Groß-/Kleinschreibung, sodass Salary, salary und SALARY dasselbe Feld sind. |
| Verschlüsselung | Einschränkungen sind über die Berechtigungsressource verschlüsselt, dieselbe Ressource, die auch den Datensatz selbst schützt — nicht über den Entitätstyp und nicht über die Feldgruppe. |
| Umfang des Mechanismus | Derselbe Mechanismus deckt sowohl die eingebauten Felder eines Bildschirms als auch seine benutzerdefinierten Felder ab. Eine Liste eingeschränkter Felder, ein Verhalten. |
| Ausnahme | Der Systemadministrator der Plattform ist immer ausgenommen und sieht immer jedes Feld. Das ist dieselbe Ausnahme, die der eingebaute Mechanismus bereits macht. |

## Was eine eingeschränkte Person sieht

Überhaupt nichts. Das Feld wird nicht ausgegraut, nicht leer gezeigt, nicht als verborgen markiert — der Eintrag wird vollständig aus dem Datensatzformular und aus der Datensatzliste ausgelassen.

Ein ausgelassenes Feld ist nicht von einem Feld zu unterscheiden, das nie definiert wurde. Das ist beabsichtigt: Einen Platzhalter zu zeigen würde jemandem sagen, dass es einen Wert gibt, den er nicht sehen darf, was selbst eine Information ist. Es bedeutet auch, dass eine Kollegin, die meldet, ein Feld fehle, eine Einschränkung statt eines Fehlers beschreiben könnte — prüfen Sie die Rollen- und Gruppeneinschränkungen, bevor Sie nach einem Defekt suchen.

## Speichern rund um ein verborgenes Feld

Das ist der Teil, den es sich lohnt, richtig zu verstehen, weil die naheliegende Umsetzung Daten zerstören würde. Wenn jemand einen Datensatz speichert, ersetzt der Speichervorgang die gesamte Menge der Werte benutzerdefinierter Felder auf einmal — ein in der Anfrage fehlendes Feld würde also normalerweise "leeren" bedeuten.

Ein eingeschränktes Feld fehlt aus einem ganz anderen Grund: Der Person wurde es nie gesendet. Das Produkt unterscheidet diese beiden Fälle und lässt den gespeicherten Wert eines eingeschränkten Felds exakt so, wie er war. Jemand, der einen Wert nicht sehen kann, kann ihn nicht mehr löschen, indem er den Datensatz drum herum bearbeitet.

> [!NOTE]
> **Die praktische Konsequenz**
> 
> Sie können jemandem gefahrlos Bearbeitungszugriff auf einen Datensatz geben, während Sie ein sensibles Feld darauf einschränken. Seine gewöhnlichen Bearbeitungen gehen durch, und der Wert, den er nicht sehen kann, überlebt unberührt.

## Ein eingeschränktes Feld absichtlich schreiben

Ein Versuch, ein eingeschränktes Feld ausdrücklich zu schreiben, wird rundheraus zurückgewiesen, und nichts anderes im selben Speichervorgang wird ebenfalls angewendet. Die gesamte Anfrage abzulehnen statt das eine Feld still fallen zu lassen ist beabsichtigt: ein als erfolgreich gemeldeter Speichervorgang, dem still ein Feld fehlt, ist der schwerer zu bemerkende Fehlschlag.

Die Zurückweisung greift auch dann, wenn der übermittelte Wert zufällig dem gespeicherten entspricht, sodass niemand einen verborgenen Wert herausfinden kann, indem er testet, welche Übermittlungen angenommen werden.

| Versuch | Ergebnis |
| --- | --- |
| Den Datensatz speichern, nur Felder ändernd, die Sie sehen können | Gelingt. Der gespeicherte Wert des eingeschränkten Felds bleibt exakt so, wie er war, nicht geleert. |
| Einen Wert für das eingeschränkte Feld senden | Zurückgewiesen mit einer Meldung, die das Feld nennt, und der Datensatz wird überhaupt nicht gespeichert — nicht einmal die Felder, die Sie ändern durften. |
| Den aktuellen Wert des eingeschränkten Felds senden | Auf dieselbe Weise zurückgewiesen. Das Ergebnis hängt nicht davon ab, ob Ihre Vermutung richtig war, es kann also nicht benutzt werden, um den Wert zu erproben. |
| Die Werte benutzerdefinierter Felder des Datensatzes direkt lesen | Das eingeschränkte Feld fehlt in der Antwort. Das war die Lücke, die Sicherheit auf Feldebene speziell bei benutzerdefinierten Feldern früher offen ließ, und sie ist geschlossen. |

## Required und eingeschränkt lassen sich nicht kombinieren

Ein erforderliches Feld kann nie von jemandem ausgefüllt werden, der es nicht sehen darf — diese Person könnte den Datensatz überhaupt nicht speichern. Das Produkt weist die Kombination deshalb zurück, in welcher Reihenfolge Sie es auch versuchen.

| Versuch | Was Sie sehen |
| --- | --- |
| Ein derzeit erforderliches Feld einschränken | Zurückgewiesen, unter Nennung des Felds. |
| Ein Feld als erforderlich markieren, während eine Rolle oder Gruppe es einschränkt | Zurückgewiesen, unter Nennung des Felds und mit dem Hinweis, zuerst die Einschränkung zu entfernen oder das Feld optional zu lassen. |

> [!NOTE]
> **Die Reihenfolge hilft nicht**
> 
> Die beiden Vorgänge in der anderen Reihenfolge auszuführen umgeht die Regel nicht. Beide Richtungen werden geprüft, es gibt also keine Abfolge, die ein Feld sowohl erforderlich als auch eingeschränkt zurücklässt.

## Wo eine Einschränkung sonst noch reicht

Eine Einschränkung ist keine reine Formularsache. Sie gilt konsistent überall, wo die Werte des Felds sonst auftauchen könnten.

- Das Datensatzformular: Das Feld wird ausgelassen.
- Die Datensatzliste: Die Spalte wird ausgelassen.
- Die API für die Werte benutzerdefinierter Felder: Das Feld fehlt in der Antwort und wird beim Schreiben zurückgewiesen.
- Der Tabellenexport der Definitionen: Eingeschränkte Spalten fehlen in der Datei, statt vorhanden und leer zu sein.

## Ein durchgerechnetes Beispiel

Ein Gehaltsfeld auf einem Personal-Datensatz einschränken, und bestätigen, dass es sich richtig verhält.

### Step 1: Definieren Sie das Feld und geben Sie ihm einen Wert

Definieren Sie als Administrator, der alles sehen kann, ein benutzerdefiniertes Feld mit dem Schlüssel salary beim Datensatztyp für Personal, und setzen Sie einen Wert bei einem Datensatz.

### Step 2: Schränken Sie es auf einer Rolle ein

Fügen Sie salary der Liste eingeschränkter Felder bei der betreffenden Berechtigung einer Rolle hinzu, und melden Sie sich dann als jemand an, der nur diese Rolle innehat.

### Step 3: Bestätigen Sie, dass es fehlt, nicht leer ist

Öffnen Sie denselben Personal-Datensatz. Das Feld Salary sollte überhaupt nicht auf dem Formular sein, und es sollte keine Spalte Salary in der Personalliste geben. Sehen Sie es leer statt fehlend, ist die Einschränkung nicht angewendet.

### Step 4: Speichern Sie den Datensatz und prüfen Sie, ob der Wert überlebt hat

Ändern Sie als diese eingeschränkte Person etwas anderes am Datensatz und speichern Sie. Öffnen Sie den Datensatz dann als der uneingeschränkte Administrator erneut und bestätigen Sie, dass das Gehalt noch da ist. Das ist der Fall, der bei einer naiven Umsetzung Daten zerstören würde.

### Step 5: Bestätigen Sie die beiden Regeln, die die Konfiguration schützen

Versuchen Sie, salary als erforderlich zu markieren, während die Einschränkung besteht — zurückgewiesen. Entfernen Sie die Einschränkung, markieren Sie es als erforderlich, und versuchen Sie dann, es erneut einzuschränken — ebenfalls zurückgewiesen. Setzen Sie schließlich denselben Schlüssel in die Einschränkungen einer Benutzergruppe statt einer Rolle und bestätigen Sie, dass es sich identisch verhält.

> [!NOTE]
> **Ein ehrlicher Vorbehalt zur Verifikation**
> 
> Jedes auf dieser Seite beschriebene Autorisierungsverhalten wird von echten, unit-getesteten Schranken durchgesetzt, aber es gibt derzeit keinen automatisierten End-to-End-Test, der es über den vollen HTTP-Stack nachweist. Das macht eine manuelle Prüfung hier wirklich aufschlussreich statt überflüssig — wenn Sie einen Arbeitsbereich in Betrieb nehmen, in dem ein Feld nicht gesehen werden darf, prüfen Sie es einmal von Hand.

---

## See Also

- [Kryptografische Schlüsselverwaltung & Umschlagverschlüsselung](../../technical-docs/15-module-custom-fields)
- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-module-identity)
- [Felder verwalten](../../technical-docs/15-module-custom-fields)

