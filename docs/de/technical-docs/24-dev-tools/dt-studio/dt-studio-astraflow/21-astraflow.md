# AstraFlow

Rundgang durch die Seite AstraFlow in SCRIPE Studio: die Tabs Workbench, Graph-Viewer, Baselines und Doctor sowie die dahinterliegende Engine-API.

SCRIPE Studio stellt die gesamte AstraFlow-CLI-Integration auf einer Seite bereit, /astraflow, erreichbar über die Seitenleiste unter Infrastruktur > AstraFlow. Sie hat vier Tabs: Workbench, Graph, Baselines und Doctor. Alles entspricht den scripe-astraflow-Funktionen der Seite AstraFlow CLI, die Ergebnisse sind also identisch mit dem Terminal.

Die Studio-Paketversion ist 5.1.0, die CLI-Version 5.1.0. Die festgelegte AstraFlow-Paketfamilie wird in der Workbench angezeigt, sodass Sie sehen, welche Version install und update verwenden.

## Seitenstruktur

```mermaid
graph LR
    page(["/astraflow"])
    wb(["Workbench"])
    gr(["Graph"])
    bl(["Baselines"])
    dr(["Doctor"])
    page -->|"Tab"| wb
    wb -->|"Tab"| gr
    gr -->|"Tab"| bl
    bl -->|"Tab"| dr
```

## Tab Workbench

Die Workbench führt jeden scripe-astraflow-Befehl über ein Formular aus. Jeder Befehl hat sein eigenes Formular, und eine Live-Zeile zeigt den exakten CLI-Befehl, den Sie in Terminal oder Skript kopieren können.

| Steuerelement | Verhalten |
| --- | --- |
| Befehlsformular | Ein Formular pro Befehl mit denselben Parametern wie die CLI (Pfad, Ausgabeformat, Detail, --out usw.). |
| Live-CLI-Zeile | Zeigt den Befehl genau so, wie er ausgeführt wird, und lässt sich mit einem Klick kopieren. |
| Run | Führt den Befehl aus und zeigt darunter die strukturierte Ergebnisansicht. Die Ausgabe wird zusätzlich ins Studio-Terminal gestreamt. |
| Im Terminal öffnen | Öffnet das Studio-Terminal mit dem Befehl, damit Sie ihn dort ausführen oder bearbeiten. |
| Export-Bundle-Karte | Führt export aus und schreibt alle Report-, Graph-, Scan- und Validate-Dateien in einen Ordner (standardmäßig reports/astraflow/<timestamp>). |
| Festgelegte Paketfamilie | Listet die in Directory.Packages.props festgelegten AstraFlow-Paketversionen auf, dieselben Daten wie scripe astraflow versions. |

### Strukturierte Ergebnisansicht

Ergebnisse in Report-Form (Abschnitte mit Elementen plus Findings) werden als Karten statt als rohes JSON dargestellt; die Rohausgabe ist immer einen Klick entfernt.

| Steuerelement | Verhalten |
| --- | --- |
| Abschnittskarten | Eine Karte pro Report-Abschnitt (Handler, Benachrichtigungen, Mappings, Projektionen) mit Elementanzahl. |
| Suche | Freitextsuche über Element-IDs, Quellen und Details. |
| Typ- und Modulfilter | Schränkt die Liste auf einen Elementtyp oder ein Modul ein. |
| Paginierung | Große Ergebnismengen (das Backend hat Hunderte Handler) werden paginiert. |
| CSV-Download | Exportiert die aktuell gefilterten Elemente als CSV-Datei. |
| Findings nach Schweregrad | Findings (Code, Schweregrad, Subjekt, Meldung) werden nach Schweregrad gruppiert. |
| Rohansicht und Download | Wechselt zur unverarbeiteten Ausgabe und lädt sie als Datei herunter. |

## Tab Graph

Der Tab Graph erzeugt den Handler- und Mapping-Graphen und zeigt ihn in einem interaktiven Viewer, der dem aktiven Studio-Theme folgt. Auf SCRIPE-Backend/src umfasst der Graph etwa 972 Zeilen, daher kann der Viewer die Zahl der gezeichneten Elemente pro Abschnitt begrenzen.

| Steuerelement | Verhalten |
| --- | --- |
| Generieren | Eingaben: Pfad, Richtung (TB oder LR) und Cluster. Führt den Befehl graph aus und lädt das Ergebnis in den Viewer. |
| Themenbewusster Viewer | Die Farben folgen dem aktiven Studio-Theme, sodass Hell und Dunkel lesbar bleiben. |
| Abschnittsschalter | Blendet jeden Abschnitt des Graphen unabhängig ein oder aus. |
| Elementlimit pro Abschnitt | Wählen Sie 100, 250, 500 oder 1000 Elemente pro Abschnitt, damit große Graphen flüssig bleiben. |
| Zoom, Verschieben, Einpassen, Vollbild | Navigieren Sie große Graphen mit Zoom, Verschieben, Einpassen-Schaltfläche und Vollbildmodus. |
| Downloads | SVG, PNG, Mermaid (auf das Angezeigte gefiltert), die vollständige .mmd, DOT und eine Kopieren-Schaltfläche. |

