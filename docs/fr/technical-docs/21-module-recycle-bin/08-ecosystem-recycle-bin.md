# Corbeille

Gestionnaire de suppression réversible à l'échelle du système avec calendriers de nettoyage permanent automatisés.

Moteur de résolution de suppression réversible pour entités auditables gérant l'isolation des ressources, les routes de récupération et les cycles de purge planifiés par cron.

## Moteur de Suppression Réversible et Restauration

La Corbeille de l'Écosystème gère les entités supprimées de manière réversible sur tous les modules actifs. En s'appuyant sur les attributs IsDeleted et DeletedAt de la classe de base AuditableEntity, elle applique des filtres de requête globaux et planifie des nettoyages permanents après 30 jours.

---

## See Also

- [Journaux d'Audit](../../technical-docs/17-module-analytics)
- [Aperçu des Droits (Entitlements)](../../technical-docs/08-module-entitlements)

