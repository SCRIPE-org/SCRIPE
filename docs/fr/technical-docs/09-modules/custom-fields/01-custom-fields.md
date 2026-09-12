# Champs personnalisés

Ajoutez vos propres champs aux enregistrements que vous utilisez déjà — ce qu'est un champ personnalisé, de quoi il est composé, comment sa portée est définie, et où trouver le reste de la documentation.

Les champs personnalisés vous permettent d'ajouter vos propres informations aux enregistrements que vous manipulez déjà — une nationalité sur une personne, un pied fort sur un joueur, un numéro de bon de commande sur une réservation — sans attendre une nouvelle version et sans qu'il soit besoin d'écrire une seule ligne de code. Vous définissez le champ une fois sur l'écran Champs personnalisés, et à partir de ce moment, tous les formulaires de création et de modification pour ce type d'enregistrement l'affichent, la liste des enregistrements gagne une colonne pour lui, et la valeur que vous saisissez est stockée pour cet enregistrement précis.

> [!TIP]
> **En une phrase**
> 
> Un champ personnalisé est une question que vous décidez de poser à propos d'un enregistrement : définie une fois par un administrateur, et à laquelle répond ensuite quiconque remplit cet enregistrement.

## Ce que vous obtenez

Les champs personnalisés ne sont pas une simple zone de notes en texte libre accolée à un enregistrement. Chacun est un champ réel, typé, nommé, avec ses propres règles de validation, sa propre place dans le formulaire, sa propre colonne dans la liste, et son propre historique.

### settings Défini une fois, utilisé partout

Ajoutez le champ sur l'écran Champs personnalisés et tous les formulaires de création et de modification pour ce type d'enregistrement l'adoptent, avec une colonne supplémentaire dans la liste des enregistrements. Aucune nouvelle version, aucun code, aucune attente.

### check Vérifié à la saisie

Chaque type de valeur a ses propres règles — une véritable adresse e-mail, une couleur hexadécimale, une note de 1 à 5 — de sorte qu'une valeur incorrecte est refusée avec un message précis plutôt que stockée silencieusement et découverte six mois plus tard.

### layers Vingt-deux types de valeur

Texte et texte long, texte enrichi mis en forme, choix simple et choix multiple, nombres, pourcentages, notes, montants, durées, dates, date et heure avec un véritable fuseau horaire, heures, e-mail, adresses web, numéros de téléphone, oui/non et couleur — plus un fichier et une image, et deux types qui ne stockent aucun texte et pointent à la place vers un enregistrement d'une autre partie du produit.

### building Le vôtre, ou celui de toute la plateforme

Un champ que vous créez n'appartient qu'à votre espace de travail. Les administrateurs de la plateforme peuvent créer des champs globaux hérités par tous les espaces de travail, qu'aucun espace de travail ne peut modifier ni supprimer.

### shield Restreignable champ par champ

Un rôle ou un groupe d'utilisateurs peut masquer un champ précis aux personnes qui le détiennent, et le produit ne laissera pas quelqu'un qui ne peut pas voir une valeur l'effacer en modifiant l'enregistrement autour d'elle.

### chart Traçable

Chaque changement de définition est enregistré avec qui l'a fait et quand, un rapport d'utilisation vous indique combien de réponses un champ contient avant que vous ne le supprimiez, et l'ensemble des définitions s'exporte vers une feuille de calcul.

## De quoi un champ est composé

Voici l'ensemble complet des éléments que porte une définition de champ. Trois d'entre eux sont définitifs une fois enregistrés, car les réponses déjà consignées sous ces réglages n'auraient plus de sens s'ils changeaient. Les noms des contrôles sont donnés tels qu'ils apparaissent dans l'interface anglaise.

