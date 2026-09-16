# Grenzwerte und Verhalten

Jede feste Obergrenze und jede bewusste Einschränkung bei benutzerdefinierten Feldern, jeweils mit dem Grund, warum sie so ist — damit niemand einen Nachmittag mit der Suche nach einer Einstellung verbringt, die es nicht gibt.

Diese Seite versammelt jede Grenze, auf die ein Administrator für benutzerdefinierte Felder vernünftigerweise stoßen kann, und sagt, warum jede dort ist, wo sie ist. Alles hier beschreibt aktuelles Verhalten statt eines Versprechens über die Zukunft. Eine klar ausgesprochene Grenze ist billiger als eine um vier Uhr nachmittags entdeckte.

## Die festen Zahlen

Das sind Konstanten im Produkt. Keine davon lässt sich für ein einzelnes Feld anheben oder senken, und nur die letzte variiert überhaupt.

| Grenze | Wert | Konfigurierbar? |
| --- | --- | --- |
| Länge eines Text-Felds, in Zeichen | 4,000 | Nein |
| Länge eines LongText-Felds, in Zeichen | 10,000 | Nein |
| MultiSelect-Auswahlen pro Wert | 19 | Nein |
| Bewertungsskala, nur ganze Zahlen | 1 – 5 | Nein |
| Percent-Bereich, einschließlich | 0 – 100 | Nein |
| Telefonziffern, nach dem führenden + | 8 – 15 | Nein |
| Länge des Währungscodes, Großbuchstaben | 3 | Nein |
| Obergrenze von Duration | Keine | Nein |
| Datensätze pro Seite in einer Referenz-Auswahlkomponente | 20 | Nein |
| Größte Seite, die eine Referenz-Auswahlkomponente anfragen darf | 100 | Nein |
| Feldgruppen pro Datensatztyp in einer Umsortierung | 100 | Nein |
| Definitionen pro Tabellenexport | 10,000 | Nein |
| Benutzerdefinierte Felder pro Arbeitsbereich | Plan-Kontingent — null bei der Free-Edition | Von Ihrem Plan festgelegt |

## Validator-Verhalten

| Verhalten | Warum |
| --- | --- |
| Validatoren hängen sich nur an Textfelder an. | Das Sicherheitsargument für die eingebauten Muster wurde für einzeilige Texteingabe hergeleitet. Es auf eine anders geformte Eingabe auszudehnen bräuchte diese Analyse erneut, und das ist nichts, das man in ein Feature-Release hineinschmuggelt. Ein Textfeld mit einem Validator ist die Antwort, wenn Sie eine E-Mail-Adresse mit zusätzlichen Einschränkungen brauchen. |
| Einen Validator anzuhängen prüft nie bereits gespeicherte Antworten erneut. | Die Validierung läuft an genau einer Stelle: dem Speicherpfad. Nichts durchläuft historische Daten, wenn ein Validator neu angehängt wird, sodass ein Feld rechtmäßig Werte enthalten kann, die sein eigener aktueller Validator zurückweisen würde, bis jemand sie erneut eingibt. |
| Ein Wert aus nichts als Leerzeichen überspringt die Validierung vollständig, außer das Feld ist Required. | Die Leere-Prüfung läuft vor jeder Typ- oder Validator-Prüfung. Bei einem optionalen Feld wird ein Wert aus nichts als Leerzeichen daher ohne jeden Validator-Fehler als gelöscht gespeichert. Markieren Sie das Feld als Required, falls eine leere Antwort zurückgewiesen werden soll. |
| Es gibt nirgends ein Muster- oder Regex-Feld. | Ein von Hand geschriebenes Muster lässt sich so gestalten, dass es enorm viel Rechenzeit für eine kurze Eingabe verbraucht, was ein Dateneingabeformular in einen Weg verwandelt, das System lahmzulegen. Die 13 kuratierten Prüfungen existieren genau deshalb, damit niemand eines verfassen muss. |
| Die Definitionsliste lässt sich nicht nach Validator filtern oder durchsuchen. | Eine solche Ansicht wurde nicht gebaut. Um zu sehen, welchen Validator ein Feld nutzt, öffnen Sie das Definitionsformular dieses Felds. |
| Es gibt keine durchsuchbare Validator-Referenz im Produkt selbst. | Werttypen und Datensatztypen erhielten je einen schreibgeschützten Referenzbildschirm; Validatoren nicht. Das Dropdown auf dem Definitionsformular eines Textfelds ist die einzige produktinterne Liste. |
| Die Prüfungen für ägyptische und emiratische Ausweise verifizieren die Struktur, aber keine Prüfziffer. | Keines der beiden Länder veröffentlicht einen Prüfziffer-Algorithmus, und die während der Recherche gefundenen Vermutungen der Community widersprachen einander. Ein falscher Algorithmus würde echte, gültige Ausweisnummern zurückweisen, was schlimmer ist, als die letzte Ziffer gar nicht zu prüfen. |
| Postal Code unterstützt die Vereinigten Arabischen Emirate nicht. | Die VAE haben kein nationales Postleitzahlensystem, es gibt also nichts, wogegen geprüft werden könnte. Der Versuch wird mit einer eigenen erklärenden Meldung zurückgewiesen statt mit einer allgemeinen. |

