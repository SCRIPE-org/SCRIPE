# Deduplizierungs- & Bereinigungs-Engine

Phonetischer Fuzzy-Abgleich, Konfidenzbewertung und sichere Datensatzfusion.

Die Deduplizierungs-Engine identifiziert doppelte Kundendatensätze aus Online-Buchungen, Walk-ins und App-Anmeldungen.

> [!WARNING]
> **Zerstörungsfreie Datensatzfusion**
> 
> Die Fusion leitet alle Buchungen, Zahlungen und Verläufe auf den verbleibenden Datensatz um und archiviert das Duplikat.

## Fuzzy-Match-Scoring-Algorithmus

Mehrfaktorbewertung aus Levenshtein-Distanz, Telefonnormalisierung, E-Mail-Hashing und Geburtsdatum.

## Workflow zur Konfliktlösung bei Fusionen

Schrittweise Abstimmungsmaske zur Überprüfung widersprüchlicher Felder und Auswahl der Bestandsdaten.

## Deduplizierungs-APIs

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/merge-candidates` | Verdächtige Duplikatpaare abfragen | Bearer JWT | `parties.merge.view` |
| `POST` | `/api/v1/party-kernel/merge-candidates/{id}/merge` | Duplikat in den Bestandsdatensatz überführen | Bearer JWT | `parties.merge.execute` |

---

## See Also

- [Party-Kernel-Modul](../../technical-docs/10-module-party-kernel)
- [Polymorphes Parteimodell & Kontaktverwaltung](../../technical-docs/10-module-party-kernel)

