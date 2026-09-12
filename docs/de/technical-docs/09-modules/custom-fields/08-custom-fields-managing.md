# Felder verwalten

Definitionen bearbeiten und stilllegen, der Dialog zum Änderungsverlauf, der Nutzungs- und Auswirkungsbericht, das Löschen ohne Datenverlust, der Tabellenexport mit 18 Spalten, und die beiden schreibgeschützten Referenzbildschirme.

Sobald Felder existieren, ist der Bildschirm Benutzerdefinierte Felder die Stelle, an der sie gepflegt werden: bearbeitet, stillgelegt, geprüft, gemessen und exportiert. Diese Seite behandelt jedes davon, sowie die beiden schreibgeschützten Referenzbildschirme, die "welche Typen existieren" und "welche Datensatztypen kann ich anhängen" beantworten.

## Das Zeilenmenü

Jedes Feld in der Liste hat ein Zeilenmenü mit acht Aktionen. Jede braucht ihre eigene Berechtigung, sodass eine Rolle manche sehen kann und andere nicht.

| Aktion | Was sie tut | Berechtigung |
| --- | --- | --- |
| Edit | Öffnet das Definitionsformular, befüllt mit dem vollständigen Detail des Felds. | custom-fields.update |
| Option sets | Hängt ein gemeinsam genutztes, versioniertes Option Set für Select- oder MultiSelect-Felder an, konfiguriert es oder trennt es ab. | custom-field-option-sets.view |
| Visibility rules | Öffnet den Dialog für bedingte Sichtbarkeitsregeln, um Anzeige- oder Verbergungsregeln zu konfigurieren, ausgewertet gegen Geschwisterfelder. | custom-field-visibility-rules.view |
| Convert value type | Öffnet einen Dialog zur Umwandlung des Werttyps des Felds: Wählen Sie ein Ziel aus den Typen, in die es sich gefahrlos umwandeln lässt, bestätigen Sie im Fall einer verlustbehafteten Umwandlung, und machen Sie den Vorgang bei Bedarf anschließend per Rollback rückgängig. | custom-fields.update |
| Version history & drafts | Öffnet die Schublade für den Versionsverlauf: Lesen Sie die Kette der Versionen, erzeugen Sie einen neuen Entwurf, oder veröffentlichen oder verwerfen Sie einen bereits erzeugten. | custom-fields.view |
| History | Listet jede erfasste Änderung an der Definition des Felds, neueste zuerst, mit Wer und Wann. | custom-fields.view |
| Usage & impact | Berichtet, wie viele Antworten das Feld enthält, aufgeschlüsselt nach Datensatztyp, und ob ein Löschen Daten zerstören würde. | custom-fields.view |
| Delete | Löscht die Definition — zunächst zurückgewiesen, falls sie Antworten enthält, bis Sie ausdrücklich bestätigen. | custom-fields.delete |

## Eine Definition bearbeiten

Das Bearbeiten öffnet dasselbe Formular wie das Erstellen, wobei die dauerhaften Einstellungen gezeigt, aber nicht bearbeitbar sind: Datensatztyp, Schlüssel, Werttyp und Geltungsbereich. Alles andere lässt sich ändern, und die Änderungen wirken sich auf das nächste Formular aus, das jemand öffnet.

Scheitert das Laden des Details hinter der Schaltfläche Edit, öffnet sich das Formular bewusst nicht, und Sie erhalten stattdessen eine Meldung. Das ist eine Schutzmaßnahme, keine Unannehmlichkeit: Die Listenzeile trägt weder die Optionen noch die Platzhalter noch den Validator, sodass das Öffnen eines damit befüllten Formulars und das Speichern alle drei still auslöschen würde.

> [!NOTE]
> **Zwei Bearbeitungen greifen rückwirkend**
> 
> Eine Option umzubenennen ändert, was jeder bestehende Datensatz anzeigt, weil der Optionstext die gespeicherte Antwort ist. Das Anhängen oder Ändern eines Validators prüft bereits gespeicherte Antworten nicht erneut, ein Feld kann also Werte enthalten, die sein eigener aktueller Validator zurückweisen würde. Beides wird ausführlich auf den Seiten Optionen und Validatoren behandelt.

