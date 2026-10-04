# Module des Champs Personnalisés

Définitions de champs personnalisés configurables par locataire, rattachées à tout type d'entité enregistré via une clé stable — sans changement de schéma, sans couplage entre modules.

Le module des Champs Personnalisés permet à chaque locataire d'étendre les enregistrements de la plateforme avec ses propres champs typés — par exemple une « taille de maillot » sur une personne ou un « pied préféré » sur un joueur — sans aucune migration de base de données ni modification de code. Les définitions de champ sont propres à chaque locataire et se rattachent à une entité hôte via le Registre des Types d'Entité, partagé entre modules, plutôt que via une clé étrangère, de sorte que le module ne se couple jamais au schéma d'un autre module.

> [!NOTE]
> **Principe de Conception**
> 
> Les champs personnalisés sont rattachés via une clé de type d'entité stable (par ex. "party.person"), validée par rapport au Registre des Types d'Entité, et non via une clé étrangère de base de données. Cela maintient le module entièrement découplé et sûr à faire évoluer de manière indépendante.

## Que sont les Champs Personnalisés ?

Un champ personnalisé est une extension définie par le locataire sur une entité existante. Chaque définition porte une clé machine (unique par locataire et par type d'entité), des libellés bilingues, un type de valeur, un indicateur facultatif d'obligation, une liste facultative d'options autorisées pour les champs de sélection, ainsi qu'un ordre de tri. Les valeurs sont stockées de façon typée plutôt que dans un bloc JSON non typé.

### FormInput Propre au Locataire

Chaque définition appartient à un locataire et est isolée par le filtre de requête global du locataire. Des définitions au niveau système (partagées) sont prises en charge pour les opérateurs de la plateforme.

### Link Rattachement Validé par le Registre

Les champs se rattachent à une entité hôte via sa clé de type d'entité canonique, validée par rapport au Registre des Types d'Entité partagé entre modules — jamais via une clé étrangère.

### Type Valeurs Typées

Chaque champ déclare l'un des vingt-deux types de valeur — du texte brut et des nombres jusqu'aux références, un fichier ou une image téléchargés, et du texte enrichi mis en forme — évitant ainsi un bloc de métadonnées non typé et permettant une validation appropriée.

### ShieldCheck Clés Immuables

La clé de type d'entité et la clé machine sont immuables après création, de sorte que les valeurs déjà stockées restent adressables ; seules les métadonnées d'affichage et de comportement peuvent être modifiées.

## Types de Valeur

Vingt-deux types de valeur sont pris en charge de bout en bout — consultez la page « Types de Valeur » de la documentation de l'opérateur pour la liste complète. Les champs Sélection et Sélection Multiple portent une liste d'options autorisées séparées par des sauts de ligne ; les autres types ne doivent porter aucune option. L'API impose cela à la fois à la création et à la mise à jour.

## Modèle de Données

Un CustomField porte : EntityTypeKey (enregistré), Key (clé machine, unique par locataire + type d'entité), LabelEn / LabelAr, ValueType, IsRequired, Options (Sélection uniquement), SortOrder et IsActive. L'unicité est imposée par (TenantId, EntityTypeKey, Key).

## Isolation des Locataires

Les lectures s'exécutent sous le filtre global de locataire du module, de sorte qu'un locataire ne voit que ses propres définitions ainsi que celles partagées au niveau système. La création horodate automatiquement le locataire actuel. La mise à jour et la suppression imposent une vérification de propriété, de sorte qu'un administrateur de locataire ne puisse jamais modifier ou supprimer une définition partagée ou celle d'un autre locataire.

> [!WARNING]
> **Champs au Niveau Système**
> 
> Les définitions sans locataire sont traitées comme partagées/globales et sont visibles par tous les locataires. Seuls les principaux système (sans contexte de locataire) peuvent les modifier ou les supprimer ; les administrateurs propres à un locataire sont bloqués par la vérification de propriété.

## Autorisations

Le module possède la ressource custom-fields avec les actions CRUD standard : custom-fields.view, custom-fields.create, custom-fields.update et custom-fields.delete.

---

## See Also

- [Collaboration Inter-Modules Approfondie](../../architecture/cross-module-collaboration)
- [Multi-locataire (Multi-Tenancy)](../../technical-docs/03-module-identity)