## Werttyp-Verhalten

| Verhalten | Warum |
| --- | --- |
| Der Schlüssel, der Datensatztyp und der Geltungsbereich lassen sich nie mehr ändern, sobald ein Feld gespeichert ist. | Ein nachträgliches Umbenennen, Neuausrichten oder Ändern des Geltungsbereichs würde jede bereits gespeicherte Antwort darüber im Unklaren lassen, was sie bedeutet. Der Werttyp ist die eine Ausnahme mit einem schmalen Hintertürchen: Neun bestimmte Typenpaare lassen sich nachträglich umwandeln — siehe die Seite Felder verwalten —, bei allem anderen bedeutet es weiterhin Löschen und Neuanlegen. |
| Eine MultiSelect-Antwort liest sich in Auswahlreihenfolge zurück, nicht in Optionsreihenfolge. | Die Reihenfolge zu bewahren, in der jemand gewählt hat, ist es, was den Wert originalgetreu hin- und zurückreisen lässt. Der Preis dafür ist, dass eine Listenspalte, die diese Antwort zeigt, nicht garantiert der Reihenfolge folgt, in der Sie die Optionen verfasst haben. |
| LongText lässt Sie über seine 10.000-Zeichen-Grenze hinaus tippen. | Der Zähler auf dem Bildschirm wird rot, aber es gibt keine Sperre vor dem Absenden, wie MultiSelect eine zwanzigste Auswahl sperrt. Die Zurückweisung kommt vom Speichervorgang. |
| Ein Currency-Code wird nur auf seine Form geprüft. | Es gibt im Produkt keine maßgebliche Liste echter Währungscodes, gegen die geprüft werden könnte, und ein Arbeitsbereich könnte rechtmäßig jeden der ungefähr 180 echten brauchen. Drei Großbuchstaben sind daher die ganze Prüfung, und ein wohlgeformter, aber nicht existierender Code wie ZZZ wird angenommen. |
| Currency speichert einen einfachen Betrag, nie kleinste Einheiten. | Das folgt derselben Konvention wie jeder andere Geldbetrag im Produkt. 100.50 wird als 100.50 gespeichert, nie als 10050 — was zählt, falls Sie je die Rohdaten lesen oder einen Bericht darauf bauen. |
| Die Einheit von Duration ist immer Minuten, und es gibt kein Maximum. | Minuten sind die Konvention, die die Planungs- und Buchungsteile des Produkts bereits für zeitdauerförmige Daten verwenden, und das Formular beschriftet die Einheit sichtbar statt eine nackte Zahl zu lassen. Nur negative Werte werden zurückgewiesen; es gibt keine Obergrenze und keinen Weg pro Feld, eine zu setzen. |
| Ein unberührtes Rating-Feld zeigt seinen Schieberegler bei 1, während es leer bleibt. | Ein Schieberegler braucht immer eine echte Zahl, um seinen Griff zu positionieren. Nichts wird übermittelt, bevor jemand ihn tatsächlich bewegt, das Feld speichert also tatsächlich als leer — sieht aber wie eine 1 aus, bis man das weiß. |
| Eine Rating von 0 wird zurückgewiesen statt als unbewertet behandelt. | Unbewertet bedeutet, dass das Feld wirklich leer gelassen wurde. Eine ausdrücklich übermittelte 0 ist ein echter Wert, der die Prüfung von 1 bis 5 ebenso wenig besteht wie eine 6, und erhält dieselbe Meldung. |
| Phone validiert die Form, nicht, ob die Nummer existieren könnte. | Der Server prüft nur die internationale Grammatik. Die eigene Auswahlkomponente des Formulars prüft die Ziffern zusätzlich gegen den echten Nummernplan des gewählten Landes, sodass die Lücke nur über eine Anfrage erreichbar ist, die das Formular umgeht — eine akzeptierte Einschränkung der Datenqualität, keine der Sicherheit. |
| Die angezeigte Länderflagge von Phone kann bei einer gemeinsam genutzten Vorwahl falsch sein. | Manche Vorwahlen werden von mehreren Ländern gemeinsam genutzt, und es gibt keine gesonderte Länderspalte — die Flagge wird aus der Nummer selbst abgeleitet. Die gespeicherte Nummer ist unberührt; nur die Flagge daneben kann innerhalb eines gemeinsam genutzten Codes das falsche Land wählen. |
| Color vereinheitlicht nie die drei- und sechsstelligen Formen. | Beide sind gültig und bleiben genau so erhalten, wie übermittelt, sodass dieselbe Farbe über verschiedene Datensätze hinweg auf zwei Arten gespeichert sein kann. Nur die Groß-/Kleinschreibung wird normalisiert, immer auf Kleinbuchstaben. |
| Time wird als kanonischer Text gespeichert statt als Datenbank-Zeit. | Eine bewusste Speicherentscheidung, getroffen, um ein bekanntes Sortierproblem zu vermeiden, das eine bestehende Zeit-Spalte anderswo im Produkt bei einer Datenbank hat. Nicht aufgefüllte Eingaben werden angenommen und normalisiert, sodass zwei Schreibweisen derselben Uhrzeit immer zusammenlaufen. |
| Percent speichert die Zahl, die Sie laut aussprechen würden, keinen Bruch. | 25 wird als 25 gespeichert und als 25% angezeigt. Nie als 0.25, und die Anzeige hängt das Zeichen an, statt einen bruchbasierten Formatierer laufen zu lassen, gerade damit eine 25 nie als 2500% erscheinen kann. |
| Text entfernt keine umgebenden Leerzeichen; Select schon. | Ein Text-Wert wird exakt so gespeichert, wie übermittelt, weil ein führendes oder folgendes Leerzeichen in Freitext bedeutungsvoll sein kann. Ein Select-Wert wird auf beiden Seiten getrimmt, bevor er mit den Optionen abgeglichen wird, sodass ein verirrtes Leerzeichen nie eine unbegründete Zurückweisung verursacht. |
| Langer arabischer Text kann unterhalb der genannten Zeichenobergrenze bei einer Datenbank zurückgewiesen werden. | Die 4.000-Zeichen-Grenze von Text ist bei zwei der drei unterstützten Datenbanken eine exakte Zeichenanzahl. Bei der dritten wird sie in Bytes gezählt, sodass mehrbyteiger Text — Arabisch eingeschlossen — die Grenze früher erreichen kann. Verwenden Sie LongText, wenn Sie nahe an der Grenze sind. |

