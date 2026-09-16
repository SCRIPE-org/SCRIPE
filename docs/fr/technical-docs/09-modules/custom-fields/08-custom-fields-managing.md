# Gestion des champs

Modifier et retirer des définitions, la boîte de dialogue d'historique des changements, le rapport d'utilisation et d'impact, supprimer sans détruire de données, l'export en feuille de calcul à 18 colonnes, et les deux écrans de référence en lecture seule.

Une fois les champs créés, l'écran Champs personnalisés est l'endroit où on les entretient : modifiés, retirés, audités, mesurés et exportés. Cette page couvre chacun de ces points, ainsi que les deux écrans de référence en lecture seule qui répondent à « quels types existent » et « à quels types d'enregistrement puis-je rattacher un champ ».

## Le menu de ligne

Chaque champ de la liste possède un menu de ligne avec huit actions. Chacune nécessite sa propre permission, donc un rôle peut en voir certaines et pas d'autres.

| Action | Ce qu'elle fait | Permission |
| --- | --- | --- |
| Edit | Ouvre le formulaire de définition, préempli à partir du détail complet du champ. | custom-fields.update |
| Option sets | Attache, configure ou détache un jeu d'options partagé et versionné pour les champs Select ou MultiSelect. | custom-field-option-sets.view |
| Visibility rules | Ouvre la boîte de dialogue de règles de visibilité conditionnelle pour configurer des règles d'affichage ou de masquage évaluées par rapport aux champs frères. | custom-field-visibility-rules.view |
| Convert value type | Ouvre une boîte de dialogue pour convertir le type de valeur du champ : choisir une cible parmi les types vers lesquels il peut évoluer sans risque, confirmer si la conversion entraîne une perte de données, puis revenir en arrière ensuite si nécessaire. | custom-fields.update |
| Version history & drafts | Ouvre le tiroir d'historique des versions : consulter la chaîne des versions, générer un nouveau brouillon, ou publier ou abandonner un brouillon déjà généré. | custom-fields.view |
| History | Liste chaque changement enregistré sur la définition du champ, du plus récent au plus ancien, avec qui l'a fait et quand. | custom-fields.view |
| Usage & impact | Indique combien de réponses le champ contient, ventilées par type d'enregistrement, et si le supprimer détruirait des données. | custom-fields.view |
| Delete | Supprime la définition — refusé d'abord si elle contient des réponses, jusqu'à confirmation explicite. | custom-fields.delete |

## Modifier une définition

La modification ouvre le même formulaire que la création, avec les paramètres définitifs affichés mais non modifiables : type d'enregistrement, clé, type de valeur et portée. Tout le reste peut être changé, et les changements prennent effet dès le prochain formulaire que quelqu'un ouvre.

Si le détail derrière le bouton Edit échoue à se charger, le formulaire ne s'ouvre délibérément pas, et vous obtenez un message à la place. C'est une protection plutôt qu'un désagrément : la ligne de la liste ne porte pas les options, les textes indicatifs ou le validateur, donc ouvrir un formulaire préempli à partir d'elle et enregistrer effacerait silencieusement les trois.

> [!NOTE]
> **Deux modifications rejaillissent en arrière**
> 
> Renommer une option change ce qu'affiche chaque enregistrement existant, car le texte de l'option est la réponse stockée. Attacher ou changer un validateur ne revérifie pas les réponses déjà enregistrées, donc un champ peut contenir des valeurs que son validateur actuel refuserait désormais. Les deux sont détaillés sur les pages Options et Validateurs.

## Administration des règles de visibilité

Les règles de visibilité permettent d'afficher ou de masquer des champs dynamiquement sur les formulaires d'enregistrement, en fonction des valeurs de champs personnalisés frères du même type d'enregistrement. Quand une règle est active, les formulaires côté client et la validation côté serveur évaluent les conditions de façon déterministe.

