# Définir un champ

Le formulaire de définition contrôle par contrôle, le parcours complet, les règles de clés, la création d'un champ depuis l'intérieur d'un enregistrement, chaque refus, et ce qui peut encore être modifié après l'enregistrement.

Les définitions de champs vivent sur l'écran Champs personnalisés, dans l'espace de travail Administration. Cette page parcourt tout le formulaire : chaque contrôle, ce qui le révèle, ce qu'il fait, et ce qui se passe quand un enregistrement est refusé. Les noms des contrôles sont donnés tels qu'ils apparaissent dans l'interface anglaise.

> [!TIP]
> **Deux décisions à prendre avant d'ouvrir le formulaire**
> 
> Le type d'enregistrement et le type de valeur sont tous deux définitifs une fois enregistrés, et la clé l'est aussi. Tout le reste peut être modifié plus tard. Si vous n'êtes pas sûr du type de valeur qui convient, lisez d'abord la page Types de valeur — recréer un champ signifie perdre chaque réponse déjà stockée pour lui.

## Où se trouve l'écran

Les champs personnalisés s'administrent depuis quatre écrans liés.

- L'écran Champs personnalisés lui-même, dans l'espace de travail Administration, est l'endroit où les définitions sont créées, modifiées, désactivées et supprimées, et où un validateur est attaché.
- L'écran Groupes de champs, accessible depuis un lien dans l'en-tête de cette page, rassemble les champs d'un type d'enregistrement sous des en-têtes.
- Les écrans Types de valeur et Types d'entité, également accessibles depuis cet en-tête, sont des références en lecture seule. Ils n'ont volontairement pas leur propre entrée de menu latéral.
- Le lien Add custom field à la fin de la section Champs personnalisés d'un formulaire d'enregistrement ouvre le même formulaire de définition dans un panneau latéral, sans quitter l'enregistrement.

## Le formulaire, contrôle par contrôle

Tous les contrôles ne sont pas toujours visibles. Plusieurs n'apparaissent qu'une fois un type de valeur ou une portée particulière choisis, ce qui explique pourquoi le formulaire paraît plus court que ce tableau, un jour donné.