## Referenz-Verhalten

| Verhalten | Warum |
| --- | --- |
| Eine Referenz speichert nie den Namen des Datensatzes, auf den sie zeigt. | Ein gespeicherter Name würde innerhalb des Datensatzes mit dem Feld liegen und wäre daher für jeden lesbar, der diesen Datensatz lesen kann — während der Name selbst von der eigenen Berechtigung des Ziels geschützt wird. Es gibt keine Einstellung, um das einzuschalten, und es wird auch keine geben. Der ausgleichende Vorteil ist, dass ein auf seinem eigenen Datensatz korrigierter Name sofort überall korrigiert ist, wo er referenziert wird. |
| Die Identität des referenzierten Datensatzes ist undurchsichtig und muss unverändert hin- und zurückreisen. | Es ist der Schlüssel eines anderen Moduls, für die Übertragung verschlüsselt, und nichts daran ist zum Lesen oder Umformen gedacht. Ein verändertes Zeichen, und das Produkt meldet den gespeicherten Verweis zu Recht als fehlerhaft. Senden Sie exakt die Zeichenkette zurück, die Sie empfangen haben. |
| Eine Referenz wird unter denselben zwei Namen geschrieben, unter denen sie gelesen wird. | Es gibt keine Asymmetrie zwischen der Leseform und der Schreibform. Wer gegen die Values-API integriert, sollte die beiden Eigenschaftsnamen widerspiegeln, die er erhalten hat; für die Identität auf dem Hinweg einen anderen Namen zu erfinden erzeugt einen Speichervorgang, der überhaupt keinen Verweis mit sich führt, der dann als unvollständige Referenz zurückgewiesen wird. |
| Eine Referenz, die sich nicht anzeigen lässt, sagt, welches von fünf Dingen geschehen ist. | Keine Berechtigung, der Datensatz ist weg, ein fehlerhafter Wert, ein Lookup, der gerade eben gescheitert ist, und eine Art von Datensatz, für die diese Installation nicht zuständig sein kann, sind fünf verschiedene Probleme mit fünf verschiedenen Abhilfen. Sie alle als ein leeres Feld darzustellen ist es, was einen Verweis auf einen gelöschten Datensatz ein Jahr lang unbemerkt lässt. |
| "Gelöscht" und "in einem Arbeitsbereich, den Sie nicht sehen können" sind eine Antwort. | Sie zu unterscheiden würde jemandem erlauben, Identitäten einzeln durchzuprobieren, um herauszufinden, was in einem anderen Arbeitsbereich existiert. "Sie dürfen diese Art von Datensatz nicht ansehen" wird von beiden unterschieden, weil es den eigenen Zugriff des Lesers beschreibt und nichts preisgibt. |
| Das Löschen eines referenzierten Datensatzes leert jeden Verweis darauf und behält jede Wertzeile. | Beide Teile jeder betroffenen Antwort werden zusammen geleert, nie eines ohne das andere. Nichts wird gelöscht: Die Antwort behält ihre Zeile, ihre Version und ihren Prüfpfad, sodass sich das Feld anschließend wirklich als leer liest statt als defekt. |
| Nichts listet die Referenzen auf, die auf einen gegebenen Datensatz zeigen. | Es gibt nirgends eine Ansicht "was zeigt hierauf?", und einen Datensatz zu löschen warnt Sie nicht, wie viele Verweise dabei gleich geleert werden. Das Leeren geschieht still, weil es sicher ist, nicht weil es verborgen ist. |
| Derzeit können nur drei Arten von Datensatz referenziert werden. | Mitglieder des Personals, Benutzerkonten und Personen (Party Person) — die Arten, deren besitzendes Modul eine durchsuchbare, berechtigungsgeprüfte Liste bereitstellt. Alles andere wird zurückgewiesen statt mit einer leeren Liste beantwortet, weil eine leere Liste wie ein korrektes Ergebnis aussieht und "es gibt keine davon" sagen würde, wenn die Wahrheit "das lässt sich nicht fragen" ist. |
| Administrator-Datensätze können überhaupt nicht referenziert werden. | Ein Administrator kann zu keinem Arbeitsbereich gehören — ein Plattformadministrator hat keinen —, sodass ein Verweis auf einen davon jede Arbeitsbereichsgrenze im Produkt überschreiten könnte. Ein User-Reference-Feld weist einen rundheraus zurück, und das Definitionsformular bietet nie einen an. |
| Ein Referenzfeld nicht festzulegen ist ein dauerhafter, unterstützter Zustand. | Es bedeutet "jede Art, die diese Person referenzieren darf", und jede Antwort erfasst, welche Art sie gewählt hat. Es darf nie als "nichts konfiguriert, also nichts gültig" gelesen werden — das Datensatzformular behandelt es, indem es zuerst nach der Art von Datensatz fragt und danach nach dem Datensatz. |
| Ein ausgefülltes, nicht festgelegtes Feld bietet keinen Weg, die Art des Datensatzes zu ändern. | Die eigene Art der gespeicherten Antwort wird für die Auswahlkomponente verwendet, ein erneutes Wählen ist also auf diese Art beschränkt. Das Leeren des Felds bringt das Typ-Element zurück. Eine echte Grenze und kein Fehler, und die Ausprägung dieser Funktion, die am ehesten als einer gemeldet wird. |
| Ein festgelegter Zieltyp steht nicht im Definitionsexport. | Die Tabelle hat 18 Spalten, und keine davon ist der Zieltyp, sodass eine exportierte Definition nicht erfasst, worauf ihr Feld zeigt. |
| Ein Referenzfeld enthält genau einen Verweis. | Es gibt keinen mehrwertigen Referenztyp. Zwei Antworten bedeuten zwei Felder, und MultiSelect kann nicht auf Datensätze verweisen — seine Antworten sind von Ihnen verfasster Text. |

