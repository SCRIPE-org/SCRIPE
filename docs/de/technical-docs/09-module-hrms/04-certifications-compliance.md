# Zertifizierungs- & Compliance-Tracking

Trainerlizenzen, Erste-Hilfe-Nachweise, polizeiliche Führungszeugnisse und Verfallswarnsysteme.

Das Zertifizierungs-Tracking stellt sicher, dass alle im Dienst befindlichen Trainer über gültige Lizenzen verfügen.

> [!WARNING]
> **Kontinuierliche Sicherheits-Compliance**
> 
> Automatisierte Benachrichtigungen warnen Manager 60, 30 und 7 Tage vor Ablauf von Lizenzen.

## Nachweis-Verifizierungs-Pipeline

Dokumenten-Upload, administrative Prüfung und Validierung über externe Register.

## Automatische Ablaufwarnungen

Geplante Benachrichtigungen und automatische Planungssperren, die abgelaufene Trainer von Dienstplänen ausschließen.

## Zertifizierungs-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/certifications` | Mitarbeiterzertifikate mit Ablaufstatus auflisten | Bearer JWT | `hrms.certifications.view` |
| `POST` | `/api/v1/hrms/certifications` | Neues Zertifikat mit Verifizierungsnachweis erfassen | Bearer JWT | `hrms.certifications.manage` |

---

## See Also

- [HRMS-Modul](../../technical-docs/09-module-hrms)
- [Personalverzeichnis & Kompetenzrahmen](../../technical-docs/09-module-hrms)