| Contrôle | Ce qu'il fait | Quand il apparaît |
| --- | --- | --- |
| Entity Type | Choisit le type d'enregistrement auquel le champ appartient. Les types d'enregistrement sans écran dans cette application sont listés après les autres et marqués API only — un champ sur l'un d'eux est accessible via l'API mais n'a nulle part où s'afficher. | À la création. Figé et non modifiable quand le formulaire est ouvert depuis l'intérieur d'un enregistrement, et définitif après l'enregistrement. |
| Key | Définit le nom machine utilisé dans les messages d'erreur, les exports et l'API. En minuscules, doit commencer par une lettre, et ne peut contenir que des lettres, des chiffres et des tirets bas. | À la création uniquement. Définitif après l'enregistrement. |
| Label (English) | Le libellé anglais affiché au-dessus du champ de saisie sur chaque formulaire. Obligatoire. | Toujours. |
| Label (Arabic) | Le libellé arabe. Facultatif — un lecteur arabophone voit le libellé anglais quand celui-ci est vide. | Toujours. |
| Value Type | Choisit l'un des vingt-deux types, déterminant le contrôle, la validation et le stockage. Le choisir est ce qui révèle la boîte Options, la liste déroulante Validator ou la liste déroulante Target Entity Type. | À la création uniquement. Définitif après l'enregistrement. |
| Placeholder (English) | Texte indicatif grisé facultatif affiché dans le champ vide, en anglais — par exemple « e.g. Enter your shirt size ». | Uniquement pour les types de valeur dont le contrôle possède un texte indicatif. Boolean, Rating, Color, Date et les autres types à base de sélecteur n'en ont aucun. |
| Placeholder (Arabic) | Le même texte indicatif en arabe. | Uniquement pour les types de valeur dont le contrôle possède un texte indicatif. Boolean, Rating, Color, Date et les autres types à base de sélecteur n'en ont aucun. |
| Options | Contient la liste des réponses autorisées, une ligne par option, avec un libellé anglais et un libellé arabe pour chacune. Voir la page Options. | Uniquement quand le type de valeur est Select ou MultiSelect. |
| Validator | Attache l'une des 13 vérifications de format intégrées. Par défaut, aucun validateur. Voir la page Validateurs. | Uniquement quand le type de valeur est Text. Il n'est jamais affiché pour les vingt et un autres types. |
| Validator Parameter | Fournit le paramètre dont a besoin une vérification paramétrée — une liste déroulante de pays pour Postal Code, du texte libre pour les cinq autres. | Uniquement une fois choisi l'un des six validateurs paramétrés. |
| Target Entity Type | Épingle le champ à un type d'enregistrement, de sorte que chaque valeur doive pointer vers un enregistrement de ce type. Sa première option, Not pinned — any allowed type, est un choix réel et permanent plutôt qu'un espace réservé : laissez-la telle quelle et chaque valeur nommera son propre type d'enregistrement à la place. C'est le seul moyen de retirer un épinglage, il reste donc disponible même quand la liste des types est vide ou ne se charge pas, et le contrôle n'est jamais désactivé. | Uniquement quand le type de valeur est Entity Reference. Un champ User Reference ne l'affiche jamais, car sa seule cible légale est fixée par la plateforme et il n'y a rien à choisir. Contrairement aux trois paramètres définitifs, celui-ci peut être modifié plus tard — lisez l'avertissement du formulaire de modification avant de le faire. |
| Field Group | Place le champ sous l'un des groupes de champs du type d'enregistrement, ou sous aucun groupe. Changer le type d'enregistrement efface le choix. | Uniquement si vous détenez la permission de consultation des groupes de champs et — sur l'écran principal des définitions — une fois qu'un type d'enregistrement a été choisi ; le panneau intégré l'affiche dès que vous détenez la permission, puisqu'il connaît déjà le type d'enregistrement. Affiché dans les deux cas même lorsque le type d'enregistrement choisi n'a encore aucun groupe, en ne proposant alors que no group jusqu'à ce qu'un groupe existe. |
| Required | Refuse un enregistrement qui laisse le champ vide. Une valeur composée uniquement d'espaces compte comme vide pour chaque type de valeur. | Toujours. |
| Sort Order | Positionne le champ par rapport aux autres champs personnalisés du formulaire. Les nombres les plus petits viennent en premier. | Toujours. |
| Sensitivity | Qualifie la façon dont le contenu du champ doit être traité — Unclassified, Internal, Confidential ou Restricted. Par défaut, Unclassified. C'est un libellé pour le reporting et la gestion des exports ; il ne contrôle pas qui peut voir le champ. | Toujours. |
| Include in exports | Marque si les valeurs de ce champ doivent figurer dans les exports. Activé par défaut. C'est un rangement plutôt qu'une permission — quiconque peut déjà lire le champ peut toujours lire ses valeurs ailleurs — et cela ne retire pas le champ de l'export des définitions, qui le liste dans tous les cas. | Toujours. |
| Active | Si le champ est encore proposé sur les formulaires. Le désactiver retire le champ sans toucher aux réponses déjà stockées pour lui. | À la modification. Un champ nouvellement créé est actif. |
| Global (all tenants) | Crée le champ pour tous les espaces de travail de la plateforme plutôt que pour un seul. Les champs globaux échappent au quota par espace de travail, et seul un administrateur de la plateforme peut ensuite les modifier ou les supprimer. | Uniquement pour un Super Admin de la plateforme travaillant sans espace de travail sélectionné. À la création uniquement — la portée d'un champ est définitive. |

## Étape par étape

Le déroulement complet, pour le cas ordinaire d'un champ à portée d'espace de travail.

