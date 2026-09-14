# Validatoren

Alle 13 integrierten Formatprüfungen für Textfelder, mit angenommenen und zurückgewiesenen Beispieleingaben, den sechs, die eine Einstellung benötigen, den sieben unterstützten Ländern für Postleitzahlen, und jeder Zurückweisung, auf die Sie stoßen können.

Ein Validator ist eine optionale zusätzliche Formatprüfung, die Sie bei der Definition an ein Textfeld anhängen, sodass ein Wert der falschen Form in dem Moment zurückgewiesen wird, in dem jemand versucht, ihn zu speichern, statt still zu einer schlechten Angabe zu werden, die Monate später auftaucht. Sie wählen eine von 13 integrierten Prüfungen aus einem Dropdown, und sieben davon brauchen keine weitere Einstellung.

> [!WARNING]
> **Validatoren sind Text-exklusiv**
> 
> Ein Validator kann immer nur an ein Textfeld angehängt werden. Nicht an Number, nicht an Date, nicht an Select, nicht an Email, nicht an Url, nicht an Phone, nicht an LongText, an keinen der anderen — das Dropdown Validator wird für sie nicht einmal gezeigt, und der Server weist dasselbe erneut zurück, falls eine Anfrage das Formular umgeht. Brauchen Sie eine E-Mail-Adresse mit zusätzlichen Einschränkungen, ist die Antwort heute ein Textfeld mit einem Validator statt eines Email-Felds.

## Warum es kein Muster-Feld gibt

Es gibt bewusst nirgends im Produkt eine Freitext- oder Regex-Eingabe. Ein von Hand geschriebenes Muster lässt sich so gestalten, dass es enorm viel Rechenzeit für eine kurze Eingabe verbraucht, was ein Dateneingabeformular in einen Weg verwandelt, das System lahmzulegen. Die Menge der Prüfungen ist deshalb stattdessen fest und kuratiert, und jede trägt ihre eigene kurze Längenobergrenze und ihr eigenes Zeitlimit.

## Wie ein Validator läuft

Vier Dinge geschehen in dieser Reihenfolge, jedes Mal, wenn ein Wert in das Feld gespeichert wird.

1. Ist der Wert leer oder besteht er aus nichts als Leerzeichen, wird er als leer behandelt, und es läuft überhaupt kein Validator.
2. Die globale Textobergrenze von 4.000 Zeichen läuft und weist mit VALIDATION_MAX_LENGTH zurück, falls der Wert länger ist.
3. Die eigene, deutlich kürzere Längenobergrenze des Validators läuft — 11 Zeichen für einen SWIFT-Code, 15 für eine IMEI, und so weiter — und weist ebenfalls mit VALIDATION_MAX_LENGTH zurück.
4. Erst dann läuft die tatsächliche Prüfung des Validators, die mit ihrem eigenen Code und ihrer eigenen Meldung zurückweist.

Die Prüfung wird an zwei getrennten Punkten durchgesetzt, und es lohnt sich, zu wissen, dass es beide gibt. Bei der Definition wird eine ungültige Kombination aus Validator und Einstellung zurückgewiesen, wenn Sie die Definition speichern. Beim Wert läuft der Validator erneut gegen jeden Wert, den jemand in das Feld speichert.

## Die sieben Prüfungen ohne Einstellung

Diese validieren ein bestimmtes externes Format und nehmen nie einen Parameter — einen zu liefern wird selbst zurückgewiesen. Drei von ihnen verifizieren eine echte Prüfziffer, was bedeutet, dass eine einzelne fehlgetippte Ziffer erkannt wird und nicht nur eine falsche Länge.

| Validator | Form | Maximallänge | Prüfziffer |
| --- | --- | --- | --- |
| IBAN | Zwei Buchstaben, zwei Ziffern, dann 11 bis 30 Buchstaben oder Ziffern | 34 | Ja — verifiziert |
| IMEI | Genau 15 Ziffern | 15 | Ja — verifiziert |
| SWIFT / BIC Code | Sechs Buchstaben, zwei Buchstaben oder Ziffern, optional drei weitere | 11 | Keine im Standard |
| Vehicle Plate Number | 2 bis 15 Buchstaben, Ziffern, Leerzeichen oder Bindestriche, beliebige Groß-/Kleinschreibung | 15 | Keine im Standard |
| Egyptian National ID | 14 Ziffern: Jahrhundertmarker, dann ein plausibles JJMMTT, dann sieben weitere | 14 | Nicht verifiziert — keine veröffentlicht |
| Saudi National ID | 10 Ziffern, beginnend mit 1 oder 2 | 10 | Ja — verifiziert |
| Emirati ID (UAE) | 784, vier Ziffern, sieben Ziffern, eine Ziffer — Bindestriche optional | 18 | Nicht verifiziert — keine veröffentlicht |