## Verwaltung von Sichtbarkeitsregeln

Sichtbarkeitsregeln erlauben es, Felder auf Datensatzformularen dynamisch anzuzeigen oder zu verbergen, abhängig von den Werten von Geschwisterfeldern desselben Datensatztyps. Ist eine Regel aktiv, werten sowohl clientseitige Formulare als auch die serverseitige Validierung die Bedingungen deterministisch aus.

| Operator | Ausgewertete Bedingung | Beispielauslöser |
| --- | --- | --- |
| Equals | Der Wert des steuernden Felds stimmt exakt mit dem Zielwert überein. | Zeige Kit Size, wenn Staff Role gleich Coach ist. |
| Does not equal | Das steuernde Feld hat einen beliebigen anderen Wert als den Zielwert. | Zeige Dietary Requirements, wenn Meal Plan ungleich None ist. |
| Is empty | Das steuernde Feld enthält keine gespeicherte Antwort oder null. | Zeige Explanation, wenn ID Number leer ist. |
| Is not empty | Das steuernde Feld hat einen beliebigen nicht-null, nicht-leeren Wert. | Zeige Expiry Date, wenn Passport Number nicht leer ist. |
| In set | Die Antwort des steuernden Felds ist einer von mehreren durch Komma getrennten Werten. | Zeige Specialization, wenn Department in Medical, Coaching, Analytics ist. |
| Not in set | Die Antwort des steuernden Felds ist keiner der aufgeführten Werte. | Zeige General Notes, wenn Category nicht in VIP, Board ist. |
| Greater than | Die numerische oder Datumsantwort übersteigt den Schwellenwert echt. | Zeige Clearance Details, wenn Security Level größer als 3 ist. |
| Less than | Die numerische oder Datumsantwort liegt echt unter dem Schwellenwert. | Zeige Parental Consent, wenn Age kleiner als 18 ist. |

Ein Feld mit mehreren Regeln ist nur sichtbar, wenn jede einzelne davon erfüllt ist — ein einfaches UND über alle hinweg, kein Wettstreit zwischen konkurrierenden Show- und Hide-Aktionen, denn eine Regel drückt immer nur eine Bedingung aus, unter der das Feld sichtbar ist. Priority ordnet die Regeln nur für Diagnose und Anzeige; sie ändert nie, welche Regeln gelten. Ein Feld, das eine Regel gerade verbirgt, wird auch von der Required-Validierung ausgelassen, sodass eine Bedingung, die niemand sehen kann, nie einen Speichervorgang blockiert.

> [!TIP]
> **Bedingungen nur über Geschwisterfelder**
> 
> Eine Regel kann sich nur auf Geschwisterfelder beziehen, die für exakt denselben Entitätstyp definiert sind. Entitätsübergreifende Bedingungen (zum Beispiel die Einstellung eines Mandanten aus einem Personenfeld heraus zu prüfen) sind nicht zulässig, um die transaktionale Integrität eines einzelnen Datensatzes zu bewahren.

## Werttyp-Umwandlung und Rollback

Die Umwandlung des deklarierten Werttyps eines Felds ist ein eigenständiger Vorgang, erreichbar über eine eigene Aktion im Zeilenmenü statt über das Bearbeitungsformular — sie ändert, wie bereits gespeicherte Antworten repräsentiert werden, nicht nur, wie künftige aussehen werden. Nur neun bestimmte Typenpaare sind zulässig; jedes andere Paar wird rundweg zurückgewiesen, einschließlich jedes Paars, das einen Referenztyp, File, Image oder RichText berührt.

