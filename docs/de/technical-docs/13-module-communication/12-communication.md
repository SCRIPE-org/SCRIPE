# Kommunikationsmodul

Horizontaler Nachrichtenversanddienst — E-Mail, SMS, In-App-Benachrichtigungen, Vorlagen und Lieferprotokoll für alle Module.

Das Kommunikationsmodul besitzt ALLE Nachrichtenversandvorgänge in SCRIPE. Jedes Modul sendet Nachrichten über IMessageDispatcher, niemals direkt über SMTP oder Twilio.

## Architektur

Identity und andere Module rufen IMessageDispatcher in Core.Application auf. Das Kommunikationsmodul implementiert diese Schnittstelle über SendEmailCommandHandler / SendSmsCommandHandler.

## Nachrichtenvorlagen

Vorlagen sind versionierte, mehrkanalige Datensätze (E-Mail/SMS/InApp/Push). Jede Vorlage hat einen Entwurf → veröffentlicht-Lebenszyklus. Templates werden mit Scriban gerendert.

## Hintergrundjobs

MessageRetryJob versucht alle 5 Minuten eine erneute Zustellung. CommunicationSoftDeleteCleanupJob läuft täglich um 3 Uhr morgens.

## Berechtigungen

communication.templates.view/create/update/delete | communication.send.email/sms/notification/bulk | communication.logs.view

---

## See Also

- [Hintergrundjobs (Background Jobs)](../../technical-docs/23-infrastructure)
- [Outbox-Muster](../../technical-docs/23-infrastructure)
- [modules/identity](../../modules/identity)

