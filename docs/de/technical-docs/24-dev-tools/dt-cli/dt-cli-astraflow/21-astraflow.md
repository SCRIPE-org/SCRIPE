# AstraFlow CLI

AstraFlow.Cli über scripe astraflow installieren, aufrufen und automatisieren: inspect, validate, report, diff, graph, scan, Baselines, CI-Vergleichs-Gate, Export-Bundle und Doctor.

AstraFlow liefert ein dotnet-Tool, AstraFlow.Cli (Befehl astraflow, Version 2.3.0), das den Code statisch auf AstraFlow-Handler, Benachrichtigungen, Mapping-Regeln und Projektionen untersucht. SCRIPE kapselt es als scripe astraflow: Die Tool-Version bleibt an das Backend gebunden, jeder Befehl nutzt standardmäßig SCRIPE-Backend, und Ergebnisse lassen sich speichern, vergleichen und exportieren.

Es gibt drei Befehlsfamilien: Lebenszyklus (install, update, uninstall, status, versions), Passthrough (inspect, validate, report, diff, graph, scan, run) und SCRIPE-Workflows (baseline, baselines, compare, export, doctor). Alles ist zusätzlich visuell in SCRIPE Studio auf der Seite AstraFlow verfügbar.

## Befehlsübersicht

| Befehl | Art | Zweck |
| --- | --- | --- |
| scripe astraflow install | Lebenszyklus | Installiert AstraFlow.Cli als globales dotnet-Tool. Ohne --tool-version wird die in SCRIPE-Backend/Directory.Packages.props festgelegte Version installiert. |
| scripe astraflow update | Lebenszyklus | Aktualisiert AstraFlow.Cli auf die festgelegte Version oder auf die mit --tool-version angegebene. |
| scripe astraflow uninstall | Lebenszyklus | Deinstalliert das dotnet-Tool AstraFlow.Cli. |
| scripe astraflow status | Lebenszyklus | Zeigt die installierte AstraFlow-CLI-Version neben der festgelegten Version. |
| scripe astraflow versions | Lebenszyklus | Listet die festgelegten Versionen der AstraFlow-Paketfamilie auf. |
| scripe astraflow inspect | Passthrough | Untersucht Handler, Benachrichtigungen, Mappings oder Projektionen. Übergeben Sie eine der vier Arten und/oder einen Pfad; ohne Art werden alle Abschnitte ausgegeben. |
| scripe astraflow validate | Passthrough | Validiert AstraFlow-Registrierungen und Mapping-Pläne. Der Exit-Code ist nur dann 1, wenn der Pfad fehlt oder ein .json-Ziel kein gültiges JSON ist. |
| scripe astraflow report | Passthrough | Erzeugt den vollständigen AstraFlow-Report: Handler, Benachrichtigungen, Mappings, Projektionen und Findings. |
| scripe astraflow diff | Passthrough | Vergleicht zwei JSON-Reports anhand ihrer section:id-Mengen und listet Hinzugefügtes und Entferntes auf. |
| scripe astraflow graph | Passthrough | Exportiert den Handler- und Mapping-Graphen als Mermaid (Standard) oder DOT. |
| scripe astraflow scan | Passthrough | Durchsucht .cs- und .csproj-Dateien nach MediatR- und AutoMapper-Verwendung, die zu AstraFlow migriert werden kann. |
| scripe astraflow run | Passthrough | Führt einen beliebigen rohen AstraFlow-CLI-Befehl aus. Alles nach -- wird unverändert an astraflow weitergereicht. |
| scripe astraflow baseline | Workflow | Erzeugt einen JSON-Report und speichert ihn als benannte Baseline in .scripe/astraflow/baselines/<name>.json. |
| scripe astraflow baselines | Workflow | Listet die gespeicherten Baselines auf. |
| scripe astraflow compare | Workflow | Erzeugt einen frischen Report und vergleicht ihn mit einer gespeicherten Baseline. Mit --fail-on-change wird daraus ein CI-Gate, das bei jeder Ergänzung oder Entfernung mit 1 endet. |
| scripe astraflow export | Workflow | Schreibt alle Report-Formate (json, md, sarif, txt), beide Graph-Formate (mmd, dot), scan.json und validate.json in einen Ordner, standardmäßig reports/astraflow/<timestamp>. |
| scripe astraflow doctor | Workflow | Prüft das .NET SDK, ob die CLI installiert und synchron ist, den Gleichlauf der Paketfamilie, zentrale Paketverwaltung ohne hartcodierte Versionen, Generator-Isolation (PrivateAssets=all) und Alt-Referenzen auf MediatR/AutoMapper. |