| Sicherheitsklasse | Unterstützte Typenpaare | Garantie zum Erhalt der Daten |
| --- | --- | --- |
| Verlustfrei | Text → LongText, Number → Text, Number → LongText, Percent → Text, Rating → Text, Percent → Number, Rating → Number | Jeder bestehende Wert lässt sich direkt und ohne Verlust in den Zieltyp umwandeln — etwa eine als Text formatierte Zahl oder ein Prozentwert bzw. eine Bewertung, die als einfache Zahl neu gelesen wird. |
| Verlustbehaftet (Bestätigung erforderlich) | LongText → Text, Text → Number | Keines der beiden Paare kürzt. LongText → Text weist den gesamten Vorgang zurück, sobald auch nur ein gespeicherter Wert die eigene 4.000-Zeichen-Grenze von Text überschreitet, unter Nennung seiner tatsächlichen Länge. Text → Number weist den gesamten Vorgang zurück, sobald auch nur ein gespeicherter Wert sich nicht als Zahl parsen lässt. So oder so blockiert eine einzige fehlerhafte Zeile alle Zeilen — es gibt keine teilweise Umwandlung, die manche Datensätze ändert und andere lässt, wie sie waren. |
| Nicht angeboten | Jedes andere Paar — 453 der 462 möglichen, einschließlich jedes Paars, das EntityReference, UserReference, File, Image oder RichText berührt. | Wird zurückgewiesen, bevor überhaupt etwas ausgeführt wird. Ein referenzförmiger oder medienförmiger Wert hat keine sinnvolle Text- oder Zahlenform, in die er umgewandelt werden könnte, und in umgekehrter Richtung gibt es nichts Reales, worauf verwiesen werden könnte. |

> [!NOTE]
> **Eine verlustbehaftete Umwandlung wirkt sich dauerhaft auf jeden gespeicherten Wert aus**
> 
> Ein erfolgreicher Lauf ändert alle Zeilen auf einmal — es gibt keine gesonderte Bestätigung pro Datensatz, und nichts wird still gekürzt oder gelöscht, außer dem, was die eigene Umwandlung des Zieltyps ohnehin tut. Führen Sie vor dem Bestätigen immer zuerst Usage & impact aus, um zu sehen, wie viele Datensätze betroffen sein werden.

Bevor irgendetwas geändert wird, prüft der Server jeden gespeicherten Wert gegen den Zieltyp in einem ersten Durchgang, der nichts schreibt. Würde auch nur ein einziger Wert bei der Umwandlung scheitern, wird der gesamte Vorgang von vornherein zurückgewiesen, unter Nennung jeder fehlschlagenden Zeile, und nichts wird geändert — es ist alles oder nichts, nie eine teilweise Umwandlung, die manche Zeilen alt und manche neu zurücklässt.

> [!NOTE]
> **Rollback per Schnappschuss**
> 
> Jede Umwandlung schreibt für jede Zeile einen Schnappschuss des vorherigen Werts, bevor dieser geändert wird. Ein Super Admin kann für einen bestimmten Umwandlungslauf anhand seiner Job-Run-ID ein Rollback durchführen und so die exakten vorherigen Werte wiederherstellen — Schnappschüsse laufen nach sieben Tagen automatisch ab und werden dann gelöscht, ein Rollback steht also nur in einem echten Zeitfenster zur Verfügung und nicht unbegrenzt.

## Lebenszyklus von Felddefinitions-Versionen und -Entwürfen

Die aktiven Skalarwerte, Optionen und Sichtbarkeitsregeln einer Definition lassen sich in einen isolierten Entwurf klonen und anschließend entweder veröffentlichen — wodurch die aktive Version in einem einzigen Schritt ersetzt wird — oder verwerfen, wobei die aktive Version unangetastet bleibt, so oder so.

| Status | Bedeutung im Lebenszyklus | Verfügbare Aktionen |
| --- | --- | --- |
| Draft | Ein isolierter Klon der Definition, wie sie in dem Moment stand, in dem er erzeugt wurde — mit einer eigenen Kopie der Skalarwerte, Optionen und Sichtbarkeitsregeln. Wird auf keinem Datensatzformular ausgeliefert. | Publish, Discard. Aktuell lässt sich an einem Entwurf nach dem Erzeugen nichts mehr bearbeiten — ein fehlerhafter Klon muss verworfen und neu erzeugt werden. |
| Published | Die eine aktive Version, die derzeit auf jedem Datensatzformular für dieses Feld ausgeliefert wird. | Create Draft (erzeugt einen neuen Arbeitsklon), View History. |
| Deprecated | Eine frühere Published-Version, ersetzt, als ein Entwurf befördert wurde. Ihre geklonten Optionen und Regeln bleiben an ihr hängen, sind jedoch wirkungslos — die Durchsetzung liest ausschließlich die aktuelle Published-Version. | Schreibgeschützter Prüfeintrag. Aufbewahrt für die historische Integrität. |
| Archived | Ein verworfener Entwurf, der aufbewahrt statt gelöscht wird, damit seine Versionsnummer niemals erneut vergeben werden kann. | Nur historische Referenz. |