## Options-Verhalten

| Verhalten | Warum |
| --- | --- |
| Der englische Optionstext ist die gespeicherte Antwort. | Es gibt keinen separaten Code hinter einer Option, sodass das Umbenennen einer Option ändert, was jeder bestehende Datensatz anzeigt. Bevorzugen Sie es, eine neue Option hinzuzufügen und die alte auslaufen zu lassen, wenn die Unterscheidung wichtig ist. |
| Der Options-Abgleich ist exakt und unterscheidet Groß-/Kleinschreibung. | Zwei sich nur in der Groß-/Kleinschreibung unterscheidende Optionen sind ein rechtmäßig unterschiedliches Paar, und Groß-/Kleinschreibung zu ignorieren würde sie kollidieren lassen. Beide Seiten werden zuerst getrimmt, sodass nur Schreibweise und Inhalt zählen. |
| Die arabische Optionsbezeichnung dient nur der Anzeige. | Die beiden Bezeichnungslisten werden Zeile für Zeile abgeglichen, und die englische ist es, was auf den Datensatz geschrieben und dagegen validiert wird. Ein arabischsprachiger Leser sieht Arabisch auf dem Hin- und dem Rückweg; die zugrunde liegenden Daten bleiben ein einziger konsistenter Wert. |
| Die Inline-Optionsliste eines Felds ist seine eigene — eine gemeinsam zu nutzen ist ein separater, bewusster Schritt. | Eine Optionsliste bei einem Feld einzutippen hält sie privat für dieses Feld; sie wird nicht automatisch woanders wiederverwendet. Eine Länderliste, die drei Felder brauchen, muss deshalb aber nicht mehr dreimal geschrieben und gepflegt werden — binden Sie stattdessen alle drei an dasselbe gemeinsam genutzte, versionierte Option Set, und eine spätere Bearbeitung des Sets aktualisiert jedes gebundene Feld zusammen. |

