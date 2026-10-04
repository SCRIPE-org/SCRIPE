# Papierkorb

Systemweiter Soft-Delete-Manager mit automatisierten permanenten Bereinigungszeitplänen.

Auditable-Entity-Soft-Delete-Auflösungs-Engine zur Verwaltung von Ressourcenisolation, Wiederherstellungsrouten und Cron-geplanten Datenbankbereinigungszyklen.

## Soft-Delete & Wiederherstellungs-Engine

Der Ökosystem-Papierkorb verwaltet vorläufig gelöschte Entitäten über alle aktiven Module hinweg. Durch die Nutzung der Attribute IsDeleted und DeletedAt der AuditableEntity-Basisklasse erzwingt er globale Abfragefilter und plant permanente Bereinigungsaufträge nach 30 Tagen.

---

## See Also

- [Audit-Protokolle](../../technical-docs/17-module-analytics)
- [Berechtigungsübersicht](../../technical-docs/08-module-entitlements)