| Opérateur | Condition évaluée | Exemple de déclencheur |
| --- | --- | --- |
| Égal à | La valeur du champ contrôlant correspond exactement à la valeur cible. | Afficher Kit Size quand Staff Role est égal à Coach. |
| Différent de | Le champ contrôlant a toute valeur autre que la valeur cible. | Afficher Dietary Requirements quand Meal Plan est différent de None. |
| Est vide | Le champ contrôlant ne contient aucune réponse stockée, ou une valeur nulle. | Afficher Explanation quand ID Number est vide. |
| N'est pas vide | Le champ contrôlant a une valeur non nulle et non vide. | Afficher Expiry Date quand Passport Number n'est pas vide. |
| Dans l'ensemble | La réponse du champ contrôlant est l'une de plusieurs valeurs séparées par des virgules. | Afficher Specialization quand Department est dans Medical, Coaching, Analytics. |
| Absent de l'ensemble | La réponse du champ contrôlant ne figure dans aucune des valeurs listées. | Afficher General Notes quand Category n'est pas dans VIP, Board. |
| Supérieur à | La réponse numérique ou de date dépasse strictement le seuil. | Afficher Clearance Details quand Security Level est supérieur à 3. |
| Inférieur à | La réponse numérique ou de date est strictement inférieure au seuil. | Afficher Parental Consent quand Age est inférieur à 18. |

Un champ associé à plusieurs règles n'est visible que lorsque chacune d'elles est satisfaite — un simple ET entre toutes, et non un arbitrage entre des actions Show et Hide qui s'affronteraient, car une règle n'exprime jamais qu'une seule condition de visibilité. La priorité ne sert qu'à ordonner les règles pour le diagnostic et l'affichage ; elle ne change jamais quelles règles s'appliquent. Un champ qu'une règle est en train de masquer est également ignoré par la validation Required, de sorte qu'une condition que personne ne peut voir ne bloque jamais un enregistrement.

> [!TIP]
> **Conditionner uniquement sur des champs frères**
> 
> Une règle ne peut référencer que des champs frères définis sur exactement le même type d'entité. Les conditions inter-entités (par exemple vérifier un paramètre de tenant depuis un champ de personne) ne sont pas autorisées, afin de préserver l'intégrité transactionnelle d'un enregistrement unique.

## Conversion de type de valeur et restauration

Convertir le type de valeur déclaré d'un champ est une opération distincte, accessible via sa propre action du menu de ligne plutôt que via le formulaire de modification — elle change la façon dont les réponses déjà stockées sont représentées, pas seulement l'apparence que prendront les futures réponses. Seules neuf paires de types précises sont autorisées ; toute autre paire est refusée d'emblée, y compris toute paire impliquant un type de référence, File, Image ou RichText.

| Catégorie de sécurité | Paires de types prises en charge | Garantie de préservation des données |
| --- | --- | --- |
| Sans perte | Text → LongText, Number → Text, Number → LongText, Percent → Text, Rating → Text, Percent → Number, Rating → Number | Chaque valeur existante s'analyse directement dans le type cible sans rien perdre — un nombre mis en forme comme du texte, ou un pourcentage ou une note relue comme un simple nombre. |
| Avec perte (confirmation requise) | LongText → Text, Text → Number | Aucune des deux paires ne tronque quoi que ce soit. LongText → Text refuse l'opération entière dès qu'une seule valeur stockée dépasse le plafond propre à Text de 4 000 caractères, en nommant sa longueur réelle. Text → Number refuse l'opération entière dès qu'une seule valeur stockée échoue à s'analyser comme un nombre. Dans les deux cas, une seule ligne défectueuse bloque toutes les lignes — il n'existe aucune conversion partielle qui changerait certains enregistrements en laissant les autres tels quels. |
| Non proposée | Toute autre paire — 453 des 462 possibles, y compris toute paire impliquant EntityReference, UserReference, File, Image ou RichText. | Refusée avant même que quoi que ce soit ne s'exécute. Une valeur de type référence ou média n'a aucune forme textuelle ou numérique sensée vers laquelle convertir, et le sens inverse n'a rien de réel vers quoi pointer. |