### IBAN

Für eine internationale Bankkontonummer. Verwenden Sie sie überall, wo eine falsche Ziffer Geld an die falsche Stelle senden würde.

Die Form wird zuerst geprüft, dann werden die echten ISO-Prüfziffern verifiziert. Auf 34 Zeichen gedeckelt — keine reale IBAN ist länger. Der Wert wird exakt so abgeglichen, wie übermittelt: Er wird nicht großgeschrieben, und Leerzeichen werden nicht für Sie entfernt.

| Beispieleingabe | Was passiert |
| --- | --- |
| DE89370400440532013000 | Angenommen. Form und Prüfziffern stimmen beide. |
| DE88370400440532013000 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Die Form ist vollkommen gültig, und nur die Prüfziffer ist falsch — genau die Art von Fehler, die eine reine Formprüfung übersehen würde. |
| de89370400440532013000 | Zurückgewiesen. Die Buchstaben müssen großgeschrieben sein. |
| DE89 3704 0044 0532 0130 00 | Zurückgewiesen. IBANs werden zur besseren Lesbarkeit oft in Vierergruppen gedruckt, aber die gespeicherte Form enthält keine Leerzeichen. |

### IMEI

Für die Identitätsnummer eines Mobilgeräts, wie sie auf dem Gerät oder seiner Verpackung aufgedruckt ist.

Genau 15 Ziffern, dann wird die echte Prüfziffer verifiziert. Auf 15 Zeichen gedeckelt. Die 16- und 17-stelligen Anzeigevarianten mancher Geräte werden nicht angenommen.

| Beispieleingabe | Was passiert |
| --- | --- |
| 490154203237518 | Angenommen. |
| 490154203237519 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Fünfzehn Ziffern, richtige Form, falsche letzte Ziffer. |
| 49015420323751 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Vierzehn Ziffern scheitern an der Formprüfung — die Längenobergrenze erfasst nur einen Wert, der länger als 15 ist. |

### SWIFT / BIC Code

Für einen Bankleitzahl-Code, verwendet zusammen mit einer Kontonummer bei einer internationalen Überweisung.

Acht oder elf Zeichen: sechs Buchstaben, dann zwei Buchstaben oder Ziffern, dann optional drei weitere Buchstaben oder Ziffern. Nur Großbuchstaben, keine Trennzeichen, auf 11 Zeichen gedeckelt. Es gibt im Standard keine Prüfziffer, sodass ein wohlgeformter Code, der zu keiner echten Bank gehört, angenommen wird.

| Beispieleingabe | Was passiert |
| --- | --- |
| DEUTDEFF | Angenommen — die achtstellige Form. |
| DEUTDEFF500 | Angenommen — die elfstellige Form mit einem Filialcode. |
| 1EUTDEFF | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Die ersten sechs Zeichen müssen alle Buchstaben sein. |
| deutdeff | Zurückgewiesen. Dies ist ein festes externes Format, und Kleinbuchstaben gehören nicht dazu. |
| DEUTDEFF5 | Zurückgewiesen. Acht oder elf Zeichen genau — neun ist keins von beiden. |

### Vehicle Plate Number

Für ein Fahrzeugkennzeichen, wenn Sie offensichtlichen Unsinn abfangen möchten, ohne sich auf das Format eines bestimmten Landes festzulegen.

2 bis 15 Zeichen, bestehend aus Buchstaben, Ziffern, Leerzeichen und Bindestrichen in beliebiger Kombination. Ohne Unterscheidung von Groß-/Kleinschreibung. Bewusst großzügig — es gibt in dieser Prüfung nirgends ein länderspezifisches Kennzeichenformat, weil sich Kennzeichenformate von Land zu Land und von Fahrzeugklasse zu Fahrzeugklasse innerhalb eines Landes unterscheiden.