## Feldgruppen-Verhalten

| Verhalten | Warum |
| --- | --- |
| Der stabile Schlüssel einer Gruppe kann von niemandem geändert werden. | Exportiertes Schema benennt eine Gruppe über diesen Schlüssel, sodass ein Umbenennen einen künftigen erneuten Import als Update still in ein Anlegen verwandeln würde, gegen ein Paket, das bereits ausgeliefert wurde. Ein falscher Schlüssel bedeutet, die Gruppe neu anzulegen. |
| Das Umsortieren weist mehr als 100 Gruppen bei einem Datensatztyp zurück. | Eine Umsortierungsanfrage trägt die gesamte Menge auf einmal. Ab 100 kann keine Gruppe dieses Datensatztyps mehr bewegt werden — der Bildschirm sagt das, statt allgemein zu scheitern. |
| Ein Arbeitsbereich kann seine Gruppe nicht relativ zu einer globalen positionieren. | Das Umsortieren ist alles oder nichts und weist jede Gruppe zurück, die der Aufrufer nicht besitzt, sodass die eigenen Gruppen eines Arbeitsbereichs bei null neu nummeriert werden. Diese Zahlen können mit denen einer globalen Gruppe kollidieren, der Gleichstand wird über die englische Bezeichnung entschieden, und der sichtbare Effekt ist, dass das Verschieben Ihrer Gruppe an die Spitze sie unterhalb einer globalen landen lassen kann. |
| Feldgruppen brauchen ihre eigenen Berechtigungen. | Sie sind getrennt von Felddefinitionen gesperrt, einschließlich einer eigenen Berechtigung für das Umsortieren. Eine Rolle, die jede Berechtigung für benutzerdefinierte Felder besitzt, erhält diese nicht automatisch, und ohne sie fehlen der Link und die Auswahlkomponente schlicht. |
| Eine Gruppe gehört zu genau einem Datensatztyp. | Nichts wird aufgelistet, bis Sie einen Datensatztyp wählen, und das Ändern des Datensatztyps eines Felds löscht dessen Gruppe, weil eine Gruppe eines Typs für einen anderen nie gültig ist. |
| In einer aktualisierten Datenbank ruht die Eindeutigkeit des stabilen Schlüssels auf der Anwendungsprüfung. | Gruppen, die vor stabilen Schlüsseln existierten, tragen einen leeren Schlüssel, bis eine Nachbefüllung läuft, und die Eindeutigkeitsbeschränkung auf Datenbankebene bleibt abgeschaltet, bis das überall geschehen ist — sie würde sonst den zweiten dieser leeren Schlüssel zurückweisen. |