> [!NOTE]
> **Une conversion avec perte s'applique à chaque valeur stockée, de façon permanente**
> 
> Une exécution réussie change toutes les lignes à la fois — il n'existe aucune confirmation séparée par enregistrement, et rien n'est tronqué ni effacé silencieusement en dehors de ce que fait la propre conversion du type cible. Exécutez toujours Usage & impact en premier pour voir combien d'enregistrements seront affectés avant de confirmer.

Avant de rien changer, le serveur vérifie chaque valeur stockée par rapport au type cible, dans une première passe qui n'écrit rien. Si ne serait-ce qu'une seule valeur échouerait à se convertir, l'opération entière est refusée d'emblée, en nommant chaque ligne en échec, et rien n'est changé — c'est tout ou rien, jamais une conversion partielle qui laisserait certaines lignes à l'ancien état et d'autres au nouveau.

> [!NOTE]
> **Restauration par instantané**
> 
> Chaque conversion enregistre un instantané de la valeur antérieure pour chaque ligne avant de la modifier. Un Super Admin peut restaurer une exécution de conversion précise à l'aide de son identifiant d'exécution (job-run id), rétablissant exactement les valeurs antérieures — les instantanés expirent et sont purgés automatiquement au bout de sept jours, de sorte qu'une restauration dispose d'une fenêtre réelle plutôt que d'être disponible indéfiniment.

## Cycle de vie des versions et des brouillons de définition de champ

Les scalaires, options et règles de visibilité en production d'une définition peuvent être clonés dans un brouillon isolé, puis soit publiés — remplaçant la version en production en une seule étape —, soit abandonnés, laissant la version en production intacte dans les deux cas.

| Statut | Signification dans le cycle de vie | Actions disponibles |
| --- | --- | --- |
| Brouillon | Un clone isolé de la définition telle qu'elle se présentait au moment de sa génération — sa propre copie des scalaires, des options et des règles de visibilité. N'est servi sur aucun formulaire d'enregistrement. | Publish, Discard. Rien ne permet actuellement de modifier un brouillon après sa génération — un clone erroné doit être abandonné puis régénéré. |
| Publié | L'unique version active actuellement servie sur chaque formulaire d'enregistrement pour ce champ. | Create Draft (génère un nouveau clone de travail), View History. |
| Déprécié | Une ancienne version publiée, remplacée lors de la promotion d'un brouillon. Ses options et règles clonées lui restent attachées mais sont inertes — l'application des règles ne lit jamais que la version publiée actuelle. | Enregistrement d'audit en lecture seule. Conservé pour l'intégrité de l'historique. |
| Archivé | Un brouillon abandonné, conservé plutôt que supprimé afin que son numéro de version ne puisse jamais être réattribué. | Référence historique uniquement. |

> [!WARNING]
> **Un brouillon est un instantané, pas un miroir en direct**
> 
> Un brouillon ne suit pas les modifications apportées à la version en ligne pendant qu'il reste ouvert — il ne conserve que l'état de la version en ligne au moment de sa création. La publication ne fusionne pas les deux : elle remplace entièrement la version en ligne par l'instantané du brouillon, annulant silencieusement toute modification en ligne effectuée entre-temps. Publiez un brouillon rapidement, ou recréez-le si la version en ligne a évolué depuis.

Publier un brouillon déprécie la version publiée en place dans le même enregistrement. Le numéro de version s'incrémente toujours, et chaque chargement de formulaire à partir de ce moment sert la nouvelle version publiée.

> [!WARNING]
> **Une publication qui ferait silencieusement perdre toutes les règles de visibilité est refusée**
> 
> Les règles de visibilité sont clonées sur un brouillon au moment de sa génération, et non récupérées à nouveau au moment de la publication — de sorte qu'au moment où une publication a lieu, il n'y a normalement plus rien à perdre. Le seul cas pour lequel ce garde-fou existe est celui où la version sortante porte réellement des règles alors que le brouillon n'en porte aucune : la publication est alors refusée d'emblée, plutôt que de rendre silencieusement visible sans condition chaque champ conditionnellement masqué de ce type d'enregistrement.