| Beispieleingabe | Was passiert |
| --- | --- |
| ABC 1234 | Angenommen. |
| abc-1234 | Angenommen. Anders als SWIFT kümmert sich diese Prüfung nicht um Groß-/Kleinschreibung. |
| A | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Das Minimum sind zwei Zeichen. |
| ABC/1234 | Zurückgewiesen. Ein Schrägstrich gehört zu keiner der vier erlaubten Zeichenklassen. |

### Egyptian National ID

Für eine ägyptische nationale Personalausweisnummer.

Vierzehn Ziffern: ein Jahrhundertmarker von 2 oder 3, dann ein Geburtsdatum als JJMMTT, das kalendarisch plausibel sein muss, dann sieben weitere Ziffern. Nur Struktur — Ägypten hat nie einen Prüfziffer-Algorithmus veröffentlicht, die letzte Ziffer wird also nicht verifiziert. Einen geratenen Algorithmus auszuliefern würde echte, gültige Ausweisnummern zurückweisen, was schlimmer ist, als gar nicht zu prüfen.

| Beispieleingabe | Was passiert |
| --- | --- |
| 29005150112345 | Angenommen. |
| 29013150112345 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Monat 13 ist kein plausibler Monat. |
| 29005320112345 | Zurückgewiesen. Tag 32 ist kein plausibler Tag. |
| 19005150112345 | Zurückgewiesen. Der Jahrhundertmarker muss 2 oder 3 sein. |
| 2900515011234 | Zurückgewiesen. Dreizehn Ziffern sind keine vierzehn. |

### Saudi National ID

Für eine saudi-arabische nationale Personalausweisnummer oder eine Iqama-Nummer (Aufenthaltstitel).

Zehn Ziffern, die erste ist 1 für Staatsangehörige oder 2 für Ansässige, und die echte Prüfziffer wird verifiziert. Auf 10 Zeichen gedeckelt.

| Beispieleingabe | Was passiert |
| --- | --- |
| 1234567897 | Angenommen. Form und Prüfziffer stimmen beide. |
| 1234567890 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Richtige Form, falsche Prüfziffer. |
| 3234567897 | Zurückgewiesen. Die erste Ziffer muss 1 oder 2 sein. |
| 123456789 | Zurückgewiesen. Neun Ziffern sind keine zehn. |

### Emirati ID (UAE)

Für eine Emirates-ID-Nummer.

Die Form 784-JJJJ-XXXXXXX-C, mit optionalen Bindestrichen. Auf 18 Zeichen gedeckelt. Nur Struktur — die VAE haben nie einen Prüfziffer-Algorithmus veröffentlicht, die letzte Ziffer wird also aus demselben Grund wie bei der ägyptischen Prüfung nicht verifiziert.

| Beispieleingabe | Was passiert |
| --- | --- |
| 784-1990-1234567-8 | Angenommen, Bindestriche und alles. |
| 784199012345678 | Angenommen. Die Bindestriche sind optional, beide geschriebenen Formen funktionieren also. |
| 785-1990-1234567-8 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Jede Emirates-ID beginnt mit 784. |
| 784-1990-123456-8 | Zurückgewiesen. Der mittlere Block hat sieben Ziffern, nicht sechs. |

## Die sechs Prüfungen, die eine Einstellung benötigen

Diese verlangen einen Validator Parameter, und ihn leer zu lassen wird bei der Definition zurückgewiesen — ebenso wie einen für einen Validator zu liefern, der keinen annimmt. Das Element Validator Parameter erscheint, sobald Sie einen dieser sechs wählen.

| Validator | Format der Einstellung | Beispieleinstellung |
| --- | --- | --- |
| Postal Code | Ein Land, gewählt aus einem Dropdown der sieben unterstützten | EG |
| Numeric Range | Zwei durch Komma getrennte Grenzen; jede Seite darf für ein offenes Ende leer bleiben | 1,100 |
| Length Range | Zwei durch Komma getrennte Zeichenzahlen; jede Seite darf leer bleiben | 2,50 |
| One of a List | Ein zulässiger Wert pro Zeile | Goalkeeper / Defender / Midfielder / Forward, einer pro Zeile |
| Contains Text | Beliebiger literaler Text | FC- |
| Starts With Text | Beliebiger literaler Text | EG- |

### Postal Code

