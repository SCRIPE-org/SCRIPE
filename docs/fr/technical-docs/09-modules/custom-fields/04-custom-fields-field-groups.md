# Groupes de champs

Rassembler les champs personnalisés d'un type d'enregistrement sous des en-têtes que vous ordonnez à la main : créer un groupe, la clé stable définitive, l'ordonnancement, la suppression, les groupes globaux, et ce qu'un groupe n'affecte pas.

Un groupe de champs rassemble plusieurs champs personnalisés d'un même type d'enregistrement sous un en-tête, dans un ordre que vous définissez à la main. Sans groupes, les champs personnalisés apparaissent simplement selon Sort Order sous un unique en-tête Champs personnalisés ; avec eux, vous pouvez séparer les coordonnées des informations médicales et des préférences d'équipement sur le même formulaire. Les groupes se gèrent sur l'écran Groupes de champs, accessible depuis un lien dans l'en-tête de la page Champs personnalisés.

> [!NOTE]
> **Les groupes de champs ont besoin de leurs propres permissions**
> 
> Toute la fonctionnalité est verrouillée par un ensemble de permissions distinct de celui des définitions de champs, y compris une permission propre pour la réorganisation. Un rôle détenant déjà toutes les permissions de champs personnalisés ne les détient pas automatiquement. Sans elles, il n'y a ni lien Manage field groups ni sélecteur Field Group sur le formulaire de définition — rien n'est cassé, la fonctionnalité n'est simplement pas accordée. Modifier un champ qui a déjà un groupe et enregistrer conserve ce groupe plutôt que de l'effacer.

## De quoi un groupe est composé

Les groupes appartiennent à exactement un type d'enregistrement, donc l'écran n'affiche rien tant que vous n'en avez pas choisi un — et l'état vide le précise plutôt que de paraître cassé.

| Paramètre | Ce que c'est | Modifiable plus tard ? |
| --- | --- | --- |
| Entity Type | Le type d'enregistrement dont ce groupe peut rassembler les champs. | Non — définitif une fois enregistré |
| Stable Key | Un nom machine pour le groupe, unique au sein du type d'enregistrement. En minuscules, commence par une lettre, uniquement des lettres, des chiffres et des tirets bas. | Non — définitif une fois enregistré |
| Label (English) | L'en-tête anglais affiché au-dessus des champs du groupe. | Oui, à tout moment |
| Label (Arabic) | L'en-tête arabe. | Oui, à tout moment |
| Sort Order | Où le groupe se situe par rapport aux autres groupes du type d'enregistrement. | Oui, à tout moment |
| Scope | Si le groupe appartient à votre espace de travail ou à toute la plateforme. | Non — définitif une fois enregistré |

## Créer un groupe

Quatre étapes, sur l'écran Groupes de champs.

### Step 1: Choisissez le type d'enregistrement

Rien n'est listé avant que vous ne le fassiez. Un groupe n'est jamais valide que pour un seul type d'enregistrement, il n'existe donc aucune vue tous-types-confondus pour démarrer.

### Step 2: Donnez-lui une clé stable

Le formulaire en exige une. Elle se met en minuscules au fur et à mesure de la saisie et refuse les caractères hors grammaire. Choisissez avec soin — celle-ci est définitive.

### Step 3: Donnez-lui des libellés et un ordre

Un en-tête anglais, un en-tête arabe, et un nombre déterminant où le groupe se situe parmi les autres groupes du type d'enregistrement.

### Step 4: Enregistrez, puis assignez-lui des champs

Le groupe apparaît dans la liste. Ouvrez n'importe quelle définition de champ personnalisé pour le même type d'enregistrement, et un sélecteur Field Group le propose désormais, aux côtés d'une entrée no group.

## La clé stable

La clé stable est le nom machine du groupe. Elle suit la même grammaire qu'une clé de champ — minuscules, commence par une lettre, lettres, chiffres et tirets bas — et elle doit être unique parmi les groupes de ce type d'enregistrement.

| Clé stable | Ce qui se passe |
| --- | --- |
| contact_details | Acceptée. |
| Contact_Details | Acceptée, et mise en minuscules au fur et à mesure de la saisie. Vous la verrez devenir contact_details. |
| contact-details | Refusée au fur et à mesure de la saisie. Le champ rejette les caractères hors grammaire. |
| 1st_section | Refusée. Une clé stable doit commencer par une lettre. |
| Une clé déjà utilisée par un autre groupe sur le même type d'enregistrement | Refusée, en nommant la clé : un groupe de champs avec cette clé existe déjà pour ce type d'enregistrement. |

Une fois le groupe enregistré, la clé stable est visible mais grisée et ne peut être modifiée par personne. C'est délibéré plutôt qu'un oubli : le schéma exporté nomme un groupe par cette clé, donc la renommer transformerait silencieusement une future réimportation d'une mise à jour en une création, contre un ensemble déjà livré. Pouvoir voir la clé compte tout de même — vous en avez besoin pour faire correspondre un ensemble exporté au groupe auquel il se réfère — ce qui explique pourquoi elle est affichée plutôt que masquée.

> [!NOTE]
> **Il n'existe aucun renommage**
> 
> Si une clé stable est incorrecte, le groupe doit être supprimé et recréé, et chaque champ qui lui était assigné doit être réassigné. Ne vous attendez pas à voir apparaître un bouton de modification — son absence est voulue.

## Assigner un champ à un groupe

L'assignation se fait sur le champ, pas sur le groupe. Il n'existe aucun écran permettant de glisser des champs dans un groupe.