## Retirer un champ : désactiver ou supprimer

Ce ne sont pas la même opération, et la différence compte. En cas de doute, désactivez — c'est l'opération réversible.

| Désactiver Active | Supprimer la définition |
| --- | --- |
| ✅ Le champ cesse d'être proposé sur les formulaires de création et de modification |  Refusée à la première tentative si le champ contient des réponses |
| ✅ Chaque réponse déjà stockée est conservée, intacte |  Détruit ces réponses une fois le délai de rétention écoulé, si vous confirmez |
| ✅ C'est réversible — réactiver Active restaure le champ tel qu'il était |  Libère la clé, de sorte qu'un nouveau champ pourrait plus tard la réutiliser — sans aucune des anciennes réponses |
| ✅ C'est enregistré dans l'historique comme Deactivated, et peut être Reactivated plus tard |  Est enregistrée dans l'historique comme Deleted, et peut être Restored tant qu'elle est récupérable |

## Historique de définition

L'entrée History du menu de ligne d'un champ ouvre une boîte de dialogue listant ce qui est arrivé à la définition de ce champ, du plus récent au plus ancien, avec la personne qui l'a fait et quand. Un changement effectué par le système plutôt que par une personne est attribué au système. Les entrées sont paginées, et la boîte de dialogue indique le nombre total de changements.

| Événement | Ce que cela signifie |
| --- | --- |
| Created | Le champ a été défini. |
| Updated | Quelque chose sur la définition a changé — un libellé, un indicateur, le validateur, les options. |
| Deactivated | Active a été désactivé, retirant le champ sans toucher à ses réponses. |
| Reactivated | Active a été réactivé. |
| Deleted | La définition a été supprimée et reste récupérable. |
| Restored | Une définition supprimée a été restaurée. |
| Purged | La définition a été retirée de façon permanente et n'est plus récupérable. La boîte de dialogue le marque explicitement afin que cela ne soit pas lu comme une suppression ordinaire. |

Chaque entrée précise aussi quelle partie du champ elle concerne, car un champ est plus qu'une seule ligne.

| Partie | Ce que cela signifie |
| --- | --- |
| Field | Le champ lui-même. |
| Definition | L'enregistrement de définition qui le sous-tend. |
| Version | Une version de la définition. |
| Option | Une entrée de la liste d'options du champ. |
| Visibility rule | Une règle conditionnelle d'affichage ou de masquage attachée au champ, gérée via la boîte de dialogue Visibility Rules. |

> [!WARNING]
> **L'historique couvre la définition, jamais les réponses**
> 
> Cette boîte de dialogue ne vous dira pas qui a changé la nationalité d'une personne précise, et ce n'est pas son but. Y lister les changements de valeur en ferait une copie lisible des données de champs de tout le monde, contournant d'un coup la sécurité au niveau du champ et toute autre règle de visibilité. Seuls les changements côté définition sont éligibles, et les enregistrements porteurs de valeurs sont exclus nommément plutôt que par simple omission.

> [!NOTE]
> **Si l'historique indique que le module n'est pas disponible**
> 
> C'est une caractéristique du déploiement plutôt qu'un défaut du champ : le magasin d'audit vit dans un autre module, et ce déploiement fonctionne sans lui. Aucun historique n'a non plus été enregistré pour cette période. Cela relève de qui administre le déploiement, pas de quelque chose que vous pouvez corriger depuis l'écran. L'historique d'un champ global de plateforme est en outre réservé aux administrateurs de la plateforme, et affiche un message différent.

## Utilisation et impact

L'entrée Usage & impact du menu de ligne indique ce que le champ porte réellement avant que vous ne le changiez ou ne le supprimiez. Lisez toute la boîte de dialogue plutôt qu'un seul chiffre.