> [!WARNING]
> **Ein Entwurf ist eine Momentaufnahme, kein Live-Spiegel**
> 
> Ein Entwurf verfolgt keine Änderungen an der Live-Version, während er geöffnet bleibt — er enthält nur den Stand der Live-Version zum Zeitpunkt seiner Erstellung. Die Veröffentlichung führt die beiden nicht zusammen: Sie ersetzt die Live-Version vollständig durch die Momentaufnahme des Entwurfs und verwirft dabei stillschweigend alle in der Zwischenzeit vorgenommenen Live-Änderungen. Veröffentlichen Sie einen Entwurf zeitnah, oder erstellen Sie ihn neu, wenn sich die Live-Version inzwischen weiterentwickelt hat.

Das Veröffentlichen eines Entwurfs setzt die amtierende Published-Version im selben Speichervorgang auf Deprecated. Die Versionsnummer wird dabei immer erhöht, und jedes Laden eines Formulars liefert ab diesem Zeitpunkt die neue Published-Version aus.

> [!WARNING]
> **Eine Veröffentlichung, die stillschweigend jede Sichtbarkeitsregel verlieren würde, wird zurückgewiesen**
> 
> Sichtbarkeitsregeln werden in dem Moment, in dem ein Entwurf erzeugt wird, auf ihn geklont, nicht erst zum Zeitpunkt der Veröffentlichung neu abgerufen — zum Zeitpunkt der Veröffentlichung gibt es also im Normalfall nichts mehr zu verlieren. Der eine Fall, für den diese Absicherung existiert, ist der, dass die ausgehende Version tatsächlich Regeln trägt, während der Entwurf keine trägt: Die Veröffentlichung wird dann rundweg zurückgewiesen, statt stillschweigend jedes bedingt verborgene Feld dieses Datensatztyps bedingungslos sichtbar zu machen.

## Ein Feld stilllegen: deaktivieren oder löschen

Das sind nicht dieselben Vorgänge, und der Unterschied zählt. Sind Sie unsicher, deaktivieren Sie — das ist der umkehrbare.

| Active ausschalten | Die Definition löschen |
| --- | --- |
| ✅ Das Feld wird nicht mehr auf Erstellungs- und Bearbeitungsformularen angeboten |  Beim ersten Versuch zurückgewiesen, falls das Feld irgendwelche Antworten enthält |
| ✅ Jede bereits gespeicherte Antwort bleibt erhalten, unberührt |  Zerstört diese Antworten, sobald das Aufbewahrungsfenster verstreicht, falls Sie bestätigen |
| ✅ Es ist umkehrbar — Active wieder einzuschalten stellt das Feld wieder her, wie es war |  Gibt den Schlüssel frei, sodass ein neues Feld ihn später wiederverwenden könnte — ohne eine der alten Antworten |
| ✅ Es wird im Verlauf als Deactivated erfasst und kann später Reactivated werden |  Wird im Verlauf als Deleted erfasst und kann Restored werden, solange sie wiederherstellbar ist |

## Definitionsverlauf

Der Eintrag History im Zeilenmenü eines Felds öffnet einen Dialog, der auflistet, was mit der Definition dieses Felds geschehen ist, neueste zuerst, mit der Person, die es getan hat, und wann. Eine vom System statt von einer Person vorgenommene Änderung wird dem System zugeschrieben. Einträge werden paginiert, und der Dialog sagt, wie viele Änderungen es insgesamt gibt.