## Lebenszyklus-Befehle

### scripe astraflow install

Installiert AstraFlow.Cli als globales dotnet-Tool. Ohne --tool-version wird die in SCRIPE-Backend/Directory.Packages.props festgelegte Version installiert.

<!-- Syntax & Example -->
```bash
$ scripe astraflow install [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow install --dry-run
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | Installiert bzw. aktualisiert auf genau diese Version statt auf die festgelegte. |
| --dry-run | boolean | false | Gibt den zugrunde liegenden Befehl aus, statt ihn auszuführen. |

### scripe astraflow update

Aktualisiert AstraFlow.Cli auf die festgelegte Version oder auf die mit --tool-version angegebene.

<!-- Syntax & Example -->
```bash
$ scripe astraflow update [--tool-version <v>] [--dry-run]

# Example:
$ scripe astraflow update --tool-version 2.4.7
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| --tool-version <v> | string | pinned | Installiert bzw. aktualisiert auf genau diese Version statt auf die festgelegte. |
| --dry-run | boolean | false | Gibt den zugrunde liegenden Befehl aus, statt ihn auszuführen. |

### scripe astraflow uninstall

Deinstalliert das dotnet-Tool AstraFlow.Cli.

<!-- Syntax & Example -->
```bash
$ scripe astraflow uninstall [--dry-run]

# Example:
$ scripe astraflow uninstall --dry-run
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| --dry-run | boolean | false | Gibt den zugrunde liegenden Befehl aus, statt ihn auszuführen. |

### scripe astraflow status

Zeigt die installierte AstraFlow-CLI-Version neben der festgelegten Version.

<!-- Syntax & Example -->
```bash
$ scripe astraflow status [--json]

# Example:
$ scripe astraflow status --json
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| --json | boolean | false | Gibt maschinenlesbares JSON aus. |

### scripe astraflow versions

Listet die festgelegten Versionen der AstraFlow-Paketfamilie auf.

<!-- Syntax & Example -->
```bash
$ scripe astraflow versions [--json]

# Example:
$ scripe astraflow versions --json
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| --json | boolean | false | Gibt maschinenlesbares JSON aus. |

## Analysebefehle (Passthrough)

### scripe astraflow inspect

Untersucht Handler, Benachrichtigungen, Mappings oder Projektionen. Übergeben Sie eine der vier Arten und/oder einen Pfad; ohne Art werden alle Abschnitte ausgegeben.

<!-- Syntax & Example -->
```bash
$ scripe astraflow inspect [handlers|notifications|mappings|projections] [path] [--detail] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow inspect handlers --detail -o markdown --out handlers.md
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| [target...] | string | SCRIPE-Backend | handlers, notifications, mappings oder projections, optional gefolgt von einem Pfad. |
| --detail | boolean | false | Nimmt Detailzeilen in die Inspektionsausgabe auf. |
| -o, --output <fmt> | enum | json | Ausgabeformat: json, markdown, sarif oder text. AstraFlow-Standard: json. |
| --out <file> | path | - | Speichert die Ausgabe in dieser Datei. |
| --dry-run | boolean | false | Gibt den zugrunde liegenden Befehl aus, statt ihn auszuführen. |

### scripe astraflow validate

Validiert AstraFlow-Registrierungen und Mapping-Pläne. Der Exit-Code ist nur dann 1, wenn der Pfad fehlt oder ein .json-Ziel kein gültiges JSON ist.