| Paramètre | Ce que c'est | Modifiable plus tard ? |
| --- | --- | --- |
| Entity Type | Le type d'enregistrement auquel le champ appartient — personnes, membres du personnel, réservations, etc. | Non — définitif une fois enregistré |
| Key | Le nom machine, utilisé dans les messages d'erreur et les exports. En minuscules, commence par une lettre, uniquement des lettres, des chiffres et des tirets bas. | Non — définitif une fois enregistré |
| Value Type | L'un des vingt-deux types, qui détermine ce qui peut être saisi et comment c'est vérifié. | Non — définitif une fois enregistré |
| Label (English) | Le libellé anglais que les utilisateurs voient au-dessus du champ de saisie. | Oui, à tout moment |
| Label (Arabic) | Le libellé arabe, facultatif. Si vide, le libellé anglais est utilisé à la place. | Oui, à tout moment |
| Placeholder (English / Arabic) | Texte indicatif grisé, facultatif, affiché dans le champ vide, dans chaque langue. | Oui, à tout moment |
| Required | Si un enregistrement peut être sauvegardé avec ce champ laissé vide. | Oui, sauf si un rôle ou un groupe restreint le champ |
| Sort Order | Où le champ se situe par rapport aux autres champs personnalisés du formulaire. | Oui, à tout moment |
| Field Group | L'en-tête facultatif sous lequel le champ est rassemblé. | Oui, à tout moment |
| Options | La liste des réponses autorisées. Uniquement pour Select et MultiSelect. | Oui, mais lisez d'abord les avertissements |
| Validator / Validator Parameter | Une vérification de format supplémentaire facultative, plus son paramètre. Uniquement pour les champs Text. | Oui, mais lisez d'abord les avertissements |
| Target Entity Type | Le seul type d'enregistrement vers lequel les valeurs de ce champ peuvent pointer, ou rien pour laisser chaque valeur choisir le sien. Uniquement pour les champs Entity Reference. | Oui, mais lisez d'abord les avertissements |
| Sensitivity | Un libellé de classification — Non classifié, Interne, Confidentiel ou Restreint — pour le reporting et la gestion des exports. | Oui, à tout moment |
| Include in exports | Un indicateur précisant si les valeurs de ce champ doivent figurer dans les exports. Il n'affecte pas l'export des définitions, qui liste toujours le champ et rapporte cet indicateur. | Oui, à tout moment |
| Active | Si le champ est encore proposé sur les formulaires. Un champ inactif conserve ses réponses déjà enregistrées. | Oui, à tout moment |
| Scope | Si le champ appartient à votre espace de travail ou à toute la plateforme. Décidé par qui le crée. | Non — définitif une fois enregistré |

## Un exemple concret, de bout en bout

Supposons que l'académie doive enregistrer la nationalité de chaque joueur, et que le produit n'ait pas un tel champ. Rien ici n'exige de développeur.

### Step 1: Décidez ce que vous demandez

La question est « quelle est la nationalité de ce joueur ? ». La réponse est un court texte sans liste de choix fixe, donc le type de valeur est Text. Si vous vouliez vraiment une liste fixe, Select serait le bon choix à la place — et cette décision est définitive, elle mérite donc un instant de réflexion.

### Step 2: Définissez le champ

Sur l'écran Champs personnalisés, choisissez Add. Sélectionnez le type d'enregistrement Personnes, définissez la clé sur nationality, le libellé anglais sur Nationality, le type de valeur sur Text, et laissez Required désactivé pour l'instant. Enregistrez.

### Step 3: Remplissez-le

Ouvrez n'importe quel enregistrement de joueur. Une section Champs personnalisés affiche maintenant un champ Nationality, vide. Saisissez une valeur et enregistrez la fiche. L'absence d'erreur signifie que la valeur a été acceptée et stockée pour ce joueur.

### Step 4: Relisez-le

Rouvrez l'enregistrement : la valeur est là. La liste des enregistrements possède désormais aussi une colonne Nationality, ce qui permet de voir la réponse de chaque joueur d'un seul coup d'œil, sans en ouvrir aucun.

### Step 5: Renforcez-le

Plus tard, vous décidez que le champ doit toujours être rempli. Modifiez la définition et activez Obligatoire. À partir de là, un joueur ne peut plus être enregistré avec Nationality vide — mais notez que les joueurs déjà enregistrés avec ce champ vide restent tels quels jusqu'à ce que quelqu'un les modifie.

## Votre espace de travail, ou toute la plateforme

Un champ créé par un administrateur à l'intérieur d'un espace de travail appartient à cet espace de travail. Personne dans un autre espace de travail ne le voit, et ses réponses ne sont jamais visibles en dehors. C'est le cas normal, et il ne nécessite aucune réflexion particulière.

Un administrateur de la plateforme travaillant sans espace de travail sélectionné crée à la place un champ global, et le formulaire affiche alors un interrupteur Global (tous les espaces de travail). Un champ global est hérité par tous les espaces de travail : tout le monde peut le remplir, et seul un administrateur de la plateforme peut le modifier, le réordonner ou le supprimer. Les champs globaux échappent aussi au quota de champs par espace de travail.

> [!NOTE]
> **La portée se décide à la création**
> 
> Il n'existe aucun moyen de convertir un champ d'espace de travail en champ global, ni l'inverse. Si la portée est incorrecte, le champ doit être recréé avec la bonne portée — et les réponses déjà enregistrées sous l'ancien champ restent attachées à celui-ci.

## Ce que les champs personnalisés ne sont pas

Quelques attentes raisonnables que l'on peut avoir à leur égard, et auxquelles ils ne répondent délibérément pas.