| Ereignis | Was es bedeutet |
| --- | --- |
| Created | Das Feld wurde definiert. |
| Updated | Etwas an der Definition hat sich geändert — eine Bezeichnung, ein Kennzeichen, der Validator, die Optionen. |
| Deactivated | Active wurde ausgeschaltet, wodurch das Feld stillgelegt wird, ohne seine Antworten anzufassen. |
| Reactivated | Active wurde wieder eingeschaltet. |
| Deleted | Die Definition wurde gelöscht und ist noch wiederherstellbar. |
| Restored | Eine gelöschte Definition wurde zurückgeholt. |
| Purged | Die Definition wurde dauerhaft entfernt und ist nicht mehr wiederherstellbar. Der Dialog markiert diesen Eintrag ausdrücklich, damit er nicht als gewöhnliches Löschen gelesen werden kann. |

Jeder Eintrag sagt auch, welchen Teil des Felds er betrifft, denn ein Feld ist mehr als eine einzelne Zeile.

| Teil | Was es bedeutet |
| --- | --- |
| Field | Das Feld selbst. |
| Definition | Der dahinterliegende Definitionsdatensatz. |
| Version | Eine Version der Definition. |
| Option | Ein Eintrag in der Optionsliste des Felds. |
| Visibility rule | Eine bedingte Anzeige- oder Verbergungsregel, angehängt an das Feld, verwaltet über den Dialog Visibility Rules. |

> [!WARNING]
> **Der Verlauf deckt die Definition ab, nie die Antworten**
> 
> Dieser Dialog wird Ihnen nicht sagen, wer die Nationalität einer bestimmten Person geändert hat, und das ist auch nicht seine Absicht. Wertänderungen hier aufzulisten würde ihn in eine lesbare Kopie der Felddaten aller verwandeln, unter Umgehung der Sicherheit auf Feldebene und jeder anderen Sichtbarkeitsregel zugleich. Nur Änderungen auf der Definitionsseite sind zulässig, und die wertetragenden Datensätze sind namentlich ausgeschlossen statt durch Auslassung.

> [!NOTE]
> **Wenn der Verlauf sagt, das Modul sei nicht verfügbar**
> 
> Das ist eine Frage der Bereitstellungsform, kein Fehler beim Feld: Der Prüfspeicher liegt in einem anderen Modul, und diese Bereitstellung läuft ohne es. Für diesen Zeitraum wurde auch kein Verlauf erfasst. Das ist eine Sache für die Person, die die Bereitstellung verwaltet, nichts, das Sie vom Bildschirm aus beheben können. Der Verlauf eines globalen Plattformfelds ist gesondert auf Plattformadministratoren beschränkt und zeigt eine andere Meldung.

## Nutzung und Auswirkung

Der Eintrag Usage & impact im Zeilenmenü berichtet, was das Feld tatsächlich trägt, bevor Sie es ändern oder entfernen. Lesen Sie den ganzen Dialog statt einer einzelnen Zahl.

| Was er zeigt | Was es bedeutet |
| --- | --- |
| Gespeicherte Werte | Wie viele Antworten für dieses Feld existieren. |
| Werte im Legacy-Speicher | Antworten, die noch im älteren Speicher von vor dem aktuellen Werte-Speicher gehalten werden. Gesondert gezählt, damit eine laufende Migration sichtbar ist statt verborgen. |
| Optionen | Wie viele Optionen die Liste des Felds enthält, bei einem Select- oder MultiSelect-Feld. |
| Nach Datensatztyp | Dieselbe Anzahl von Antworten, aufgeschlüsselt nach der Art des Datensatzes, der sie hält, sodass Sie sehen können, wo sich die Daten tatsächlich befinden. |
| Organisationen mit Werten | Bei einem globalen Plattformfeld, wie viele Arbeitsbereiche Antworten dafür halten. Das ist die Zahl, die ein Löschen wirklich folgenreich macht. |
| Der Geltungsbereich-Hinweis oben | Sagt, ob die untenstehenden Zahlen nur Ihren Arbeitsbereich oder jeden Arbeitsbereich der Plattform abdecken. Die beiden unterscheiden sich bei einem geerbten Feld um Größenordnungen, und nichts an einer nackten Zahl sagt Ihnen, welche der beiden Sie gerade betrachten. |

