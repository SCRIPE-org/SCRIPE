# Kryptografische Schlüsselverwaltung & Umschlagverschlüsselung

Mandantenfähige Umschlagverschlüsselung auf Unternehmensniveau, Plattform-Root-Keyring-Rotation, kryptografische AAD-Bindung und unterbrechungsfreie Datenbank-Migration.

Beim Speichern vertraulicher oder geheimer benutzerdefinierter Felder — wie Steuernummern, biometrischen Tokens, Bankverbindungen oder Sicherheitsfreigaben — wendet SCRIPE hardwarenahe Umschlagverschlüsselung an. Jeder Wert wird mit AES-256-GCM und mandanteneigenen kryptografischen Schlüsseln geschützt, die über HKDF-SHA256 aus dem aktiven Plattform-Root-Schlüsselbund abgeleitet werden. Geheimtext kann weder gefälscht noch unter einem anderen Mandanten oder einer anderen Entität entschlüsselt werden und lässt sich über Schlüsselrotationen hinweg ohne Ausfallzeiten sicher neu verschlüsseln.

> [!TIP]
> **Zero-Trust-Sicherheitsmodell für Unternehmen**
> 
> Die Verschlüsselung ist keine oberflächliche Datenbank-Verschleierung: Der Geheimtext ist über Additional Authenticated Data (AAD) von AES-GCM mathematisch an seinen Mandanten, seine Entität und seine Felddefinition gebunden. Manipuliert ein Angreifer ein einziges Byte oder kopiert den Geheimtext in einen anderen Datensatz, schlägt die Authentifizierung sofort fehl.

## Zentrale kryptografische Architektur

Das Verschlüsselungssubsystem ist über fünf ausfallsichere Sicherheitsschichten aufgebaut:

### key Multi-Versions-Root-Schlüsselbund

Aktiver Plattformschlüssel für neue Schreibvorgänge neben einem Katalog beibehaltener historischer Schlüssel für nahtlose Lesezugriffe ohne Ausfallzeit.

### shield Mandanten-HKDF-Ableitung

Mandantenisolierte Geheimschlüssel, deterministisch abgeleitet über HKDF-SHA256 mit Mandantencode-Salt und Anwendungskontext-Tags.

### layers Binärer Magic Frame v2

Kompakter Binär-Header zur Codierung von Version, Plattform-Schlüssel-ID, Mandanten-Schlüsselversion, 96-Bit-Nonce und 128-Bit-Authentifizierungs-Tag.

### lock Kryptografische AAD-Bindung

Geheimtext ist mathematisch an TenantId, EntityId und FieldDefinitionId gebunden, was entitätsübergreifende Injection-Angriffe verhindert.

### refresh Live-DB-Migration ohne Tabellensperren

Hintergrund-Worker durchläuft Datensätze in cursorbasierten Batches zur Neuverschlüsselung unter aktuellen Schlüsseln ohne Tabellensperren.

### terminal Einheitliche CLI- & Studio-Operationen

Vollständige operative Steuerung über `scripe crypto` und das visuelle Entwickler-Dashboard in SCRIPE Studio.

## Duale geteilte Schlüsselableitung (Dual-Envelope)

SCRIPE erzwingt eine kryptografische Zero-Knowledge-Trennung zwischen Plattformbetreibern und Mandantendaten über eine geteilte Schlüsselhierarchie:

| Schlüsselkomponente | Speicherung & Verwahrung | Kryptografische Verantwortung |
| --- | --- | --- |
| Plattform-Haupt-KEK | Host-Umgebung / KMS (`.env`) | Root Key Encryption Key (KEK). Verschlüsselt Mandantengeheimnisse im Ruhezustand. Plattformbetreiber können Mandantendaten ohne das Mandantengeheimnis nicht entschlüsseln. |
| Kryptografisches Mandantengeheimnis | Mandantendatenbank (`EncryptedTenantSecret`) | Eindeutiges 256-Bit-CSPRNG-Geheimnis pro Mandant. Gespeichert unter dem aktiven Plattform-KEK. |
| Abgeleiteter Datenverschlüsselungsschlüssel (DEK) | Nur flüchtiger Speicher (HKDF) | Zur Laufzeit via HKDF-SHA256 aus XOR von Plattformschlüssel und Mandantengeheimnis abgeleitet. Wird niemals auf Festplatte gespeichert. |
| Kontextueller AAD-Tag | AES-256-GCM-Umschlag | Bindet den Geheimtext mathematisch an TenantId, EntityId und FieldId, um Wiederholungs- und Injektionsangriffe zu verhindern. |

> [!NOTE]
> **Reibungslose automatische Bereitstellung**
> 
> Bei Erstellung eines neuen Mandanten initialisiert `ITenantCryptographicProvisioner` automatisch ein 256-Bit-Geheimnis, geschützt durch den aktiven Plattform-KEK. Mandanten können sofort vertrauliche benutzerdefinierte Felder nutzen.

## Spezifikation des binären Magic Frame v2

Verschlüsselte Werte werden als kompakte Base64-codierte Binärframes persistiert, die der v2-Spezifikation entsprechen:

| Byte-Offset | Header-Feld | Länge | Kryptografischer Zweck |
| --- | --- | --- | --- |
| Byte 0 | Version Header | 1 Byte | Magic-Frame-Versionsbyte (0x02 für authentifizierte v2-Frames). |
| Bytes 1–4 | Platform Key ID | 4 Bytes (UInt32BE) | Big-Endian-32-Bit-Ganzzahl zur Identifikation des Plattform-Root-Schlüssels im Schlüsselbund. |
| Bytes 5–6 | Tenant Key Version | 2 Bytes (UInt16BE) | Big-Endian-16-Bit-Ganzzahl zur Identifikation der Schlüsselrotationsversion des Mandanten. |
| Bytes 7–18 | AES Initialization Vector (Nonce) | 12 Bytes | Kryptografisch sicherer, zufälliger 96-Bit-Initialisierungsvektor, der pro Verschlüsselungsvorgang generiert wird. |
| Bytes 19–34 | AES-GCM Authentication Tag | 16 Bytes | 128-Bit-GCM-Authentifizierungs-Tag zur Verifikation der Integrität von Geheimtext und AAD. |
| Bytes 35+ | Encrypted Ciphertext Payload | Variable | Mit AES-256-GCM verschlüsselte Nutzlast des Feldwerts. |

> [!NOTE]
> **Zusätzliche authentifizierte Daten (AAD)**
> 
> Während der Ver- und Entschlüsselung übergibt die Engine `tenantId:entityId:fieldDefinitionId` als Additional Authenticated Data (AAD) an die GCM-Chiffre. Dies garantiert, dass eine verschlüsselte Steuernummer von Unternehmen A weder von einem Administrator in die Datensätze von Unternehmen B kopiert noch in ein anderes Feld desselben Datensatzes verschoben werden kann.

## Schlüssellebenszyklus & Hard-Gating

Schlüsseloperationen für Mandanten folgen einem strengen, auditierbaren Lebenszyklus zum Schutz vor unverschlüsselten Datenlecks:

### Step 1: 1. Obligatorisches Initialisierungs-Gate

Administratoren können benutzerdefinierte Felder erst dann als 'Confidential' oder 'Secret' deklarieren, wenn der kryptografische Schlüssel des Mandanten initialisiert wurde. Der API-Validator erzwingt dies serverseitig.

### Step 2: 2. Unterbrechungsfreie Schlüsselrotation

Die Rotation eines Schlüssels erstellt Version N+1 für neue Schreibvorgänge, während Version N im Schlüsselbund aktiv bleibt. Historische Datensätze bleiben sofort lesbar.

### Step 3: 3. Nicht-blockierende Datenbank-Neuverschlüsselung

Ein asynchroner Hintergrund-Worker (`TenantKeyRewrapJob`) scannt Datensätze in cursorbasierten Batches, entschlüsselt mit historischen Schlüsseln und verschlüsselt mit der aktiven Version N+1 neu.

### Step 4: 4. Kryptografisches Audit-Protokoll

Jede Schlüsselerstellung, Rotation, Sperrung und jede einzelne Feldwert-Offenlegung wird unveränderlich mit Akteur-Identität, IP-Adresse und Zeitstempel protokolliert.

## Live-Datenbank-Migrationsengine

Große Unternehmensdatenbestände erfordern eine Schlüsselmigration ohne Systemausfallzeiten oder Tabellensperren:

| Betriebsstrategie | Engine-Implementierung |
| --- | --- |
| Keine Tabellensperren | Verwendet cursorbasierte Paginierung und optimistische Nebenläufigkeit (`RowVersion`), um Zeilen ohne exklusive Tabellensperren zu aktualisieren. |
| Konfigurierbare Cursor-Batches | Verarbeitet 500 Datensätze pro Schleifendurchlauf und drosselt die Ausführung, um I/O-Engpässe auf Produktionsdatenbanken zu vermeiden. |
| Absturzsicher & idempotent | Wird der Prozess neu gestartet, setzt der Cursor beim letzten bestätigten Offset fort. Bereits migrierte Datensätze werden sicher übersprungen. |
| Echtzeit-Metriken & Fortschritt | Meldet verarbeitete Datensätze, Fehlerrate, Durchsatz und Fortschrittsprozentsatz an das Studio-Dashboard und Administrationsportal. |
| Plattformweites Cluster-Rewrap | SuperAdmin-Migration, die alle Mandantengeheimnisse unter dem neuen Plattformschlüssel neu verpackt und Datensätze ohne Ausfallzeit migriert. |

## Verwaltungsschnittstellen

Betreiber und Entwickler verfügen über drei komplementäre Schnittstellen zur Verwaltung der Verschlüsselung:

- Mandanten-Sicherheitsportal: Web-UI unter `/custom-fields/security` für Self-Service-Rotation und Migrationsüberwachung.
- SCRIPE CLI: Vollständige Terminal-Tools über `scripe crypto status`, `rotate`, `rewrap`, `verify` und `revoke`.
- SCRIPE Studio: Visuelles interaktives Dashboard unter `/crypto` mit Schlüsselbund-Tabellen und Live-Fortschrittsanzeige.

---

## See Also

- [Sicherheit auf Feldebene](../../technical-docs/15-module-custom-fields)
- [Modul für benutzerdefinierte Felder](../../technical-docs/15-module-custom-fields)
- [Rollen & Berechtigungen (RBAC)](../../technical-docs/03-module-identity)