Für eine Postleitzahl eines bestimmten Landes. Das Land ist Teil der Definition, keine Wahl, die die Person trifft, die den Datensatz ausfüllt.

Der Wert wird gegen das echte Postleitzahlenformat des von Ihnen konfigurierten Landes abgeglichen. Auf 16 Zeichen gedeckelt. Sieben Länder werden unterstützt, und das Dropdown bietet nie andere an.

| Beispieleingabe | Was passiert |
| --- | --- |
| 11511, mit der Einstellung EG | Angenommen. Ägypten hat fünf Ziffern. |
| 1151, mit der Einstellung EG | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Vier Ziffern sind keine fünf. |
| 90210-1234, mit der Einstellung US | Angenommen. Sowohl die fünfstellige als auch die ZIP+4-Form sind gültig. |
| SW1A 1AA, mit der Einstellung GB | Angenommen. Das britische Format wird in beiden Fällen abgeglichen, mit oder ohne Leerzeichen. |
| K1A 0B1, mit der Einstellung CA | Angenommen, einschließlich der echten Buchstabenausschlüsse, die Canada Post anwendet. |

### Numeric Range

Für eine Zahl innerhalb von Ihnen gesetzter Grenzen, bei einem Feld, das Text statt Number ist — eine Trikotnummer, eine Kadergröße, eine Anzahl von Trikots.

Der Wert muss sich als Zahl parsen lassen und innerhalb des Bereichs liegen. Die Einstellung besteht aus zwei durch Komma getrennten Grenzen; eine Seite leer zu lassen macht dieses Ende offen, aber beide leer zu lassen wird zurückgewiesen, weil ein Bereich, der alles akzeptiert, dasselbe ist wie gar keinen Validator anzuhängen.

| Beispieleingabe | Was passiert |
| --- | --- |
| 50, mit der Einstellung 1,100 | Angenommen. |
| 150, mit der Einstellung 1,100 | Zurückgewiesen: VALIDATION_RANGE. |
| "fifty", mit der Einstellung 1,100 | Zurückgewiesen: VALIDATION_RANGE. Ein Wert, der keine Zahl ist, kann nicht innerhalb eines Bereichs liegen. |
| 5000, mit der Einstellung 1, | Angenommen. Eine offene Obergrenze bedeutet jede Zahl bei oder über der unteren. |
| Die Einstellung , mit beiden Seiten leer | Bei der Definition zurückgewiesen, mit der Erklärung, dass der Validator mindestens eine Grenze braucht. |

### Length Range

Für Text, der eine bestimmte Länge haben muss — ein zweibuchstabiger Code, eine Referenz von mindestens acht Zeichen.

Die Anzahl der Zeichen muss innerhalb des Bereichs liegen. Die Einstellung besteht aus zwei durch Komma getrennten Zeichenzahlen, und jede Seite darf für ein offenes Ende leer bleiben. Diese Prüfung erzeugt zwei unterschiedliche Codes statt einem, sodass Sie zu kurz von zu lang unterscheiden können.

| Beispieleingabe | Was passiert |
| --- | --- |
| "Alexandria" — 10 Zeichen, mit der Einstellung 2,50 | Angenommen. |
| "A" — 1 Zeichen, mit der Einstellung 2,50 | Zurückgewiesen: VALIDATION_MIN_LENGTH, unter Nennung des Minimums. |
| Ein Wert mit 80 Zeichen, mit der Einstellung 2,50 | Zurückgewiesen: VALIDATION_MAX_LENGTH, unter Nennung des Maximums. |

### One of a List

Für eine geschlossene Menge von Antworten bei einem Textfeld. Ist die geschlossene Menge der ganze Sinn des Felds, ist ein Select-Feld meist die bessere Wahl — aber dieser Validator existiert für den Fall, dass Sie das Verhalten eines Validators bei einem Textfeld möchten.

Der Wert muss exakt einer Zeile der von Ihnen konfigurierten Liste entsprechen, ein Wert pro Zeile. Der Abgleich unterscheidet Groß-/Kleinschreibung.

| Beispieleingabe | Was passiert |
| --- | --- |
| Goalkeeper | Angenommen. |
| goalkeeper | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Der Abgleich unterscheidet Groß-/Kleinschreibung. |
| Sweeper | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Der Wert steht nicht auf der Liste. |