| Ce qu'elle montre | Ce que cela signifie |
| --- | --- |
| Valeurs stockées | Combien de réponses existent pour ce champ. |
| Valeurs dans l'ancien magasin | Réponses encore détenues dans l'ancien stockage antérieur au magasin de valeurs actuel. Comptées séparément afin qu'une migration en cours soit visible plutôt que masquée. |
| Options | Combien d'options contient la liste du champ, pour un champ Select ou MultiSelect. |
| Par type d'enregistrement | Le même décompte de réponses ventilé par type d'enregistrement qui les détient, afin que vous puissiez voir où se trouve réellement la donnée. |
| Organisations détenant des valeurs | Pour un champ global de plateforme, combien d'espaces de travail détiennent des réponses pour lui. C'est le chiffre qui rend une suppression véritablement lourde de conséquences. |
| L'avis de portée en haut | Indique si les décomptes ci-dessous couvrent uniquement votre espace de travail ou toute la plateforme. Les deux diffèrent d'ordres de grandeur pour un champ hérité, et rien dans un simple chiffre ne vous dit lequel vous regardez. |

> [!WARNING]
> **Lisez l'avertissement, pas le chiffre**
> 
> La ligne « ceci détruira des données » provient du propre verdict du serveur, jamais du chiffre affiché à l'écran. Un champ global de plateforme est mesuré à travers chaque espace de travail qui en a hérité, il peut donc afficher zéro dans votre propre espace de travail tout en vous avertissant — à juste titre. C'est l'avertissement qu'il faut croire.

## Supprimer sans détruire de données

Supprimer un champ contenant des réponses nécessite deux étapes délibérées. Un champ sans réponse n'en nécessite qu'une.

### Step 1: Ouvrez d'abord Usage & impact

Voyez combien de réponses existent et où elles se trouvent. Si le chiffre vous surprend, arrêtez-vous ici — désactiver le champ est presque toujours la meilleure option.

### Step 2: Choisissez Delete

Si le champ contient des réponses, la suppression est refusée avec un conflit, et la boîte de dialogue explique exactement ce qui serait perdu, en nommant le nombre de valeurs stockées et le nombre de types d'enregistrement.

### Step 3: Confirmez la suppression destructrice

Confirmer depuis l'intérieur de cette boîte de dialogue est ce qui fait réellement avancer les choses. C'est un acte distinct et explicite plutôt qu'un second clic sur le même bouton, de sorte qu'un champ contenant des données ne peut pas être supprimé par élan.

### Step 4: Ou supprimez un champ vide en une seule étape

Un champ sans réponse se supprime sans avertissement et sans étape supplémentaire, car il n'y a rien à perdre.

Une suppression confirmée détruit les réponses stockées une fois le délai de rétention écoulé, pas instantanément. Jusque-là, la définition peut encore être Restored, et l'historique enregistre à la fois la suppression et la restauration. Passé ce délai, les réponses ont disparu et l'entrée d'historique se lit comme Purged.

## Exporter les définitions vers une feuille de calcul

L'action Export dans l'en-tête de la page Champs personnalisés télécharge une feuille de calcul des définitions que vous pouvez voir, une ligne par champ avec des en-têtes sur la première ligne. Voici les 18 colonnes.

| Colonne | Contient |
| --- | --- |
| Entity type | Le type d'enregistrement contre lequel le champ est défini. |
| Key | La clé machine du champ. |
| Label (EN) | Le libellé anglais. |
| Label (AR) | Le libellé arabe, vide si aucun n'a été défini. |
| Value type | L'un des vingt-deux types de valeur. |
| Required | Si le champ est obligatoire. |
| Active | Si le champ est encore proposé sur les formulaires. |
| Sort order | La position du champ parmi les champs personnalisés du type d'enregistrement. |
| Options (EN) | Les options en anglais, pour un champ Select ou MultiSelect. |
| Options (AR) | Les options en arabe, alignées avec les anglaises. |
| Sensitivity | Le libellé de classification défini sur la définition. |
| Included in exports | Le paramètre Include in exports, rapporté comme Yes ou No. Il ne sert jamais à filtrer ce fichier — un export de définitions qui omettrait des lignes masquerait précisément les champs qu'un administrateur a le plus besoin d'auditer. |
| Validator | Le validateur attaché, pour un champ Text. |
| Validator parameter | Le paramètre du validateur, lorsqu'il en prend un. |
| Placeholder (EN) | Le texte indicatif anglais. |
| Placeholder (AR) | Le texte indicatif arabe. |
| Scope | Platform pour un champ global, Organisation pour un champ d'espace de travail. |
| Created (UTC) | Quand la définition a été créée, en UTC. |