- Ils ne remplacent pas une véritable fonctionnalité. Un champ personnalisé stocke et affiche une réponse ; il ne calcule rien, ne déclenche rien, et n'apparaît dans aucun rapport que vous n'avez pas construit.
- Ce ne sont pas un mécanisme de contrôle d'accès. Le paramètre Sensibilité est un libellé. La sécurité au niveau du champ, configurée sur les rôles et les groupes d'utilisateurs, est ce qui masque réellement un champ.
- Ce ne sont pas une bibliothèque documentaire complète. File et Image contiennent chacun une seule référence gérée, pas un historique de versions ni une galerie — les flux de pièces jointes plus larges relèvent des propres fonctionnalités de pièces jointes de l'enregistrement. Le rattachement d'une nouvelle valeur File ou Image n'est pas encore possible depuis cet écran : les deux types peuvent être définis, et une valeur existante peut être consultée ou effacée.
- Ils ne sont pas de forme libre. Chaque champ a exactement un type de valeur, choisi au départ et définitif, et chaque valeur y est vérifiée à la saisie.
- Ils ne sont pas rétroactifs. Durcir un champ — le rendre obligatoire, ou lui attacher une vérification de format — ne revient jamais en arrière pour revérifier les réponses déjà enregistrées.

## Où aller ensuite

Le reste de cette section couvre chaque partie en détail.

| Page | Ce qu'elle couvre |
| --- | --- |
| Types de valeur | Les vingt-deux types, un par un : ce que chacun stocke, ce qu'il accepte, ce qu'il rejette, et des exemples de saisie avec le code d'erreur que le produit renvoie. |
| Champs de référence | Les deux types qui pointent vers un enregistrement d'une autre partie du produit : lequel utiliser, ce qui est réellement stocké, pourquoi un nom n'y est jamais stocké, comment épingler une cible, ce qui peut être référencé, et les règles d'espace de travail. |
| Recherches de référence | Les trois recherches qui se cachent derrière un champ de référence, ce que signifie chaque réponse, les cinq états d'échec et à qui chacun incombe, ce qui se passe quand l'enregistrement référencé est supprimé, et comment se comporte le sélecteur. |
| Définir un champ | Le formulaire de définition contrôle par contrôle, le parcours complet, les règles de nommage des clés, la création d'un champ depuis l'intérieur d'un enregistrement, et chaque refus que vous pouvez rencontrer. |
| Groupes de champs | Rassembler les champs d'un type d'enregistrement sous des en-têtes, la clé stable, l'ordonnancement, la suppression, les groupes globaux, et ce que les groupes affectent ou n'affectent pas. |
| Options | Rédiger les réponses autorisées pour Select et MultiSelect, l'éditeur d'options bilingue, comment une valeur soumise est comparée, et ce que change plus tard la modification de la liste sur les enregistrements existants. |
| Validateurs | Les 13 vérifications de format intégrées avec des exemples de saisie valides et invalides, les six qui nécessitent un paramètre, les sept pays de code postal pris en charge, et à quoi ressemble un refus. |
| Sécurité au niveau du champ | Restreindre un champ sur un rôle ou un groupe d'utilisateurs, ce que voit une personne restreinte, pourquoi ses enregistrements ne détruisent pas les valeurs masquées, et pourquoi obligatoire et restreint ne peuvent pas être combinés. |
| Gestion des champs | Modifier, désactiver, la boîte de dialogue d'historique de définition, le rapport d'utilisation et d'impact, supprimer sans détruire de données, l'export vers une feuille de calcul, et les deux écrans de référence en lecture seule. |
| Limites et comportements | Chaque plafond fixe, chaque limitation délibérée, et la raison de chacune — pour que vous ne passiez pas un après-midi à chercher un paramètre qui n'existe pas. |

## Permissions

Travailler avec les définitions nécessite ses propres permissions. Remplir un champ que quelqu'un d'autre a défini ne demande rien de plus que l'accès à l'enregistrement lui-même.

| Permission | Ce qu'elle permet |
| --- | --- |
| custom-fields.view | Voir l'écran Champs personnalisés, la liste des définitions, les boîtes de dialogue Historique et Utilisation, et les deux écrans de référence en lecture seule. |
| custom-fields.create | Créer une définition, y compris via le lien Add custom field à l'intérieur d'un formulaire d'enregistrement. |
| custom-fields.update | Modifier une définition existante. |
| custom-fields.delete | Supprimer une définition, y compris confirmer une suppression destructrice. |
| custom-field-groups.view / .create / .update / .delete / .reorder | La fonctionnalité des groupes de champs, verrouillée séparément. Un rôle détenant déjà toutes les permissions de champs personnalisés ci-dessus ne détient pas automatiquement celles-ci. |

> [!NOTE]
> **Les champs personnalisés font partie de votre forfait**
> 
> La fonctionnalité est soumise à un droit d'accès et à un quota : l'édition Free n'autorise aucun champ, et chaque forfait a un nombre maximal de champs par espace de travail. Si l'écran Champs personnalisés est absent, si le bouton Add manque, ou si un enregistrement est refusé pour quota, il s'agit d'une question de forfait plutôt que d'un défaut. Les champs globaux de la plateforme ne comptent pas dans le quota d'un espace de travail.

---

## See Also

- [Types de valeur](../../technical-docs/09-modules/custom-fields)
- [Champs de référence](../../technical-docs/09-modules/custom-fields)
- [Définir un champ](../../technical-docs/09-modules/custom-fields)