### Contains Text

Für einen Wert, der irgendwo eine Kennzeichnung enthalten muss — ein Vereinspräfix, eine Saison-Kennung, einen Abteilungscode.

Der Wert muss den von Ihnen konfigurierten literalen Text enthalten, unter Berücksichtigung der Groß-/Kleinschreibung.

| Beispieleingabe | Was passiert |
| --- | --- |
| FC-2026-014 | Angenommen, mit der Einstellung FC-. |
| fc-2026-014 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Der Abgleich beachtet Groß-/Kleinschreibung. |
| 2026-014 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Die Kennzeichnung ist nicht vorhanden. |

### Starts With Text

Für einen Wert, der mit einem Präfix beginnen muss — einem Ländercode, einem Filialcode, einem festen Referenzstamm.

Der Wert muss mit dem von Ihnen konfigurierten literalen Text beginnen, unter Berücksichtigung der Groß-/Kleinschreibung.

| Beispieleingabe | Was passiert |
| --- | --- |
| EG-114-22 | Angenommen, mit der Einstellung EG-. |
| 114-EG-22 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Der Text ist vorhanden, aber nicht am Anfang — verwenden Sie Contains Text, wenn die Position keine Rolle spielt. |
| eg-114-22 | Zurückgewiesen: VALIDATION_INVALID_FORMAT. Der Abgleich beachtet Groß-/Kleinschreibung. |

## Die sieben Länder für Postal Code

Postal Code liefert echte, belegte Formate für genau sieben Länder, und die Einstellung ist ein Dropdown statt Freitext, sodass vom Formular aus kein anderes Land gewählt werden kann.

| Land | Format | Gültiges Beispiel |
| --- | --- | --- |
| EG — Egypt | Genau fünf Ziffern | 11511 |
| SA — Saudi Arabia | Fünf Ziffern, optional ein Bindestrich und eine vierstellige Erweiterung | 12345 / 12345-6789 |
| US — United States | Ein fünfstelliges ZIP, optional ein Bindestrich und eine vierstellige Erweiterung | 90210 / 90210-1234 |
| GB — United Kingdom | Die standardmäßige Form eines britischen Postcodes, beliebige Groß-/Kleinschreibung, Leerzeichen optional | SW1A 1AA |
| DE — Germany | Genau fünf Ziffern, führende Null erlaubt | 10115 |
| FR — France | Genau fünf Ziffern | 75001 |
| CA — Canada | Die Form A1A 1A1, mit den echten Buchstabenausschlüssen von Canada Post angewendet | K1A 0B1 |

> [!NOTE]
> **Die Vereinigten Arabischen Emirate fehlen bewusst**
> 
> Die VAE haben kein nationales Postleitzahlensystem, es gibt also kein echtes Format, gegen das ein Wert geprüft werden könnte — weder streng noch locker. Das ist kein fehlender Eintrag, der noch hinzugefügt werden soll: Der Versuch, es zu verwenden, wird bei der Definition mit einer eigenen erklärenden Meldung zurückgewiesen, verschieden von der allgemeinen Meldung für ein nicht unterstütztes Land, die Sie bei einem Tippfehler bekämen, und die Ihnen sagt, das Feld stattdessen ohne Validator zu lassen. Das Dropdown bietet es nie an.

## Zurückweisungen beim Anhängen eines Validators

Diese geschehen alle bei der Definition, bevor je ein Wert gespeichert wird. Mehrere sind nur über eine Anfrage erreichbar, die das Formular umgeht, weil das Formular die ungültige Kombination gar nicht erst anbietet.

