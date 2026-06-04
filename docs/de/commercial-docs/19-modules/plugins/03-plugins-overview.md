# Plugin-System

Erweiterbarkeit auf Unternehmensebene — installieren Sie zertifizierte interne Plugins oder isolierte Marketplace-Plugins mit vollständigem Lebenszyklusmanagement.

Das Plugin-System von SCRIPE bietet Ihnen unendliche Erweiterbarkeit, ohne die Sicherheit zu gefährden. Plattformteams können zertifizierte Tier-1-Plugins veröffentlichen, die prozessintern mit vollem Infrastrukturzugriff ausgeführt werden. Drittanbieter können Tier-2-Plugins veröffentlichen, die in einer sicheren Sandbox ausgeführt werden — isoliert von Ihren Kerndaten, ratenbegrenzt und geprüft.

## Geschäftswert

### puzzle Unendliche Erweiterbarkeit

Erweitern Sie SCRIPE um beliebige Funktionen — CRM-Integrationen, KI-Assistenten, Analyse-Dashboards — ohne die Haupt-Codebasis zu forken.

### shield-check Sichere Sandbox

Tier-2-Plugins sind in einem REST-Gateway isoliert. Sie können nicht auf Ihre Datenbank, interne Dienste oder andere Mandanten zugreifen.

### store Marktplatz-ready

Integrierter Plugin-Katalog, Installations-/Deinstallations-Lebenszyklus und Einwilligungs-Workflow bereit für einen kommerziellen Marktplatz.

### zap Schnelle Integration

Plugins können Navigationselemente, Einstellungs-UIs und Backend-Dienste ohne Änderungen an der Host-Anwendung einfügen.

### bar-chart Volle Prüfbarkeit

Jeder API-Aufruf eines Tier-2-Plugins wird mit Endpunkt, Dauer, Statuscode und Zeitstempel protokolliert.

### globe RTL- & i18n-ready

Das Plugin-SDK übergibt automatisch die Sprachrichtung des Hosts (LTR/RTL) und die Akzentfarbe an alle Plugin-Iframes.

## Tier 1 vs. Tier 2

Wählen Sie die richtige Stufe für jeden Anwendungsfall. Stufe 1 für Ihre eigenen zertifizierten Plugins; Stufe 2 für Marketplace-Integrationen von Drittanbietern.

| Tier 1 — Zertifiziert | Tier 2 — Marktplatz |
| --- | --- |
| ✅ In-Process — kein Netzwerk-Overhead | ✅ Isoliert — kein Zugriff auf Host-Interna |
| ✅ Voller Zugriff auf DI, Datenbank und Events | ✅ Ratenbegrenzt (60 Anfr./Min. pro Installation) |
| ✅ Module Federation Frontend (gemeinsames React-Bundle) | ✅ Iframe-Frontend mit postMessage SDK |
| ✅ IPluginStartup-Vertrag für saubere Registrierung | ✅ Isolierter Key-Value-Datenspeicher pro Installation |

## Wer profitiert

Das Plugin-System schafft Wert für jeden Beteiligten im SCRIPE-Ökosystem.

| Rolle | Vorteil |
| --- | --- |
| Plattform-Betreiber | Erweitern Sie die Plattform, ohne den Kern zu verändern. Veröffentlichen Sie zertifizierte Tier-1-Plugins für Ihr Team. |
| Mandanten-Administrator | Installieren und konfigurieren Sie Marketplace-Plugins in wenigen Minuten. Steuern Sie, welche Plugins für Ihr Team aktiv sind. |
| Drittanbieter | Veröffentlichen Sie Ihr Produkt als Tier-2-Plugin. Erhalten Sie kostenlos Vertrieb, Lebenszyklusmanagement und Webhook-Events. |
| Plattform-Entwickler | Erstellen Sie Plugins mit klaren Verträgen — IPluginStartup für Tier 1, postMessage SDK für Tier 2. Keine undokumentierten Hooks. |

## Sicherheitsarchitektur

Das Plugin-System erzwingt strenge Sicherheitsgrenzen auf allen Ebenen — Origin-Validierung, API-Schlüssel-Hashing, Mandantenisolation und Ratenbegrenzung.

> [!NOTE]
> **Sicherheit standardmäßig**
> 
> Tier-2-Plugins greifen niemals auf Ihre Datenbank zu. Alle API-Schlüssel werden als SHA-256-Hashes gespeichert. Das Iframe-Sandbox-Attribut verhindert Script-Injection. Die Origin-Validierung bei jedem postMessage verhindert Spoofing.