### Step 1: Ouvrez l'écran Champs personnalisés et choisissez Add

L'écran liste chaque champ que votre espace de travail peut voir, y compris tout champ global hérité de la plateforme. Les lignes globales portent un badge et n'offrent aucun contrôle de modification ou de suppression.

### Step 2: Choisissez le type d'enregistrement

Choisissez le type d'enregistrement auquel appartient le champ. Si votre type d'enregistrement est marqué API only, arrêtez-vous et reconsidérez — le champ s'enregistrera, mais rien dans l'interface ne l'affichera.

### Step 3: Choisissez le type de valeur

Choisissez parmi les vingt-deux. C'est la décision qui ne peut plus être annulée par la suite, et c'est aussi ce qui fait apparaître plus bas dans le formulaire la boîte Options, la liste déroulante Validator ou la liste déroulante Target Entity Type.

### Step 4: Nommez le champ

Saisissez le libellé anglais, un libellé arabe si vous en avez un, et la clé. La clé est définitive, choisissez donc quelque chose que vous reconnaîtrez encore dans un message d'erreur dans un an.

### Step 5: Renseignez les paramètres propres au type

Pour Select et MultiSelect, ajoutez les options. Pour Text, choisissez un validateur si vous en voulez un et fournissez son paramètre. Pour Entity Reference, décidez si vous épinglez un Target Entity Type. Ajoutez des textes indicatifs si le contrôle les accepte.

### Step 6: Définissez le comportement et la position

Activez ou désactivez Required, définissez Sort Order, et choisissez un Field Group si vous en utilisez. Un groupe ne se propose que s'il appartient au type d'enregistrement choisi.

### Step 7: Définissez la classification

Sensitivity vaut par défaut Unclassified et Include in exports est activé par défaut. Laissez les deux tels quels sauf raison contraire — la valeur par défaut de l'export existe en particulier pour qu'aucun champ ne manque silencieusement d'une feuille de calcul.

### Step 8: Enregistrez, et lisez le message en cas de refus

Un refus est toujours précis sur ce qui ne va pas. Le tableau plus bas sur cette page liste chaque refus que vous pouvez rencontrer et ce qu'il signifie.

## Choisir une clé

La clé est le nom machine du champ. Elle apparaît dans chaque message d'erreur, dans l'export en feuille de calcul, et dans l'API. Elle doit être en minuscules, commencer par une lettre, et ne contenir que des lettres, des chiffres et des tirets bas — et elle doit être unique pour ce type d'enregistrement au sein de votre espace de travail.

| Clé | Ce qui se passe |
| --- | --- |
| shirt_size | Acceptée. C'est la forme à viser. |
| preferred_foot_2 | Acceptée. Les chiffres et les tirets bas sont autorisés après le premier caractère. |
| Shirt_Size | Refusée. Les clés sont en minuscules. |
| 2nd_language | Refusée. Une clé doit commencer par une lettre. |
| shirt-size | Refusée. Les traits d'union ne font pas partie de la grammaire — utilisez un tiret bas. |
| shirt size | Refusée. Les espaces ne sont pas autorisés. |

> [!WARNING]
> **La clé est définitive**
> 
> Une fois le champ enregistré, la clé ne peut être modifiée par personne, car les réponses déjà stockées sont adressées par elle. Si une clé est incorrecte, le champ doit être supprimé et recréé — et le supprimer détruit les réponses déjà enregistrées pour lui. C'est le regret le plus courant lorsqu'on définit un champ dans la précipitation.

## Ajouter un champ depuis l'intérieur d'un enregistrement

Vous n'avez pas à quitter ce que vous faites pour ajouter un champ. Chaque formulaire prenant en charge les champs personnalisés termine sa section Champs personnalisés par un lien Add custom field, verrouillé derrière la permission de création.

### Step 1: Cliquez sur Add custom field

