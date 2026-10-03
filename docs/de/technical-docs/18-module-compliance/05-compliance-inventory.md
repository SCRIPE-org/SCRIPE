# Dateninventar

Ein Register aller verarbeiteten personenbezogenen Datenkategorien — erforderlich für GDPR Artikel 30 (RoPA).

Das Dateninventar ist ein strukturiertes Register. Gemäß Artikel 30 DSGVO müssen Verantwortliche ein Verzeichnis von Verarbeitungstätigkeiten (RoPA) führen.

> [!NOTE]
> **Verarbeitungsverzeichnis (RoPA)**
> 
> Zentrales Verzeichnis aller Kategorien personenbezogener Daten gemäß Art. 30 DSGVO.

## Daten-Erkennungs- & Mapping-Ablauf

Automatisierte Workflows zur Erfassung schutzbedürftiger Felder, Sensibilitätsstufen und Datentransfers.

```mermaid
graph TD
    module_seed(["Modul-Initialisierung"])
    %% module_seed: Vorkonfigurierte Bestandsdatenschemata, die bei der Modulinstallation geladen werden.
    discover(["Automatische Erkennung"])
    %% discover: Scannt Datenbankkataloge und Metadaten zur Erkennung personenbezogener Datenfelder.
    matching{{"Musterabgleich"}}
    %% matching: Wendet heuristische und Regex-Klassifikatoren auf bekannte PII-Muster an.
    classify(["Klassifizierung"])
    %% classify: Kennzeichnet identifizierte Felder mit Sensibilitätsstufen und Kategorien.
    legal_basis(["Rechtsgrundlage"])
    %% legal_basis: Weist rechtmäßige Verarbeitungsgründe zu (Art. 6 DSGVO Einwilligung, Vertrag, Pflicht).
    policy_link{{"Richtlinienverknüpfung"}}
    %% policy_link: Verknüpft Bestandsfelder mit geltenden Aufbewahrungs- und Löschfristen.
    ropa(["VVT-Erstellung"])
    %% ropa: Erstellt die Dokumentation des Verzeichnisses von Verarbeitungstätigkeiten nach Art. 30.
    export(["Export & Prüfung"])
    %% export: Erzeugt manipulationssichere Audit-Pakete und Compliance-Berichte.
    module_seed -->|"Initialisierung zu Erkennung"| discover
    discover -->|"Erkennung zu Abgleich"| matching
    matching -->|"Abgleich zu Klassifizierung"| classify
    classify -->|"Klassifizierung zu Rechtsgrundlage"| legal_basis
    legal_basis -->|"Rechtsgrundlage zu Aufbewahrung"| policy_link
    policy_link -->|"Verknüpfung zu VVT-Erstellung"| ropa
    ropa -->|"VVT zu Prüfexport"| export
```

## Sensibilitäts-Klassifizierung

Einstufung in Öffentlich, Intern, Vertraulich und Streng Geheim zur Durchsetzung adäquater Verschlüsselung.

| Sensibilitätsstufe | Beschreibung | Typische Datenfelder |
| --- | --- | --- |
| Public | Öffentlich zugängliche Geschäftsdaten ohne Datenschutzrisiko. | Unternehmensname, öffentliche E-Mail, Firmentelefon, Anschrift. |
| Internal | Betriebsdaten für autorisierte Mitarbeiter ohne erhöhtes Datenschutzrisiko. | Interne Benutzer-ID, Mitarbeiterausweis, Teamcode, Systemmetadaten. |
| Confidential | Personenbezogene Daten (PII), die strenge Zugriffskontrollen und Rechtsgrundlagen erfordern. | Private E-Mail, Mobilnummer, Wohnadresse, Gerätekennungen, IP-Adressen. |
| Restricted | Besondere Datenkategorien mit erhöhten gesetzlichen Schutzanforderungen. | Personalausweisnummer, Passwörter, Finanzdaten, biometrische Signaturen. |

## Metadaten-Schema des Verzeichnisses

Datenkatalog mit Feldnamen, Speicherorten, Rechtsgrundlagen und Löschfristen.

<!-- DataInventoryItem.cs -->
```csharp
public class DataInventoryItem : AuditableEntity<Guid>
{
    public Guid? TenantId { get; set; }

    [Required, MaxLength(100)]
    public string ModuleName { get; set; } = null!;

    [Required, MaxLength(200)]
    public string EntityName { get; set; } = null!;

    [Required, MaxLength(200)]
    public string FieldName { get; set; } = null!;

    [MaxLength(1000)]
    public string? Description { get; set; }

    [MaxLength(2000)]
    public string? Note { get; set; }

    [MaxLength(100)]
    public string DataCategory { get; set; } = "Identity";

    public bool IsAnonymizedOnErasure { get; set; } = true;

    public bool IsIncludedInExport { get; set; } = true;

    [MaxLength(100)]
    public string LegalBasis { get; set; } = "contract";

    public new bool IsActive { get; set; } = true;
}
```

## Verzeichnis-Entitäten

| Feldname | Datentyp | Ein Register aller verarbeiteten personenbezogenen Datenkategorien — erforderlich für GDPR Artikel 30 (RoPA). |
| --- | --- | --- |
| TenantId | Guid? | Eindeutige Kennung des Mandanten, dem der Bestandseintrag gehört. |
| ModuleName | String | Quellmodul oder Bounded Context, in dem das Feld gespeichert ist. |
| EntityName | String | Domänenentität oder relationale Tabelle mit den personenbezogenen Daten. |
| FieldName | String | Datenbankspalte oder Eigenschaft, die personenbezogene Daten speichert. |
| Description | String? | Funktionale Beschreibung des Feldzwecks und der Notwendigkeit. |
| Note | String? | Regulatorische Hinweise, gesetzliche Fundstellen oder Anmerkungen des Prüfteams. |
| DataCategory | String | Übergeordnete Klassifizierung (z. B. Identität, Finanzen, Kommunikation). |
| IsAnonymizedOnErasure | Boolean | Gibt an, ob das Feld bei Ausführung einer DSR-Löschung anonymisiert wird. |
| IsIncludedInExport | Boolean | Gibt an, ob das Feld in Art. 15 Datenübertragbarkeits-Pakete aufgenommen wird. |
| LegalBasis | String | Rechtmäßige Verarbeitungsgrundlage gemäß Art. 6 DSGVO. |
| IsActive | Boolean | Gibt an, ob die Inventardefinition aktiv in Prüfungen überwacht wird. |

## API Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/data-inventory` | Paginierte Liste von Datenbestandseinträgen mit Filteroptionen abrufen. | AdminOnly | `compliance_data_inventory.view` |
| `POST` | `/api/v1/compliance/data-inventory` | Neues Feld für personenbezogene Daten im Mandanteninventar registrieren. | AdminOnly | `compliance_data_inventory.manage` |
| `PUT` | `/api/v1/compliance/data-inventory/{id}` | Metadaten, Sensibilität oder Rechtsgrundlage eines Eintrags aktualisieren. | AdminOnly | `compliance_data_inventory.manage` |

---

## See Also

- [Compliance-Modul](../../technical-docs/18-module-compliance)