- Ouvrez une définition de champ personnalisé pour le même type d'enregistrement. Un sélecteur Field Group propose chaque groupe de ce type d'enregistrement, plus une entrée no group.
- Choisir no group est le seul moyen de retirer un champ d'un groupe. Il n'existe aucun autre contrôle de désassignation ailleurs.
- Changer le type d'enregistrement sur un formulaire de création efface tout groupe déjà choisi, car un groupe d'un type d'enregistrement n'est jamais valide pour un autre.
- Un champ ne peut appartenir qu'à un seul groupe au maximum. Il n'existe aucun moyen d'afficher un même champ sous deux en-têtes.

## Ordonner les groupes

Les groupes s'ordonnent sur l'écran Groupes de champs, en faisant glisser une ligne ou en utilisant ses boutons Move up et Move down. Les deux font la même chose et les deux sont conservés.

Les boutons ne sont pas un simple confort. Un utilisateur au clavier seul n'a aucun geste de glisser-déposer, les boutons constituent donc le chemin accessible et sont censés fonctionner à l'identique — si une ligne se déplace par glisser-déposer mais pas par bouton, c'est un défaut.

> [!NOTE]
> **La réorganisation cesse de fonctionner au-delà de 100 groupes**
> 
> Une requête de réorganisation transporte tout l'ensemble réorganisable d'un coup, et plus de 100 groupes pour un même type d'enregistrement est purement refusé. Au-delà de ce seuil, aucun groupe de ce type d'enregistrement ne peut plus être déplacé. L'écran le signale plutôt que d'échouer de façon générique, mais le plafond est réel et n'est pas configurable.

> [!NOTE]
> **Vous ne pouvez pas positionner votre groupe par rapport à un groupe global**
> 
> La réorganisation est tout ou rien et refuse tout groupe que l'appelant ne possède pas, donc la réorganisation d'un espace de travail ne couvre que ses propres groupes, qui sont ensuite renumérotés à partir de zéro. Ces numéros peuvent entrer en collision avec le propre ordre d'un groupe global, et l'égalité se départage sur le libellé anglais. L'effet visible est que déplacer votre groupe tout en haut peut le faire atterrir en dessous d'un groupe global et donner l'impression que rien ne s'est passé.

## Supprimer un groupe

Supprimer un groupe ne supprime jamais de champs. La confirmation le précise explicitement, et par la suite les champs existent toujours et sont simplement dégroupés, réapparaissant sous l'en-tête par défaut Champs personnalisés.

Un cas particulier à connaître : si vous commencez à modifier un groupe puis supprimez ce même groupe depuis sa ligne pendant que le panneau de modification est encore ouvert, le panneau se ferme et aucun nouveau groupe n'est créé. Enregistrer à ce moment-là ne ressuscite pas le groupe sous une nouvelle identité.

## Groupes globaux

Un administrateur de la plateforme sans espace de travail sélectionné crée un groupe global, et un avis sur l'écran l'explique. L'interrupteur de portée apparaît à la création et jamais à la modification, car la portée d'un groupe est définitive de la même façon que celle d'un champ.

À l'intérieur d'un espace de travail, un groupe global affiche un badge Global et n'offre aucun contrôle de modification, de suppression ou de déplacement. Ce n'est pas l'interface qui masque quelque chose arbitrairement — le serveur refuserait ces opérations, les contrôles ne sont donc pas proposés.

## Ce qu'un groupe affecte, et ce qu'il n'affecte pas

| Un groupe fait cela | Un groupe ne fait pas cela |
| --- | --- |
| ✅ Rassembler des champs liés sous un même en-tête sur le formulaire d'enregistrement | ❌ Contrôler qui peut voir un champ — cela relève de la sécurité au niveau du champ, qui est sans rapport |
| ✅ Vous laisser ordonner les groupes à la main, par glisser-déposer ou avec Move up et Move down | ❌ Supprimer ses champs quand le groupe lui-même est supprimé |
| ✅ Porter son propre en-tête anglais et arabe, traduit comme tout le reste | ❌ Se propager entre types d'enregistrement, ni s'appliquer à plus d'un type d'enregistrement à la fois |
| ✅ Survivre à la suppression d'un champ, et laisser un champ le quitter via l'entrée no group | ❌ Changer la façon dont une valeur est validée, stockée, exportée ou affichée |

## Erreurs de groupe que vous pourriez voir

| Situation | Ce que vous voyez |
| --- | --- |
| Une clé stable déjà utilisée sur ce type d'enregistrement | Refusée, en nommant la clé : un groupe de champs avec cette clé existe déjà pour ce type d'entité. |
| Assigner un champ à un groupe d'un autre type d'enregistrement | Refusée : le groupe de champs sélectionné appartient à un autre type d'entité. |
| Réorganiser plus de 100 groupes en une fois | Refusée, en nommant le maximum : au-delà de ce nombre de groupes, aucune réorganisation n'est possible en une seule requête. |
| Le même groupe listé deux fois dans une réorganisation | Refusée : le même groupe de champs apparaît plus d'une fois dans la liste de réorganisation. |
| Des groupes de deux types d'enregistrement dans une même réorganisation | Refusée : tous les groupes de champs d'une même requête de réorganisation doivent appartenir au même type d'entité. |
| Créer un groupe global sans être un Super Admin de la plateforme | Refusée : seul un Super Admin de la plateforme peut créer un groupe de champs global. |
| Assigner un groupe à un champ n'ayant pas encore d'enregistrement de définition | Refusée, en expliquant que le champ n'a pas d'enregistrement de définition et que le rétro-remplissage des définitions doit d'abord être exécuté. Cela ne se produit que dans un environnement mis à niveau depuis une version plus ancienne. |

---

## See Also

- [Définir un champ](../../technical-docs/09-modules/custom-fields)
- [Limites et comportements](../../technical-docs/09-modules/custom-fields)