Les colonnes oui/non sont écrites comme les mots Yes et No plutôt que comme des booléens de tableur, afin qu'elles survivent à une ouverture dans une autre langue et continuent de se lire comme prévu.

> [!NOTE]
> **Les libellés qui ressemblent à des formules restent du texte**
> 
> Chaque cellule est écrite comme du texte inerte, jamais comme une formule. Un champ libellé =SUM(A1) arrive dans le fichier comme les caractères littéraux, pas comme un calcul — et il en va de même pour un libellé commençant par +, -, @, ou une tabulation suivie de =. C'est catégorique plutôt qu'un filtrage de cas connus.

> [!NOTE]
> **Trois limites de l'export**
> 
> Il contient des définitions et jamais les réponses de qui que ce soit — un export des valeurs séparé, avec sa propre adresse et son propre bouton dans l'en-tête, est l'endroit où vivent les réponses elles-mêmes (voir Limites et comportements). Au-delà de 10 000 définitions, il refuse purement et simplement, en vous invitant à restreindre l'export à un seul type d'enregistrement, plutôt que de vous remettre un fichier tronqué qui paraîtrait complet. Et les 18 colonnes ci-dessus constituent tout le fichier : le Target Entity Type épinglé d'un champ de référence n'en fait pas partie, donc une définition exportée n'enregistre pas ce vers quoi pointe son champ. Les champs qui vous sont restreints sont absents du fichier plutôt que vides.

## Les deux écrans de référence

Les deux sont accessibles depuis des liens dans l'en-tête de la page Champs personnalisés, les deux sont en lecture seule, et les deux sont verrouillés derrière la même permission de consultation que l'écran Champs personnalisés lui-même. Aucun n'a sa propre entrée de menu latéral, ce qui est délibéré.

### Types de valeur

Un tableau des vingt-deux types de valeur avec, pour chacun, une description de son usage, s'il prend un texte indicatif, s'il possède une liste d'options, et s'il prend en charge un validateur. À utiliser pour répondre à « quels types existent » sans ouvrir de formulaire de définition. Text est la seule ligne montrant une prise en charge de validateur, et les quatre types en forme de référence ne montrent aucune liste d'options qui leur soit propre — ce qu'ils proposent provient d'un autre module, ou d'un fichier téléversé, plutôt que d'une liste que vous rédigez.

### Types d'entité

Une liste de chaque type d'enregistrement auquel un champ personnalisé peut être rattaché : son nom d'affichage, sa clé, et le module qui le possède.

Elle montre aussi deux colonnes d'écran distinctes plus un statut, ce qui n'est pas une redondance. L'une indique ce que la plateforme prétend au sujet de cette application ; l'autre indique ce que cette application possède réellement. La colonne de statut indique si les deux concordent, et une ligne indiquant Out of Sync est un véritable défaut qui mérite d'être signalé — cela signifie soit qu'un champ cible un type d'enregistrement que personne ne peut afficher, soit un écran dont la plateforme ignore l'existence.

> [!NOTE]
> **Types d'enregistrement API uniquement**
> 
> Un type d'enregistrement sans écran dans cette application reste une cible légale pour un champ personnalisé. Il est listé après ceux adossés à un écran sur le formulaire de définition, avec un suffixe API only. Un champ défini contre l'un d'eux est accessible via l'API et n'a nulle part où s'afficher dans l'interface — ce qui est très bien si c'était l'intention, et une énigme sinon.

---

## See Also

- [Sécurité au niveau du champ](../../technical-docs/09-modules/custom-fields)
- [Limites et comportements](../../technical-docs/09-modules/custom-fields)