<!-- Syntax & Example -->
```bash
$ scripe astraflow validate [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow validate -o sarif --out validate.sarif
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Zu analysierender Ordner oder Datei. Standard: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Ausgabeformat: json, markdown, sarif oder text. AstraFlow-Standard: json. |
| --out <file> | path | - | Speichert die Ausgabe in dieser Datei. |
| --dry-run | boolean | false | Gibt den zugrunde liegenden Befehl aus, statt ihn auszuführen. |

### scripe astraflow report

Erzeugt den vollständigen AstraFlow-Report: Handler, Benachrichtigungen, Mappings, Projektionen und Findings.

<!-- Syntax & Example -->
```bash
$ scripe astraflow report [path] [-o json|markdown|sarif|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow report -o json --out report.json
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Zu analysierender Ordner oder Datei. Standard: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Ausgabeformat: json, markdown, sarif oder text. AstraFlow-Standard: json. |
| --out <file> | path | - | Speichert die Ausgabe in dieser Datei. |
| --dry-run | boolean | false | Gibt den zugrunde liegenden Befehl aus, statt ihn auszuführen. |

### scripe astraflow diff

Vergleicht zwei JSON-Reports anhand ihrer section:id-Mengen und listet Hinzugefügtes und Entferntes auf.

<!-- Syntax & Example -->
```bash
$ scripe astraflow diff <before.json> <after.json> [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow diff before.json after.json -o markdown
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| <before> | path | - | Früherer JSON-Report (erforderlich). |
| <after> | path | - | Späterer JSON-Report (erforderlich). |
| -o, --output <fmt> | enum | json | Ausgabeformat: json, markdown oder text. AstraFlow-Standard: json. |
| --out <file> | path | - | Speichert die Ausgabe in dieser Datei. |
| --dry-run | boolean | false | Gibt den zugrunde liegenden Befehl aus, statt ihn auszuführen. |

### scripe astraflow graph

Exportiert den Handler- und Mapping-Graphen als Mermaid (Standard) oder DOT.

<!-- Syntax & Example -->
```bash
$ scripe astraflow graph [path] [--format mermaid|dot] [--direction TB|LR] [--cluster] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow graph --format mermaid --direction LR --cluster --out graph.mmd
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Zu analysierender Ordner oder Datei. Standard: SCRIPE-Backend. |
| --format <fmt> | enum | mermaid | Graph-Format: mermaid oder dot. AstraFlow-Standard: mermaid. |
| --direction <dir> | enum | - | Layout-Richtung: TB (oben nach unten) oder LR (links nach rechts). |
| --cluster | boolean | false | Gruppiert Graph-Knoten nach Modul in Cluster. |
| --out <file> | path | - | Speichert die Ausgabe in dieser Datei. |
| --dry-run | boolean | false | Gibt den zugrunde liegenden Befehl aus, statt ihn auszuführen. |

### scripe astraflow scan

Durchsucht .cs- und .csproj-Dateien nach MediatR- und AutoMapper-Verwendung, die zu AstraFlow migriert werden kann.

<!-- Syntax & Example -->
```bash
$ scripe astraflow scan [path] [-o json|markdown|text] [--out <file>] [--dry-run]

# Example:
$ scripe astraflow scan -o markdown --out migration-candidates.md
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| [path...] | path | SCRIPE-Backend | Zu analysierender Ordner oder Datei. Standard: SCRIPE-Backend. |
| -o, --output <fmt> | enum | json | Ausgabeformat: json, markdown oder text. AstraFlow-Standard: json. |
| --out <file> | path | - | Speichert die Ausgabe in dieser Datei. |
| --dry-run | boolean | false | Gibt den zugrunde liegenden Befehl aus, statt ihn auszuführen. |

### scripe astraflow run

Führt einen beliebigen rohen AstraFlow-CLI-Befehl aus. Alles nach -- wird unverändert an astraflow weitergereicht.

<!-- Syntax & Example -->
```bash
$ scripe astraflow run [--dry-run] -- <raw astraflow args>

# Example:
$ scripe astraflow run -- inspect handlers .\SCRIPE-Backend\src --detail
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| <args...> | string[] | - | Rohe Argumente, die an astraflow weitergereicht werden (erforderlich, nach --). |
| --dry-run | boolean | false | Gibt den zugrunde liegenden Befehl aus, statt ihn auszuführen. |

## SCRIPE-Workflow-Befehle

### scripe astraflow baseline

Erzeugt einen JSON-Report und speichert ihn als benannte Baseline in .scripe/astraflow/baselines/<name>.json.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baseline [name] [path] [--json]

# Example:
$ scripe astraflow baseline before-refactor
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| [name] | string | baseline | Baseline-Name. Buchstaben, Ziffern, Punkt, Bindestrich oder Unterstrich (max. 64). Standard: baseline. |
| [path] | path | SCRIPE-Backend | Zu analysierender Ordner oder Datei. Standard: SCRIPE-Backend. |
| --json | boolean | false | Gibt maschinenlesbares JSON aus. |

### scripe astraflow baselines

Listet die gespeicherten Baselines auf.

<!-- Syntax & Example -->
```bash
$ scripe astraflow baselines [--json]

# Example:
$ scripe astraflow baselines --json
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| --json | boolean | false | Gibt maschinenlesbares JSON aus. |

### scripe astraflow compare

Erzeugt einen frischen Report und vergleicht ihn mit einer gespeicherten Baseline. Mit --fail-on-change wird daraus ein CI-Gate, das bei jeder Ergänzung oder Entfernung mit 1 endet.

<!-- Syntax & Example -->
```bash
$ scripe astraflow compare [name] [path] [-o json|markdown|text] [--fail-on-change] [--json]

# Example:
$ scripe astraflow compare before-refactor --fail-on-change
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| [name] | string | baseline | Baseline-Name. Buchstaben, Ziffern, Punkt, Bindestrich oder Unterstrich (max. 64). Standard: baseline. |
| [path] | path | SCRIPE-Backend | Zu analysierender Ordner oder Datei. Standard: SCRIPE-Backend. |
| -o, --output <fmt> | enum | summary | Ausgabeformat: json, markdown oder text. Ohne Angabe wird eine Zusammenfassung ausgegeben. |
| --fail-on-change | boolean | false | Beendet mit 1, wenn gegenüber der Baseline etwas hinzukam oder entfernt wurde (CI-Gate). |
| --json | boolean | false | Gibt maschinenlesbares JSON aus. |

### scripe astraflow export

Schreibt alle Report-Formate (json, md, sarif, txt), beide Graph-Formate (mmd, dot), scan.json und validate.json in einen Ordner, standardmäßig reports/astraflow/<timestamp>.

<!-- Syntax & Example -->
```bash
$ scripe astraflow export [path] [--out <dir>] [--json]

# Example:
$ scripe astraflow export --out reports/astraflow/release-2026-11
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| [path] | path | SCRIPE-Backend | Zu analysierender Ordner oder Datei. Standard: SCRIPE-Backend. |
| --out <dir> | path | reports/astraflow/<timestamp> | Ausgabeordner. Standard: reports/astraflow/<timestamp>. |
| --json | boolean | false | Gibt maschinenlesbares JSON aus. |

### scripe astraflow doctor

Prüft das .NET SDK, ob die CLI installiert und synchron ist, den Gleichlauf der Paketfamilie, zentrale Paketverwaltung ohne hartcodierte Versionen, Generator-Isolation (PrivateAssets=all) und Alt-Referenzen auf MediatR/AutoMapper.

<!-- Syntax & Example -->
```bash
$ scripe astraflow doctor [--json]

# Example:
$ scripe astraflow doctor --json
```

| Parameter / Flag | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| --json | boolean | false | Gibt maschinenlesbares JSON aus. |

## Empfohlener Workflow

Einmal installieren, vor einem Refactoring eine Baseline speichern, Code ändern, vergleichen, um genau zu sehen, welche Handler, Benachrichtigungen, Mappings oder Projektionen hinzukamen oder entfernt wurden, und das vollständige Evidenz-Bundle exportieren.

```mermaid
graph LR
    install(["install"])
    baseline(["baseline"])
    change{{"Code ändern"}}
    compare(["compare"])
    export(["export"])
    install -->|"Festgelegte Version"| baseline
    baseline -->|"Snapshot gespeichert"| change
    change -->|"Hinzugefügt / entfernt"| compare
    compare -->|"Evidenz-Bundle"| export
```

<!-- Workflow -->
```bash
$ scripe astraflow install
$ scripe astraflow baseline before-refactor
# ... change code ...
$ scripe astraflow compare before-refactor
$ scripe astraflow export
```

## Exit-Codes

| Exit-Code | Wann |
| --- | --- |
| 0 | Erfolg. |
| 1 | Jeder Passthrough-Befehl: der Exit-Code von astraflow wird unverändert weitergegeben. |
| 1 | validate: nur wenn der Pfad nicht existiert oder ein .json-Ziel ungültig ist. |
| 1 | compare --fail-on-change: der Report weicht von der Baseline ab. Auch bei ungültigem Baseline-Namen oder fehlender Baseline-Datei. |
| 1 | export: mindestens ein Export-Eintrag ist fehlgeschlagen. |
| 1 | doctor: mindestens eine Prüfung hat den Status fail. Warnungen ändern den Exit-Code nicht. |
| 1 | baseline / compare: ungültiger Baseline-Name oder der zugrunde liegende Report ist fehlgeschlagen. |

## Struktur des JSON-Reports

Jeder JSON-Report der AstraFlow-CLI hat dieselbe Struktur; darauf bauen baseline, compare und die Studio-Ergebnisansicht auf. diff vergleicht die Element-IDs als <section>:<id>-Mengen.

<!-- Report shape -->
```json
{
  "command": "report",
  "timestamp": "<ISO-8601>",
  "path": "<analyzed path>",
  "status": "<status>",
  "sections": [
    { "name": "<section>", "items": [ { "id": "File.cs:42:request-handler", "type": "<type>", "source": "<file>", "detail": "<detail>" } ] }
  ],
  "findings": [
    { "code": "<code>", "severity": "<severity>", "subject": "<subject>", "message": "<message>" }
  ]
}
```

## CI-Rezepte

Zwei gängige Gates: die Pipeline fehlschlagen lassen, wenn sich die Handler-Oberfläche unerwartet ändert, und SARIF veröffentlichen, damit Findings im Code-Scanning erscheinen.

#### Compare gate

<!-- .github/workflows/astraflow.yml -->
```yaml
- name: Install AstraFlow CLI
  run: scripe astraflow install
- name: Fail when handlers / mappings changed
  run: scripe astraflow compare main-baseline --fail-on-change
```

#### SARIF upload

<!-- .github/workflows/astraflow-sarif.yml -->
```yaml
- name: Generate SARIF
  run: scripe astraflow validate -o sarif --out astraflow.sarif
- name: Upload SARIF
  uses: github/codeql-action/upload-sarif@v3
  with:
    sarif_file: astraflow.sarif
```

#### Evidence bundle

<!-- .github/workflows/astraflow-export.yml -->
```yaml
- name: Export AstraFlow evidence
  run: scripe astraflow export --out reports/astraflow/ci
- uses: actions/upload-artifact@v4
  with:
    name: astraflow-evidence
    path: reports/astraflow/ci
```

> [!NOTE]
> **CI-Rezepte**
> 
> Die Baseline-Datei liegt in .scripe/astraflow/baselines/. Committen Sie sie (oder stellen Sie sie als CI-Artefakt wieder her), damit compare etwas zum Vergleichen hat.

## Ausprobieren

**AstraFlow-CLI-Sitzung**

#### Status

```bash
$ scripe astraflow status --json
# Vergleicht das installierte Tool mit der in SCRIPE-Backend/Directory.Packages.props festgelegten Version.
# --json gibt dieselben Daten für Skripte aus.
```

#### Report

```bash
$ scripe astraflow report --out report.json
# Gemessen auf SCRIPE-Backend/src (ca. 6 Sekunden):
#   952 Handler, 5 Benachrichtigungen, 6 Mappings, 3 Projektionen
# Die Ausgabe ist JSON, sofern kein -o angegeben ist; --out speichert sie in eine Datei.
```

#### Compare

```bash
$ scripe astraflow compare before-refactor --fail-on-change
# 1) Erzeugt jetzt einen Report. 2) Vergleicht mit .scripe/astraflow/baselines/before-refactor.json.
# Mit --fail-on-change ist der Exit-Code 1, wenn etwas hinzukam oder entfernt wurde.
# Element-IDs enthalten Zeilennummern: Eine eingefügte Zeile über einem Handler erscheint als entfernt + hinzugefügt.
```

#### Doctor

```bash
$ scripe astraflow doctor
# In diesem Repository bestehen alle Prüfungen bis auf eine Warnung:
#   WARN  1 file(s) still reference MediatR or AutoMapper
# Prüfungen: .NET SDK, CLI installiert und synchron, Gleichlauf der Paketfamilie,
# zentrale Paketverwaltung, Generator-Isolation, Alt-Referenzen auf MediatR/AutoMapper.
```

#### Scan

```bash
$ scripe astraflow scan -o markdown
# Findet MediatR-/AutoMapper-Verwendung in .cs- und .csproj-Dateien.
# Gemessen auf SCRIPE-Backend/src: ca. 25 Sekunden, 1 Migrationskandidat.
```

## Hinweise und Fehlerbehebung

> [!WARNING]
> **Element-IDs enthalten Zeilennummern**
> 
> IDs sehen aus wie File.cs:42:request-handler. Das Einfügen oder Löschen einer Zeile über einem Handler ändert seine ID, daher melden diff und compare ihn als entfernt plus hinzugefügt, obwohl sich der Handler nicht geändert hat. Kleine gepaarte Hinzufügen/Entfernen-Einträge in derselben Datei sind Rauschen; aktualisieren Sie die Baseline nach größeren Änderungen.

> [!WARNING]
> **Die Inspektion ist ein Text-Scan, kein Roslyn**
> 
> Die AstraFlow-CLI sucht nach den Tokens IRequestHandler<, IStreamRequestHandler<, INotificationHandler<, IObjectMappingRule und IProjection<. Es findet keine semantische Analyse statt: dynamisch registrierte Handler, generierter Code oder Tokens in Kommentaren und Strings werden nicht als solche erkannt.

> [!NOTE]
> **Semantik des validate-Exit-Codes**
> 
> validate endet nur dann mit 1, wenn der Zielpfad fehlt oder ein .json-Ziel kein gültiges JSON ist. Findings im Report ändern den Exit-Code nicht; werten Sie daher das findings-Array aus (oder nutzen Sie SARIF), statt sich für ein Qualitäts-Gate auf den Exit-Status zu verlassen.

> [!NOTE]
> **Lange Scans auf dem gesamten Backend**
> 
> Auf SCRIPE-Backend/src dauert ein Report ca. 6 Sekunden, graph ca. 4 Sekunden (972 Zeilen) und scan ca. 25 Sekunden. Beschränken Sie den Pfad beim Iterieren auf einen Modulordner und bevorzugen Sie in CI export oder report gegenüber wiederholten scan-Läufen.

> [!NOTE]
> **Standardpfade unterscheiden sich**
> 
> scripe-astraflow-Befehle verwenden standardmäßig SCRIPE-Backend, das rohe astraflow-Tool (und scripe astraflow run) dagegen das aktuelle Verzeichnis. Übergeben Sie einen expliziten Pfad, wenn Sie run aus einem anderen Arbeitsverzeichnis aufrufen.

> [!TIP]
> **Vorab prüfen**
> 
> Lebenszyklus- und Passthrough-Befehle akzeptieren --dry-run und geben den exakten zugrunde liegenden Befehl aus. Damit kopieren Sie die Zeile in Skripte oder prüfen die Version, die install oder update verwenden würde.

---

## See Also

- [AstraFlow](../../technical-docs/24-dev-tools/dt-studio/dt-studio-astraflow)
- [Arch Intel Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-diagnostics)
- [Quality Check Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-quality)