> [!WARNING]
> **Lesen Sie die Warnung, nicht die Zahl**
> 
> Die Zeile "this will destroy data" stammt aus dem eigenen Urteil des Servers, nie aus der Zahl auf dem Bildschirm. Ein globales Plattformfeld wird über jeden Arbeitsbereich gemessen, der es geerbt hat, sodass es in Ihrem eigenen Arbeitsbereich null zeigen und Sie trotzdem zu Recht warnen kann. Die Warnung ist das, dem Sie vertrauen sollten.

## Löschen, ohne Daten zu zerstören

Ein Feld zu löschen, das Antworten enthält, braucht zwei bewusste Schritte. Ein Feld ohne Antworten braucht einen.

### Step 1: Öffnen Sie zuerst Usage & impact

Sehen Sie, wie viele Antworten existieren und wo sie sind. Überrascht Sie die Zahl, halten Sie hier inne — das Feld zu deaktivieren ist fast immer der bessere Schritt.

### Step 2: Wählen Sie Delete

Enthält das Feld Antworten, wird das Löschen mit einem Konflikt zurückgewiesen, und der Dialog erklärt genau, was verloren ginge, unter Nennung der Zahl gespeicherter Werte und der Zahl der Datensatztypen.

### Step 3: Bestätigen Sie das zerstörerische Löschen

Die Bestätigung von innerhalb dieses Dialogs ist es, was den Vorgang tatsächlich fortsetzt. Das ist ein separater, ausdrücklicher Akt statt eines zweiten Klicks auf dieselbe Schaltfläche, sodass ein Feld mit Daten nicht aus Schwung entfernt werden kann.

### Step 4: Oder löschen Sie ein leeres Feld in einem Schritt

Ein Feld ohne Antworten löscht sich ohne Warnung und ohne zusätzlichen Schritt, weil es nichts zu verlieren gibt.

Ein bestätigtes Löschen zerstört die gespeicherten Antworten erst, sobald das Aufbewahrungsfenster verstreicht, nicht sofort. Bis dahin kann die Definition noch Restored werden, und der Verlauf erfasst sowohl das Löschen als auch die Wiederherstellung. Nach dem Fenster sind die Antworten weg, und der Verlaufseintrag liest sich als Purged.

## Definitionen in eine Tabelle exportieren

Die Aktion Export im Seitenkopf der Seite Benutzerdefinierte Felder lädt eine Tabelle der Definitionen herunter, die Sie sehen können, eine Zeile pro Feld mit Kopfzeilen in der ersten Zeile. Dies sind die 18 Spalten.

| Spalte | Enthält |
| --- | --- |
| Entity type | Der Datensatztyp, gegen den das Feld definiert ist. |
| Key | Der maschinenlesbare Schlüssel des Felds. |
| Label (EN) | Die englische Bezeichnung. |
| Label (AR) | Die arabische Bezeichnung, leer, falls keine gesetzt wurde. |
| Value type | Einer der zweiundzwanzig Werttypen. |
| Required | Ob das Feld erforderlich ist. |
| Active | Ob das Feld weiterhin in Formularen angeboten wird. |
| Sort order | Die Position des Felds unter den benutzerdefinierten Feldern des Datensatztyps. |
| Options (EN) | Die englischen Optionen, bei einem Select- oder MultiSelect-Feld. |
| Options (AR) | Die arabischen Optionen, an die englischen angepasst. |
| Sensitivity | Das auf der Definition gesetzte Klassifizierungs-Label. |
| Included in exports | Die Einstellung Include in exports, gemeldet als Yes oder No. Sie wird nie benutzt, um diese Datei zu filtern — ein Definitionsexport, der Zeilen ausließe, würde genau die Felder verbergen, die ein Administrator am ehesten prüfen muss. |
| Validator | Der angehängte Validator, bei einem Textfeld. |
| Validator parameter | Die Einstellung des Validators, wo er eine annimmt. |
| Placeholder (EN) | Der englische Platzhalter-Hinweis. |
| Placeholder (AR) | Der arabische Platzhalter-Hinweis. |
| Scope | Platform bei einem globalen Feld, Organisation bei einem Arbeitsbereichsfeld. |
| Created (UTC) | Wann die Definition angelegt wurde, in UTC. |

Ja/Nein-Spalten werden als die Wörter Yes und No geschrieben statt als Tabellenkalkulations-Booleans, sodass sie das Öffnen in einer anderen Sprache überstehen und weiterhin wie beabsichtigt zu lesen sind.