| Situation | Was Sie sehen |
| --- | --- |
| Ein Validator bei einem Feld, das nicht Text ist | Zurückgewiesen, unter Nennung des Werttyps: Ein Validator kann nur an ein Textfeld angehängt werden. |
| Ein parametrisierter Validator mit leerer Einstellung | Zurückgewiesen, unter Nennung des Validators: Er benötigt einen Parameter. |
| Eine Einstellung bei einem der sieben, die keine annehmen | Zurückgewiesen, unter Nennung des Validators: Er akzeptiert keinen Parameter. |
| Eine fehlerhafte Bereichseinstellung | Zurückgewiesen, mit der Erklärung, dass zwei durch Komma getrennte Grenzen benötigt werden, dass jede Seite leer bleiben darf, und dass die untere Grenze die obere nicht überschreiten darf. |
| Eine Bereichseinstellung mit beiden Seiten leer | Zurückgewiesen, mit der Erklärung, dass ein Parameter mit beiden Seiten leer jeden Wert akzeptieren würde, was dasselbe ist wie gar keinen Validator anzuhängen. |
| Ein Postal-Code-Land, das keines der sieben ist | Zurückgewiesen, unter Nennung des Landes und Auflistung der sieben unterstützten: EG, SA, US, GB, DE, FR, CA. |
| Postal Code mit AE | Zurückgewiesen mit einer eigenen, gesonderten Meldung, die erklärt, dass die VAE kein nationales Postleitzahlensystem haben und das Feld stattdessen ohne Validator gelassen werden sollte. |

## Fehlercodes von Validatoren

Jede Validator-Zurückweisung ist ein HTTP 422, nie ein 500. Sollte ein Validator-Fehlschlag je einen 500 erzeugen, ist das ein meldenswerter Fehler — jeder ist so geschrieben, dass er sauber zurückweist.

| Code | Wann er ausgelöst wird |
| --- | --- |
| VALIDATION_INVALID_FORMAT | Die meisten Validator-Fehlschläge: eine Form, die nicht passt, eine Prüfziffer, die sich nicht verifizieren lässt, ein Wert, der nicht auf einer One-of-a-List-Liste steht, eine fehlende Contains- oder Starts-With-Kennzeichnung, oder eine Postleitzahl, die nicht zu ihrem Land passt. |
| VALIDATION_RANGE | Numeric Range — der Wert liegt außerhalb der Grenzen, oder ist überhaupt keine Zahl. |
| VALIDATION_MAX_LENGTH | Die globale Textobergrenze von 4.000 Zeichen, die eigene kürzere Obergrenze eines Validators, oder die Obergrenze von Length Range. |
| VALIDATION_MIN_LENGTH | Die Untergrenze von Length Range. |
| VALIDATION_REQUIRED | Das Feld ist Required, und der Wert ist leer. Das wird ausgelöst, bevor irgendein Validator läuft, sodass ein reiner Leerzeichen-Wert bei einem erforderlichen Feld die allgemeine Required-Meldung erhält statt einer validatorspezifischen. |

> [!NOTE]
> **Meldungen nennen den Schlüssel, nicht die Bezeichnung**
> 
> Eine Validator-Meldung zitiert den maschinenlesbaren Schlüssel des Felds — "'shirt_size' is not a valid IBAN." — statt seiner Anzeigebezeichnung. Gleichen Sie über den Schlüssel ab, wenn Sie einem Fehlschlag nachgehen.

## Was Validatoren nicht leisten

- Sie hängen sich immer nur an ein Textfeld. Es gibt keinen Weg, eine Formatprüfung an einen der anderen einundzwanzig Typen anzubringen.
- Sie prüfen nie erneut Werte, die bereits gespeichert wurden. Einen Validator an ein Feld anzuhängen, das Antworten enthält, lässt diese Antworten exakt so, wie sie sind, einschließlich solcher, die nun scheitern würden, bis jemand sie erneut eingibt und speichert.
- Sie laufen nie bei einem leeren Wert. Bei einem Feld, das nicht Required ist, wird ein Wert aus nichts als Leerzeichen ohne jeden Validator-Fehler als gelöscht gespeichert — markieren Sie das Feld als Required, falls eine leere Antwort zurückgewiesen werden soll.
- Sie lassen sich nicht durchsuchen oder filtern. Es gibt keine Ansicht aller Felder, die IBAN verwenden; der einzige Weg zu sehen, welchen Validator ein Feld hat, ist, dieses Feld zu öffnen.
- Sie haben keine durchsuchbare Referenz im Produkt selbst. Um die Liste der Validatoren zu sehen, öffnen Sie das Definitionsformular eines Textfelds und lesen das Dropdown.
- Sie lassen sich nicht von Hand schreiben. Es gibt bewusst nirgends eine Regex- oder Muster-Eingabe, und die 13 integrierten Prüfungen sind die vollständige Menge.

---

## See Also

- [Werttypen](../../technical-docs/09-modules/custom-fields)
- [Grenzwerte und Verhalten](../../technical-docs/09-modules/custom-fields)