Le formulaire de définition s'ouvre dans un panneau latéral plutôt que dans une boîte de dialogue par-dessus une autre. Le formulaire d'enregistrement derrière lui reste visible et lisible, et rien de ce que vous y avez déjà saisi n'est perdu.

### Step 2: Notez que le type d'enregistrement est figé

Le type d'enregistrement est affiché comme un contexte plutôt que comme une liste déroulante — c'est celui de l'écran où vous vous trouvez déjà. Tous les autres contrôles de l'écran complet se comportent ici de la même façon, sélecteur de validateur compris, à l'exception d'un ajout que ce panneau possède et que l'écran complet n'a pas — voir la suite.

### Step 3: Rattacher facultativement un Option Set partagé

Pour Select ou MultiSelect, ce panneau — et lui seul, pas le propre formulaire de l'écran principal des définitions — propose un sélecteur Option Set aux côtés de l'éditeur d'options manuel. En choisir un le lie au champ dès sa création, dans la même étape : les options saisies manuellement au-dessus sont conservées, fusionnées avec celles du jeu plutôt que remplacées par elles. Affiché uniquement si vous détenez à la fois la permission de consultation des jeux d'options et celle de liaison.

### Step 4: Remplissez et enregistrez

Le panneau se ferme et le nouveau champ apparaît immédiatement dans le formulaire d'enregistrement toujours ouvert, vide et prêt à être rempli.

### Step 5: Poursuivez avec l'enregistrement

Remplissez le nouveau champ avec le reste et enregistrez la fiche une seule fois. La définition et la réponse sont deux enregistrements séparés, dans cet ordre.

> [!NOTE]
> **Si le lien n'est pas présent**
> 
> Le lien Add custom field n'apparaît que pour quelqu'un détenant la permission de création. Sans elle, la section Champs personnalisés continue de fonctionner normalement pour remplir les champs existants — seul le raccourci pour en définir un nouveau est absent. Et sur un type d'enregistrement sans aucun champ personnalisé encore défini, la section Champs personnalisés n'apparaît pas du tout.

## Ce qui est rejeté, et pourquoi

Chaque refus à la définition porte un message précis. Voici ceux que vous pouvez réellement rencontrer depuis le formulaire ou depuis une requête qui le contourne.

| Situation | Ce que vous voyez |
| --- | --- |
| Une clé qui existe déjà pour ce type d'enregistrement | Refusée comme déjà existante. Les clés sont uniques par type d'enregistrement au sein d'un espace de travail — la même clé sur un autre type d'enregistrement ne pose pas de problème. |
| Un type d'enregistrement qui n'est pas enregistré | Refusée, en nommant la clé : ce n'est pas un type d'entité enregistré. Accessible uniquement en contournant la liste déroulante. |
| Un champ Select ou MultiSelect sans options | Refusée : des options sont requises pour les champs Select. |
| Des options fournies pour un type qui ne les accepte pas | Refusée : les options ne sont autorisées que pour les champs Select. |
| Un validateur attaché à un champ qui n'est pas Text | Refusée, en nommant le type : un validateur ne peut être attaché qu'à un champ Text. La liste déroulante n'est même pas affichée pour ces types, ce serveur refuse donc une seconde fois la même chose. |
| Un validateur paramétré dont le paramètre est laissé vide | Refusée, en nommant le validateur : il exige un paramètre. |
| Un paramètre fourni pour un validateur qui n'en accepte aucun | Refusée, en nommant le validateur : il n'accepte aucun paramètre. |
| Marquer un champ obligatoire alors qu'un rôle ou un groupe le restreint | Refusée, en nommant le champ : il ne peut pas être rendu obligatoire tant qu'il est restreint. Retirez d'abord la restriction, ou laissez le champ facultatif. |
| Un groupe de champs appartenant à un autre type d'enregistrement | Refusée : le groupe de champs sélectionné appartient à un autre type d'entité. Changer le type d'enregistrement sur le formulaire efface le choix de groupe précisément pour cette raison. |
| Épingler une cible qui n'est pas un type d'enregistrement enregistré | Refusée, en nommant l'identifiant : ce n'est pas un type d'entité enregistré. Accessible uniquement en contournant la liste déroulante, qui ne propose rien de non enregistré. |
| Épingler un champ User Reference à autre chose qu'un compte utilisateur | Refusée, en nommant le type de valeur et en listant ce qu'il autorise. La liste déroulante n'est pas du tout affichée pour ce type, ce serveur refuse donc ce que le formulaire a déjà refusé de proposer. |
| Créer un champ global sans être un Super Admin de la plateforme | Refusée : seul un Super Admin de la plateforme peut créer un champ personnalisé global. |
| Dépasser la limite de champs de votre forfait | Refusée pour quota. L'édition Free n'autorise aucun champ ; chaque autre forfait a son propre maximum par espace de travail. Les champs globaux de la plateforme ne comptent pas dans ce quota. |