## Sicherheits- und Klassifizierungsverhalten

| Verhalten | Warum |
| --- | --- |
| Sensitivity ist ein Label, keine Zugriffskontrolle. | Es wird gespeichert, hin- und zurückgereicht und berichtet, und es ändert nichts daran, wer einen Wert lesen kann. Sicherheit auf Feldebene ist der Mechanismus, der den Zugriff einschränkt, und die beiden sind unabhängig voneinander. |
| Einschränkungen sind über die Berechtigungsressource verschlüsselt, nicht über den Datensatztyp. | Es ist dieselbe Ressource, die bereits den Datensatz selbst schützt, sodass eine Liste eingeschränkter Felder sowohl die eingebauten Felder eines Bildschirms als auch seine benutzerdefinierten Felder abdeckt. Namen werden ohne Rücksicht auf Groß-/Kleinschreibung abgeglichen. |
| Ein eingeschränktes Feld fehlt, ist nicht leer. | Einen Platzhalter zu zeigen würde verraten, dass ein Wert existiert, was selbst eine Information ist. Die Folge ist, dass ein eingeschränktes Feld nicht von einem zu unterscheiden ist, das nie definiert wurde — es lohnt sich, das zu wissen, wenn jemand ein fehlendes Feld meldet. |
| Ein eingeschränktes Feld zu schreiben weist den gesamten Speichervorgang zurück. | Das eine Feld still fallen zu lassen und Erfolg zu melden ist der schwerer zu bemerkende Fehlschlag. Die Zurückweisung greift auch dann, wenn der übermittelte Wert dem gespeicherten entspricht, sodass niemand einen verborgenen Wert erproben kann, indem er testet, was angenommen wird. |
| Required und eingeschränkt lassen sich nicht kombinieren. | Jemand, der ein Feld nicht sehen kann, könnte es nie erfüllen, sodass der Datensatz für diese Person unspeicherbar wäre. Beide Richtungen werden zurückgewiesen, egal, welche Sie zuerst versuchen, und die Meldung nennt das Feld. |
| Der Definitionsverlauf zeigt nie Wertänderungen. | Sie einzuschließen würde den Dialog in eine lesbare Kopie der Felddaten aller verwandeln, unter Umgehung der Sicherheit auf Feldebene und jeder anderen Sichtbarkeitsregel zugleich. Die wertetragenden Datensätze sind namentlich ausgeschlossen statt durch Auslassung. |