## Tab Baselines

Der Tab Baselines ist die visuelle Oberfläche für baseline, baselines und compare. Baselines liegen in .scripe/astraflow/baselines.

| Steuerelement | Verhalten |
| --- | --- |
| Speichern | Speichert eine neue Baseline aus dem aktuellen Code unter einem gewählten Namen (Buchstaben, Ziffern, Punkt, Bindestrich, Unterstrich; max. 64). |
| Liste | Zeigt jede gespeicherte Baseline. |
| JSON herunterladen | Lädt den gespeicherten Baseline-Report als JSON-Datei herunter. |
| Jetzt vergleichen | Erzeugt einen Report des aktuellen Codes und vergleicht ihn mit der gewählten Baseline; aufgelistet wird, was hinzukam und was entfernt wurde. |

> [!NOTE]
> **Speichern**
> 
> Da Element-IDs Zeilennummern enthalten, kann eine einzelne eingefügte Zeile als ein entfernter und ein hinzugefügter Eintrag erscheinen. Speichern Sie nach größeren Änderungen eine neue Baseline.

## Tab Doctor

Der Tab Doctor führt dieselben Prüfungen wie scripe astraflow doctor aus und listet jede als pass, warn oder fail. Wo eine automatische Reparatur existiert, bietet die Prüfung Run fix an.

| Steuerelement | Verhalten |
| --- | --- |
| Durchgeführte Prüfungen | .NET SDK; CLI installiert und synchron; Gleichlauf der Paketfamilie; zentrale Paketverwaltung ohne hartcodierte Versionen; Generator-Isolation (PrivateAssets=all); Alt-Referenzen auf MediatR/AutoMapper. |

In diesem Repository bestehen alle Prüfungen bis auf eine Warnung: 1 file(s) still reference MediatR or AutoMapper.

## Engine-API

Die Studio-Seite spricht mit der Studio-Engine über authentifizierte Endpunkte unter /api. Sie kapseln dieselbe CLI-Funktionalität und lassen sich daher auch skripten.

| Methode | Pfad | Zweck |
| --- | --- | --- |
| GET | /api/astraflow/status | Installierte vs. festgelegte AstraFlow-CLI-Version. |
| GET | /api/astraflow/commands | Katalog der verfügbaren Befehle, aus dem die Formulare gebaut werden. |
| POST | /api/astraflow/install | AstraFlow.Cli installieren. |
| POST | /api/astraflow/update | AstraFlow.Cli aktualisieren. |
| POST | /api/astraflow/uninstall | AstraFlow.Cli deinstallieren. |
| POST | /api/astraflow/run | Befehl ausführen; die Ausgabe wird ins Studio-Terminal gestreamt. |
| POST | /api/astraflow/preview | Die exakte CLI-Zeile ansehen, ohne sie auszuführen. |
| GET | /api/astraflow/doctor | Die Doctor-Prüfungen ausführen. |
| GET | /api/astraflow/baselines | Gespeicherte Baselines auflisten. |
| POST | /api/astraflow/baseline | Eine Baseline speichern. |
| GET | /api/astraflow/baselines/:name | Eine Baseline per Name abrufen (JSON). |
| POST | /api/astraflow/compare | Den aktuellen Code mit einer Baseline vergleichen. |
| POST | /api/astraflow/export | Das Export-Bundle schreiben. |

## Kurztour

### Step 1: Seite öffnen

Wählen Sie in der Studio-Seitenleiste Infrastruktur > AstraFlow (Route /astraflow). Fehlt die CLI, installieren Sie sie über die Workbench.

### Step 2: Report ausführen

Wählen Sie in der Workbench report, belassen Sie den Standardpfad, klicken Sie auf Run und filtern Sie die Abschnittskarten.

### Step 3: Baseline speichern

Öffnen Sie Baselines, nennen Sie sie before-refactor und speichern Sie. Ändern Sie Code und klicken Sie dann auf Compare now.

### Step 4: Graph ansehen

Öffnen Sie Graph, wählen Sie Richtung und Cluster, generieren Sie und senken Sie das Abschnittslimit, wenn die Ansicht überladen ist.

> [!NOTE]
> **Gleiche Ergebnisse wie im Terminal**
> 
> Studio fügt keine eigene Analyse hinzu. Einschränkungen wie Zeilennummern in IDs, der Text-Token-Scan und der etwa 25 Sekunden dauernde Scan auf SCRIPE-Backend/src gelten hier genau wie auf der Seite AstraFlow CLI beschrieben.

---

## See Also

- [AstraFlow CLI](../../technical-docs/24-dev-tools/dt-cli/dt-cli-astraflow)
- [Overview Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Engine Api Dokumentation](../../technical-docs/24-dev-tools/dt-studio/dt-studio-internals)