## Après l'enregistrement : ce qui peut encore changer

Trois éléments sont définitifs, et tout le reste ne l'est pas. Mieux vaut savoir lequel est lequel avant d'enregistrer plutôt qu'après.

| Modifiable à tout moment | Définitif une fois enregistré |
| --- | --- |
| ✅ Les deux libellés, et les deux textes indicatifs | ❌ Le type d'enregistrement |
| ✅ Required — sauf si un rôle ou un groupe d'utilisateurs restreint le champ | ❌ La clé |
| ✅ Sort Order, et le Field Group | ❌ Le type de valeur |
| ✅ Sensitivity, et Include in exports | ❌ La portée — espace de travail ou globale |
| ✅ Active, qui retire le champ sans toucher à ses réponses stockées |  |
| ✅ La liste d'options — bien que renommer une option change ce qu'affichent les enregistrements existants |  |
| ✅ Le validateur et son paramètre — bien que cela ne revérifie jamais les réponses déjà enregistrées |  |
| ✅ Le Target Entity Type d'un champ Entity Reference — les réponses déjà stockées continuent de fonctionner, et le prochain enregistrement d'une réponse de l'ancien type est refusé jusqu'à ce qu'elle soit choisie à nouveau |  |

Il n'existe aucun chemin de migration pour aucun des quatre paramètres définitifs. Se tromper sur l'un d'eux signifie supprimer le champ et recommencer, ce qui détruit les réponses déjà enregistrées pour lui.

## Vérifier que cela a fonctionné

Quatre vérifications rapides qui détectent presque toutes les erreurs.

1. Ouvrez un enregistrement de ce type. La section Champs personnalisés devrait afficher votre nouveau champ, vide, avec le libellé et le texte indicatif que vous avez définis.
2. Saisissez une valeur et enregistrez. L'absence d'erreur signifie que la valeur a été acceptée ; rouvrez l'enregistrement et confirmez qu'elle est toujours là.
3. Videz la valeur et enregistrez à nouveau. Sur un champ facultatif, cela devrait réussir et laisser le champ véritablement vide, sans afficher l'ancienne valeur.
4. Vérifiez la liste des enregistrements. Votre champ devrait aussi y être une colonne supplémentaire, montrant la réponse de chaque enregistrement d'un seul coup d'œil.

> [!NOTE]
> **Si le champ n'apparaît pas**
> 
> Vérifiez d'abord le type d'enregistrement — un champ défini sur un type d'enregistrement marqué API only n'a nulle part où s'afficher. Vérifiez ensuite Active. Vérifiez enfin si un rôle ou un groupe d'utilisateurs restreint la clé du champ, car un champ restreint est entièrement omis plutôt qu'affiché vide, et ressemble exactement à un champ qui n'a jamais été défini.

---

## See Also

- [Types de valeur](../../technical-docs/09-modules/custom-fields)
- [Options](../../technical-docs/09-modules/custom-fields)