## Export- und Portabilitätsverhalten

| Verhalten | Warum |
| --- | --- |
| Der Tabellenexport enthält Definitionen, nie Antworten. | Er ist per Entwurf ein Definitionsexport — ein separater Werteexport existiert als eigener Endpunkt und eigene Schaltfläche im Seitenkopf für die Antworten selbst, gedeckelt bei 10.000 Zellen statt darüber hinaus abgeschnitten zu werden. |
| Über 10.000 Definitionen hinaus weist der Export zurück, statt abzuschneiden. | Eine still abgeschnittene Datei ist schlimmer als keine Datei, weil sie vollständig aussieht. Die Zurückweisung sagt Ihnen, den Export auf einen einzigen Datensatztyp einzugrenzen. |
| Vor Ihnen eingeschränkte Felder fehlen in der Datei, sind nicht leer. | Sicherheit auf Feldebene gilt für den Export exakt wie auf dem Bildschirm, und eine leere Spalte würde immer noch verraten, dass das Feld existiert. |
| Der Tabellenexport ist eine Einbahnstraße, und der einzige Weg zur Massenerstellung, den dieses Produkt je angeboten hat, ist abgeschaltet. | Die exportierte Tabelle ist ein Bericht zum Lesen, keine Vorlage, die sich erneut importieren lässt. Ein JSON-Schema-Paket-Import existiert — mit eigenem Dialog, eigenem Endpunkt, eigener Ergebnistabelle pro Gruppe —, aber jeder Aufruf davon wird mit einem 409 zurückgewiesen, durch einen bewussten, dauerhaften Sperrschalter, zusammen mit dem passenden Schema-Export. Die Massenerstellung von Feldern ist über das Produkt heute nicht verfügbar, aufgrund der Auslegung dieses Schalters und nicht aus Versehen. |
| Jede Export-Zelle wird als Text geschrieben. | Eine Bezeichnung, die mit =, +, - oder @ beginnt, landet als buchstäbliche Zeichen statt als Tabellenkalkulationsformel. Das ist kategorisch statt ein Filter bekannter Fälle, sodass nichts, das wie eine Berechnung aussieht, zu einer werden kann. |

## Wo Felder erscheinen und wo nicht