> [!NOTE]
> **Bezeichnungen, die wie Formeln aussehen, bleiben Text**
> 
> Jede Zelle wird als regloser Text geschrieben, nie als Formel. Eine Bezeichnung mit dem Namen =SUM(A1) landet in der Datei als die buchstäblichen Zeichen, nicht als Berechnung — und dasselbe gilt für eine Bezeichnung, die mit +, -, @ oder einem Tabulator gefolgt von = beginnt. Das ist kategorisch statt ein Filter bekannter Fälle.

> [!NOTE]
> **Drei Grenzen des Exports**
> 
> Er enthält Definitionen und nie die Antworten von irgendjemandem — ein separater Werteexport, mit eigenem Endpunkt und eigener Schaltfläche im Seitenkopf, ist die Stelle, an der die Antworten selbst leben (siehe Grenzwerte und Verhalten). Über 10.000 Definitionen hinaus weist er rundheraus zurück, mit dem Hinweis, den Export auf einen einzigen Datensatztyp einzugrenzen, statt Ihnen eine abgeschnittene Datei zu geben, die vollständig aussieht. Und die 18 Spalten oben sind die ganze Datei: Der festgelegte Target Entity Type eines Referenzfelds ist keine davon, sodass eine exportierte Definition nicht erfasst, worauf ihr Feld zeigt. Vor Ihnen eingeschränkte Felder fehlen in der Datei, statt leer zu sein.

## Die beiden Referenzbildschirme

Beide sind über Links im Seitenkopf der Seite Benutzerdefinierte Felder erreichbar, beide sind schreibgeschützt, und beide sind hinter derselben Ansichtsberechtigung wie der Bildschirm Benutzerdefinierte Felder selbst gesperrt. Keiner hat einen eigenen Eintrag in der Seitenleiste, was beabsichtigt ist.

### Werttypen

Eine Tabelle aller zweiundzwanzig Werttypen mit, für jeden, einer Beschreibung, wofür er gedacht ist, ob er einen Platzhalter annimmt, ob er eine eigene Optionsliste besitzt, und ob er einen Validator unterstützt. Nutzen Sie sie, um "welche Typen existieren" zu beantworten, ohne ein Definitionsformular zu öffnen. Text ist die einzige Zeile, die Validator-Unterstützung zeigt, und die vier referenzförmigen Typen zeigen keine eigene Optionsliste — was sie anbieten, stammt aus einem anderen Modul oder aus einer hochgeladenen Datei, nicht aus einer von Ihnen verfassten Liste.

### Entitätstypen

Eine Liste jedes Datensatztyps, an den ein benutzerdefiniertes Feld angehängt werden kann: sein Anzeigename, sein Schlüssel, und das Modul, dem er gehört.

Sie zeigt auch zwei getrennte Bildschirm-Spalten plus einen Status, was keine Dopplung ist. Die eine ist das, was die Plattform über diese Anwendung behauptet; die andere ist das, was diese Anwendung tatsächlich hat. Die Statusspalte sagt, ob die beiden übereinstimmen, und eine Zeile mit Out of Sync ist ein echter, meldenswerter Fehler — sie bedeutet entweder, dass ein Feld auf einen Datensatztyp zeigt, den niemand darstellen kann, oder auf einen Bildschirm, von dem die Plattform nichts weiß.

> [!NOTE]
> **Nur per API erreichbare Datensatztypen**
> 
> Ein Datensatztyp ohne Bildschirm in dieser Anwendung ist trotzdem ein rechtmäßiges Ziel für ein benutzerdefiniertes Feld. Er wird auf dem Definitionsformular nach den bildschirmgestützten aufgeführt, mit einem Zusatz API only. Ein gegen einen davon definiertes Feld ist über die API erreichbar und hat in der Oberfläche nirgends, wo es dargestellt werden könnte — was in Ordnung ist, falls das beabsichtigt war, und ein Rätsel, falls nicht.

---

## See Also

- [Sicherheit auf Feldebene](../../technical-docs/09-modules/custom-fields)
- [Grenzwerte und Verhalten](../../technical-docs/09-modules/custom-fields)