| Verhalten | Warum |
| --- | --- |
| Manche Datensatztypen haben überhaupt keinen Bildschirm. | Sie sind rechtmäßige Ziele und werden auf dem Definitionsformular zuletzt aufgeführt, mit einem Zusatz API only. Ein gegen einen davon definiertes Feld ist über die API erreichbar und hat in der Oberfläche nirgends, wo es dargestellt werden könnte. |
| Eine Handvoll Bildschirme verdrahtet ihre benutzerdefinierten Felder von Hand. | Die meisten Bildschirme übernehmen benutzerdefinierte Felder automatisch. Ein paar, deren Erstellungs- und Bearbeitungsoberflächen älter sind als dieser Mechanismus — darunter Webhooks, Nachrichtenvorlagen, Mandantenpläne, Plugin-Definitionen, Leads und Themes — implementieren denselben Abschnitt Benutzerdefinierte Felder selbst. Das Verhalten sollte identisch sein; ist es das nicht, lohnt sich eine Meldung. |
| Datenschutzanfragen (Data Subject Requests) nehmen benutzerdefinierte Felder nur bei der Erstellung an. | Eine eingereichte Anfrage durchläuft einen Prüf-Workflow statt allgemein bearbeitbar zu sein, es gibt also kein Bearbeitungsformular, das benutzerdefinierte Felder hineintragen könnte. Das ist Design, keine Auslassung. |
| Die meisten Erstellungs- und Bearbeitungsformulare für Datensätze sind noch Dialoge. | Das Verfassen benutzerdefinierter Felder selbst zog aus einem verschachtelten Dialog in ein Seitenpanel um, weshalb das Hinzufügen eines Felds aus einem Datensatz heraus nicht mehr zwei Dialoge stapelt. Die umgebenden Datensatzformulare wurden bewusst unangetastet gelassen — sie zu verschieben ist eine viel breitere Änderung über Module hinweg, die mit benutzerdefinierten Feldern nichts zu tun haben. |
| Die Bildschirme Werttypen und Entitätstypen haben keinen Eintrag in der Seitenleiste. | Die Navigation der Seitenleiste wird zentral eingesät, und diese beiden wurden bewusst aus dieser Aussaat ausgelassen. Sie sind stattdessen über Links im Seitenkopf der Seite Benutzerdefinierte Felder erreichbar. |

## Dinge, die das Produkt nicht leistet

Oft genug nachgefragt, um es klar auszusprechen. Keine davon ist ein meldenswerter Fehler.

- Die zweiundzwanzig Werttypen sind die vollständige Menge. Zwei Einträge, die früher auf dieser Liste standen, sind es nicht mehr: File und Image speichern eine hochgeladene Datei oder ein Bild, und RichText speichert formatierte Prosa — siehe die Seite Werttypen. Das Anhängen eines neuen File- oder Image-Werts ist im Produkt allerdings noch nicht verfügbar; beide lassen sich heute definieren, und ein vorhandener Wert lässt sich nur ansehen oder löschen.
- Der Werteexport weist zurück statt abzuschneiden, sobald eine Anfrage 10.000 Zellen überschreiten würde — exportieren Sie stattdessen eine engere Auswahl von Datensätzen, statt eine Teildatei zu erwarten.
- Es gibt einen Weg zur Massenerstellung, einen JSON-Schema-Paket-Import mit eigenem Dialog — aber er ist derzeit abgeschaltet und weist jeden Aufruf rundheraus zurück, statt tatsächlich irgendetwas anzulegen, zusammen mit dem passenden Schema-Export. Heute werden Felder in der Praxis weiterhin einzeln auf dem Formular angelegt.
- Eine veröffentlichte Option-Set-Version bewegt die bereits an eine frühere gebundenen Felder nicht automatisch mit — ein Administrator bindet jedes Feld ausdrücklich neu. Das ist beabsichtigt: automatisches Nachfolgen würde still ändern, was bereits gegen die alte Liste gespeicherte Werte bedeuten.
- Es gibt kein bedingtes Anzeigen oder Verbergen, das ein Administrator konfigurieren kann. Ein Feld ist entweder auf dem Formular oder nicht, vorbehaltlich Active und der Sicherheit auf Feldebene.
- Es gibt keine Berechnung, keinen Standardwert und keine feldübergreifende Regel. Ein benutzerdefiniertes Feld erfasst eine Antwort; es leitet keine ab.

> [!NOTE]
> **Falls Sie eines davon brauchen**
> 
> Sagen Sie es, wer auch immer Ihre Produkt-Roadmap besitzt, statt es auf eine Weise zu umgehen, die Sie Daten kostet. Ein Feld neu anzulegen, um etwas Dauerhaftes zu ändern, zerstört die bereits dazu gespeicherten Antworten, und das ist der teure Fehler, den diese Seite verhindern soll.

---

## See Also

- [Benutzerdefinierte Felder](../../technical-docs/09-modules/custom-fields)
- [Werttypen](../../technical-docs/09-modules/custom-fields)

