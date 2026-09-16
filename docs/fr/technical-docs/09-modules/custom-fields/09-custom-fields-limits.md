# Limites et comportements

Chaque plafond fixe et chaque limitation délibérée des champs personnalisés, avec pour chacune la raison de son existence — pour que personne ne passe un après-midi à chercher un paramètre qui n'existe pas.

Cette page rassemble chaque limite qu'un administrateur de champs personnalisés peut raisonnablement rencontrer, et explique pourquoi chacune est ce qu'elle est. Tout ici décrit le comportement actuel plutôt qu'une promesse sur l'avenir. Une limite énoncée clairement coûte moins cher qu'une limite découverte à quatre heures de l'après-midi.

## Les chiffres fixes

Ce sont des constantes du produit. Aucune ne peut être relevée ou abaissée pour un champ individuel, et seule la dernière varie réellement.

| Limite | Valeur | Configurable ? |
| --- | --- | --- |
| Longueur du champ Text, en caractères | 4,000 | Non |
| Longueur du champ LongText, en caractères | 10,000 | Non |
| Sélections MultiSelect par valeur | 19 | Non |
| Échelle de Rating, nombres entiers uniquement | 1 – 5 | Non |
| Plage de Percent, bornes incluses | 0 – 100 | Non |
| Chiffres du téléphone, après le + initial | 8 – 15 | Non |
| Longueur du code de devise, lettres majuscules | 3 | Non |
| Borne supérieure de Duration | Aucune | Non |
| Enregistrements par page dans un sélecteur de référence | 20 | Non |
| Plus grande page qu'un sélecteur de référence puisse demander | 100 | Non |
| Groupes de champs par type d'enregistrement dans une réorganisation | 100 | Non |
| Définitions par export en feuille de calcul | 10,000 | Non |
| Champs personnalisés par espace de travail | Quota du forfait — zéro sur l'édition Free | Défini par votre forfait |

## Comportements des validateurs

| Comportement | Pourquoi |
| --- | --- |
| Les validateurs ne s'attachent qu'aux champs Text. | L'argument de sécurité des motifs intégrés a été établi pour une saisie de texte mono-ligne. L'étendre à une saisie de forme différente exigerait de refaire cette analyse, et ce n'est pas quelque chose à glisser discrètement dans une version. Un champ Text avec un validateur est la réponse quand vous avez besoin d'une adresse e-mail avec des contraintes supplémentaires. |
| Attacher un validateur ne revérifie jamais les réponses déjà enregistrées. | La validation ne s'exécute qu'à un seul endroit : le chemin d'enregistrement. Rien ne parcourt les données historiques quand un validateur est nouvellement attaché, donc un champ peut légitimement contenir des valeurs que son validateur actuel refuserait, jusqu'à ce que quelqu'un les ressaisisse. |
| Une valeur composée uniquement d'espaces échappe entièrement à la validation, sauf si le champ est Obligatoire. | La vérification de vide s'exécute avant toute vérification de type ou de validateur. Sur un champ facultatif, une valeur composée uniquement d'espaces est donc stockée comme effacée sans aucune erreur de validateur. Marquez le champ Obligatoire si une réponse vide doit être refusée. |
| Il n'existe nulle part de zone de motif ou d'expression régulière. | Un motif écrit à la main peut être conçu pour consommer un temps de traitement énorme sur une saisie courte, transformant un formulaire de saisie en moyen de mettre le système à genoux. Les 13 vérifications sélectionnées existent précisément pour que personne n'ait à en rédiger une. |
| La liste des définitions ne peut être ni filtrée ni recherchée par validateur. | Aucune vue de ce type n'a été construite. Pour voir quel validateur utilise un champ, ouvrez le formulaire de définition de ce champ. |
| Il n'existe aucune référence consultable de validateurs à l'intérieur du produit. | Les types de valeur et les types d'enregistrement ont chacun reçu un écran de référence en lecture seule ; pas les validateurs. La liste déroulante du formulaire de définition d'un champ Text est la seule liste disponible dans le produit. |
| Les vérifications d'identité égyptienne et émiratie contrôlent la structure mais pas un chiffre de contrôle. | Aucun des deux pays ne publie d'algorithme de chiffre de contrôle, et les hypothèses communautaires trouvées lors des recherches se contredisaient entre elles. Un algorithme erroné rejetterait de véritables identités valides, ce qui est pire que de ne pas vérifier du tout le dernier chiffre. |
| Postal Code ne prend pas en charge les Émirats arabes unis. | Les Émirats arabes unis n'ont aucun système de code postal national, il n'y a donc rien à quoi comparer une valeur. Tenter de l'utiliser est refusé avec son propre message explicatif plutôt qu'un message générique. |

## Comportements des types de valeur

| Comportement | Pourquoi |
| --- | --- |
| La clé, le type d'enregistrement et la portée d'un champ ne peuvent jamais être changés une fois enregistrés. | Renommer la clé, changer le type d'enregistrement visé ou changer la portée après coup rendrait chaque réponse déjà stockée ambiguë quant à sa signification. Le type de valeur est la seule exception, avec une échappatoire étroite : neuf paires de types précises peuvent être converties après coup — voir Gestion des champs — tout le reste signifie encore supprimer et recréer. |
| Une réponse MultiSelect se relit dans l'ordre de sélection, pas dans l'ordre des options. | Conserver l'ordre de sélection est ce qui permet à la valeur de survivre fidèlement à l'aller-retour. Le coût est qu'une colonne de liste affichant cette réponse ne suit pas nécessairement l'ordre dans lequel vous avez rédigé les options. |
| LongText vous laisse taper au-delà de son plafond de 10 000 caractères. | Le compteur à l'écran passe au rouge, mais il n'existe aucun blocage avant soumission comme celui que MultiSelect applique à une vingtième sélection. Le refus vient de l'enregistrement. |
| Un code de devise n'est vérifié que sur sa forme. | Il n'existe dans le produit aucune liste faisant autorité de véritables codes de devise à laquelle comparer, et un espace de travail peut légitimement avoir besoin de n'importe lequel des quelque 180 codes réels. Trois lettres majuscules constituent donc toute la vérification, et un code bien formé mais inexistant tel que ZZZ passe. |
| Currency stocke un montant simple, jamais des unités mineures. | Cela suit la même convention que tout autre montant monétaire du produit. 100.50 est stocké comme 100.50, jamais comme 10050 — ce qui compte si vous lisez un jour les données brutes ou construisez un rapport dessus. |
| L'unité de Duration est toujours la minute, et elle n'a aucun maximum. | La minute est la convention déjà utilisée par les parties planification et réservation du produit pour les données de type durée, et le formulaire libelle l'unité visiblement plutôt que de laisser un nombre nu. Seules les valeurs négatives sont refusées ; il n'y a aucune borne supérieure ni aucun moyen par champ d'en définir une. |
| Un champ Rating non touché affiche son curseur sur 1 tout en étant vide. | Un curseur a toujours besoin d'un nombre réel pour positionner sa poignée. Rien n'est soumis tant que quelqu'un ne l'a pas réellement déplacé, donc le champ s'enregistre véritablement comme vide — mais il ressemble à un 1 tant qu'on ne le sait pas. |
| Un Rating de 0 est refusé plutôt que traité comme non noté. | Non noté signifie que le champ a été laissé véritablement vide. Un 0 explicitement soumis est une valeur réelle qui échoue à la vérification de 1 à 5 exactement comme le ferait un 6, et reçoit le même message. |
| Phone valide la forme, pas si le numéro pourrait réellement exister. | Le serveur ne vérifie que la grammaire internationale. Le sélecteur du formulaire vérifie en plus les chiffres par rapport au plan de numérotation réel du pays sélectionné, donc l'écart n'est accessible que depuis une requête qui contourne le formulaire — une limitation acceptée de qualité de donnée plutôt qu'une limitation de sécurité. |
| Le drapeau de pays affiché par Phone peut être erroné sur un indicatif partagé. | Certains indicatifs sont partagés par plusieurs pays, et il n'existe aucune colonne de pays séparée — le drapeau est déduit du numéro lui-même. Le numéro stocké n'est pas affecté ; seul le drapeau à côté peut désigner le mauvais pays au sein d'un indicatif partagé. |
| Color n'unifie jamais les formes à trois et à six chiffres. | Les deux sont valides et persistent toutes deux exactement telles que soumises, de sorte que la même couleur peut être stockée de deux façons selon les enregistrements. Seule la casse est normalisée, toujours en minuscules. |
| Time est stocké comme du texte canonique plutôt que comme une heure de base de données. | Un choix de stockage délibéré, fait pour éviter de reproduire un problème de tri connu que subit une colonne d'heure existante ailleurs dans le produit sur une base de données. Une saisie sans zéros de tête est acceptée et normalisée, de sorte que deux écritures de la même heure convergent toujours. |
| Percent stocke le nombre que vous diriez à voix haute, pas une fraction. | 25 est stocké comme 25 et affiché comme 25%. Ce n'est jamais 0.25, et l'affichage ajoute simplement le signe plutôt que de faire tourner un formateur basé sur les fractions, spécifiquement pour qu'un 25 ne puisse jamais s'afficher comme 2500%. |
| Text ne supprime pas les espaces qui l'entourent ; Select le fait. | Une valeur Text est stockée exactement telle que soumise, car un espace en début ou en fin peut avoir un sens dans du texte libre. Une valeur Select est épurée des deux côtés avant d'être comparée aux options, de sorte qu'une espace égarée ne provoque jamais un rejet inattendu. |
| Un long texte arabe peut être refusé en dessous du plafond de caractères annoncé sur une base de données. | Le plafond de 4 000 caractères de Text est un décompte de caractères exact sur deux des trois bases de données prises en charge. Sur la troisième, il est compté en octets, donc un texte multi-octets — l'arabe compris — peut atteindre la limite plus tôt. Utilisez LongText si vous êtes proche de cette limite. |

## Comportements des références

| Comportement | Pourquoi |
| --- | --- |
| Une référence ne stocke jamais le nom de l'enregistrement qu'elle cible. | Un nom stocké se trouverait à l'intérieur de l'enregistrement portant le champ, et serait donc lisible par quiconque peut lire cet enregistrement — alors que le nom lui-même est protégé par la propre permission de la cible. Il n'existe aucun paramètre pour activer cela, et il n'y en aura pas. Le bénéfice compensatoire est qu'un nom corrigé sur son propre enregistrement est corrigé partout où il est référencé, immédiatement. |
| L'identité de l'enregistrement référencé est opaque et doit faire l'aller-retour inchangée. | C'est la clé d'un autre module, chiffrée pour le transport, et rien dedans n'est destiné à être lu ou remanié. Un seul caractère modifié, et le produit signale à juste titre que la référence stockée est mal formée. Renvoyez exactement la chaîne que vous avez reçue. |
| Une référence est écrite sous les deux mêmes noms que ceux sous lesquels elle est lue. | Il n'existe aucune asymétrie entre la forme de lecture et la forme d'écriture. Quiconque intègre avec l'API des valeurs doit reprendre les deux noms de propriété qui lui ont été donnés ; inventer un nom différent pour l'identité à l'entrée produit un enregistrement ne portant aucun pointeur du tout, ensuite refusé comme référence incomplète. |
| Une référence qui ne s'affiche pas indique lequel de cinq événements s'est produit. | Aucune permission, enregistrement disparu, valeur mal formée, une recherche qui vient d'échouer, et un type d'enregistrement pour lequel cette installation ne peut pas répondre : cinq problèmes différents avec cinq remèdes différents. Les rendre tous comme un champ vide est ce qui laisserait un pointeur vers un enregistrement supprimé passer inaperçu pendant un an. |
| « Supprimé » et « dans un espace de travail que vous ne pouvez pas voir » sont une seule réponse. | Les distinguer permettrait à quelqu'un de tester des identités une par une pour découvrir ce qui existe dans un autre espace de travail. « Vous n'êtes pas autorisé à consulter ce type d'enregistrement » est distingué des deux, car cela décrit le propre accès du lecteur et ne révèle rien. |
| Supprimer un enregistrement référencé efface chaque pointeur vers lui et conserve chaque ligne de valeur. | Les deux éléments de chaque réponse concernée sont effacés ensemble, jamais l'un sans l'autre. Rien n'est supprimé : la réponse conserve sa ligne, sa version et son historique, de sorte que le champ se lit ensuite comme véritablement vide plutôt que comme cassé. |
| Rien ne liste les références qui pointent vers un enregistrement donné. | Il n'existe nulle part de vue « qu'est-ce qui pointe vers ceci ? », et supprimer un enregistrement ne vous avertit pas du nombre de pointeurs qu'il s'apprête à effacer. L'effacement est silencieux parce qu'il est sûr, pas parce qu'il est caché. |
| Seuls trois types d'enregistrement peuvent actuellement être référencés. | Membres du personnel, comptes utilisateurs et personnes de tiers — les types dont le module propriétaire fournit une liste consultable et vérifiée par permission. Tout le reste est refusé plutôt que répondu par une liste vide, car une liste vide ressemble à un résultat correct et dirait « il n'en existe aucun » alors que la vérité est « cela ne peut pas être demandé ». |
| Les enregistrements d'administrateur ne peuvent absolument pas être référencés. | Un administrateur peut n'appartenir à aucun espace de travail — un administrateur de plateforme n'en a aucun — de sorte qu'un pointeur vers l'un d'eux pourrait franchir toutes les limites d'espace de travail du produit. Un champ User Reference en refuse un purement et simplement, et le formulaire de définition n'en propose jamais. |
| Laisser un champ de référence non épinglé est un état permanent et pris en charge. | Cela signifie « tout type que cette personne peut référencer », et chaque réponse enregistre le type qu'elle a choisi. Cela ne doit jamais être lu comme « rien de configuré, donc rien de valide » — le formulaire d'enregistrement le gère en demandant d'abord le type d'enregistrement, puis l'enregistrement. |
| Un champ non épinglé et rempli n'offre aucun moyen de changer le type d'enregistrement. | Le propre type de la réponse stockée est utilisé pour le sélecteur, donc reprendre une sélection se limite à ce type. Vider le champ fait revenir le contrôle de type. Une limite réelle plutôt qu'un défaut, et la manifestation de cette fonctionnalité la plus susceptible d'être signalée comme telle. |
| Un type cible épinglé ne figure pas dans l'export des définitions. | La feuille de calcul compte 18 colonnes et aucune n'est le type cible, donc une définition exportée n'enregistre pas ce vers quoi pointe son champ. |
| Un champ de référence contient exactement un pointeur. | Il n'existe aucun type de référence à valeurs multiples. Deux réponses signifient deux champs, et Multi-Select ne peut pas pointer vers des enregistrements — ses réponses sont du texte que vous avez rédigé. |

## Comportements des options

| Comportement | Pourquoi |
| --- | --- |
| Le texte anglais de l'option est la réponse stockée. | Il n'existe aucun code séparé derrière une option, donc renommer l'une d'elles change ce qu'affiche chaque enregistrement existant. Préférez ajouter une nouvelle option et retirer l'ancienne quand la distinction compte. |
| La comparaison des options est exacte et sensible à la casse. | Deux options qui ne diffèrent que par la casse forment une paire légitimement distincte, et ignorer la casse les ferait entrer en collision. Les deux côtés sont d'abord épurés de leurs espaces, donc seules la casse et le contenu comptent. |
| Le libellé arabe d'une option est réservé à l'affichage. | Les deux listes de libellés sont associées ligne par ligne, et c'est la liste anglaise qui est écrite sur l'enregistrement et validée contre elle. Un lecteur arabophone voit de l'arabe à l'entrée comme à la sortie ; la donnée sous-jacente reste une valeur unique et cohérente. |
| La liste d'options intégrée d'un champ lui est propre — en partager une est une étape distincte et délibérée. | Rédiger une liste Options sur un champ la garde privée à ce champ ; elle n'est pas automatiquement réutilisée ailleurs. Une liste de pays dont ont besoin trois champs n'a toutefois plus besoin d'être écrite et maintenue trois fois — liez plutôt les trois au même Option Set partagé et versionné, et une modification ultérieure de ce jeu met à jour tous les champs liés ensemble. |

## Comportements des groupes de champs

| Comportement | Pourquoi |
| --- | --- |
| La clé stable d'un groupe ne peut jamais être changée, par personne. | Le schéma exporté nomme un groupe par cette clé, donc un renommage transformerait silencieusement une future réimportation d'une mise à jour en une création, contre un ensemble déjà livré. Une clé incorrecte signifie recréer le groupe. |
| La réorganisation refuse plus de 100 groupes sur un même type d'enregistrement. | Une requête de réorganisation transporte tout l'ensemble d'un coup. Au-delà de 100, aucun groupe de ce type d'enregistrement ne peut plus être déplacé du tout — l'écran le signale plutôt que d'échouer de façon générique. |
| Un espace de travail ne peut pas positionner son groupe par rapport à un groupe global. | La réorganisation est tout ou rien et refuse tout groupe que l'appelant ne possède pas, donc les propres groupes d'un espace de travail sont renumérotés à partir de zéro. Ces numéros peuvent entrer en collision avec ceux d'un groupe global, l'égalité se départage sur le libellé anglais, et l'effet visible est que déplacer votre groupe tout en haut peut le laisser en dessous d'un groupe global. |
| Les groupes de champs ont besoin de leurs propres permissions. | Ils sont verrouillés séparément des définitions de champs, y compris une permission distincte pour la réorganisation. Un rôle détenant toutes les permissions de champs personnalisés ne les obtient pas automatiquement, et sans elles, le lien et le sélecteur sont simplement absents. |
| Un groupe appartient à exactement un type d'enregistrement. | Rien n'est listé tant que vous n'avez pas choisi un type d'enregistrement, et changer le type d'enregistrement d'un champ efface son groupe, car un groupe d'un type n'est jamais valide pour un autre. |
| Dans une base de données mise à niveau, l'unicité de la clé stable repose sur la vérification applicative. | Les groupes qui existaient avant les clés stables portent une clé vide jusqu'à l'exécution d'un rétro-remplissage, et la contrainte d'unicité au niveau de la base de données reste désactivée tant que cela ne s'est pas produit partout — sinon elle rejetterait la seconde de ces clés vides. |

## Comportements de sécurité et de classification

| Comportement | Pourquoi |
| --- | --- |
| Sensitivity est un libellé, pas un contrôle d'accès. | Il est stocké, restitué et exploitable en reporting, et il ne change rien à qui peut lire une valeur. La sécurité au niveau du champ est le mécanisme qui restreint l'accès, et les deux sont indépendants. |
| Les restrictions sont indexées par ressource de permission, pas par type d'enregistrement. | C'est la même ressource qui protège déjà l'enregistrement lui-même, donc une seule liste de champs restreints couvre à la fois les champs intégrés d'un écran et ses champs personnalisés. Les noms sont comparés sans tenir compte de la casse. |
| Un champ restreint est absent, pas vide. | Afficher un espace réservé révélerait qu'une valeur existe, ce qui est déjà une information. La conséquence est qu'un champ restreint est indissociable d'un champ qui n'a jamais été défini — à retenir quand quelqu'un signale un champ manquant. |
| Écrire dans un champ restreint refuse tout l'enregistrement. | Ignorer silencieusement le seul champ concerné et rapporter un succès est l'échec le plus difficile à remarquer. Le refus se déclenche aussi quand la valeur soumise est égale à celle stockée, de sorte que personne ne peut sonder une valeur masquée en testant ce qui est accepté. |
| Obligatoire et restreint ne peuvent pas être combinés. | Quelqu'un qui ne peut pas voir un champ ne pourrait jamais le satisfaire, donc l'enregistrement lui serait impossible à sauvegarder. Les deux sens sont refusés, quel que soit celui tenté en premier, et le message nomme le champ. |
| L'historique de définition n'affiche jamais les changements de valeur. | Les inclure ferait de la boîte de dialogue une copie lisible des données de champs de tout le monde, contournant d'un coup la sécurité au niveau du champ et toute autre règle de visibilité. Les enregistrements porteurs de valeurs sont exclus nommément plutôt que par simple omission. |

## Comportements d'export et de portabilité

| Comportement | Pourquoi |
| --- | --- |
| L'export en feuille de calcul contient des définitions, jamais des réponses. | C'est par conception un export de définitions — un export des valeurs séparé existe, avec sa propre adresse et son propre bouton dans l'en-tête, pour les réponses elles-mêmes, plafonné à 10 000 cellules plutôt que tronqué au-delà. |
| Au-delà de 10 000 définitions, l'export refuse plutôt que de tronquer. | Un fichier silencieusement tronqué est pire qu'aucun fichier, car il paraît complet. Le refus vous invite à restreindre l'export à un seul type d'enregistrement. |
| Les champs qui vous sont restreints sont absents du fichier, pas vides. | La sécurité au niveau du champ s'applique à l'export exactement comme à l'écran, et une colonne vide révélerait quand même que le champ existe. |
| L'export en feuille de calcul est à sens unique, et l'unique chemin de création en masse que ce produit ait jamais proposé est désactivé. | La feuille de calcul exportée est un rapport destiné à la lecture, pas un modèle réimportable. Un import d'ensemble de schéma portable, au format JSON, existe — avec sa propre boîte de dialogue, sa propre adresse, son propre tableau de résultats par groupe — mais chaque appel qui lui est fait est refusé avec un 409 par un interrupteur de confinement délibéré et permanent, aux côtés de l'export de schéma correspondant. La création de champs en masse n'est pas disponible dans le produit aujourd'hui, du fait de la conception même de cet interrupteur plutôt que par omission. |
| Chaque cellule exportée est écrite comme du texte. | Un libellé commençant par =, +, - ou @ arrive comme des caractères littéraux plutôt que comme une formule de tableur. C'est catégorique plutôt qu'un filtrage de cas connus, de sorte que rien qui ressemble à un calcul ne puisse en devenir un. |

## Où les champs apparaissent, et où ils n'apparaissent pas

| Comportement | Pourquoi |
| --- | --- |
| Certains types d'enregistrement n'ont aucun écran du tout. | Ce sont des cibles légales, listées en dernier sur le formulaire de définition avec un suffixe API only. Un champ défini contre l'un d'eux est accessible via l'API et n'a nulle part où s'afficher dans l'interface. |
| Une poignée d'écrans câblent leurs champs personnalisés à la main. | La plupart des écrans récupèrent automatiquement les champs personnalisés. Quelques-uns dont les interfaces de création et de modification précèdent ce mécanisme — parmi eux les webhooks, les modèles de message, les forfaits de tenant, les définitions de plugin, les prospects et les thèmes — implémentent eux-mêmes la même section Champs personnalisés. Le comportement devrait être identique ; si ce n'est pas le cas, cela mérite d'être signalé. |
| Les demandes de personne concernée ne prennent les champs personnalisés qu'à la création. | Une demande soumise traverse un flux de révision plutôt que d'être généralement modifiable, il n'existe donc aucun formulaire de modification pour y porter des champs personnalisés. C'est voulu, pas un oubli. |
| La plupart des formulaires de création et de modification d'enregistrement restent des boîtes de dialogue. | La rédaction des champs personnalisés elle-même est sortie d'une boîte de dialogue imbriquée pour rejoindre un panneau latéral, ce qui explique pourquoi ajouter un champ depuis l'intérieur d'un enregistrement n'empile plus deux boîtes de dialogue. Les formulaires d'enregistrement environnants ont été délibérément laissés tels quels — les déplacer est un changement bien plus large, à travers des modules qui n'ont rien à voir avec les champs personnalisés. |
| Les écrans Types de valeur et Types d'entité n'ont aucune entrée de menu latéral. | La navigation du menu latéral est initialisée de façon centralisée, et ces deux écrans en ont été délibérément exclus. Ils sont accessibles depuis des liens dans l'en-tête de la page Champs personnalisés à la place. |

## Ce que le produit ne fait pas

Assez souvent demandé pour mériter d'être énoncé clairement. Aucun de ces points n'est un défaut à signaler.

- Les vingt-deux types de valeur forment l'ensemble complet. Deux éléments qui figuraient autrefois sur cette liste n'y sont plus : File et Image stockent un fichier ou une image téléversés, et RichText stocke une prose mise en forme — voir la page Types de valeur. Rattacher une nouvelle valeur File ou Image n'est cependant pas encore possible depuis le produit ; les deux peuvent être définis dès aujourd'hui, et une valeur existante ne peut être que consultée ou effacée.
- L'export des valeurs refuse plutôt que de tronquer dès qu'une requête dépasserait 10 000 cellules — exportez une tranche d'enregistrements plus étroite plutôt que d'espérer un fichier partiel.
- Il existe un chemin de création en masse, un import d'ensemble de schéma portable au format JSON avec sa propre boîte de dialogue — mais il est actuellement désactivé, refusant purement et simplement chaque appel plutôt que de réellement créer quoi que ce soit, aux côtés de son export de schéma correspondant. Aujourd'hui, en pratique, les champs se créent encore un par un, sur le formulaire.
- Une version d'option set publiée ne déplace pas automatiquement les champs déjà liés à une version antérieure — un administrateur relie chaque champ explicitement. C'est délibéré : suivre automatiquement changerait silencieusement le sens des valeurs déjà enregistrées sous l'ancienne liste.
- Il n'existe aucun affichage ou masquage conditionnel qu'un administrateur puisse configurer. Un champ est soit sur le formulaire, soit non, sous réserve d'Active et de la sécurité au niveau du champ.
- Il n'existe ni calcul, ni valeur par défaut, ni règle inter-champs. Un champ personnalisé enregistre une réponse ; il n'en déduit aucune.

> [!NOTE]
> **Si vous avez besoin de l'un de ces éléments**
> 
> Faites-le savoir à qui possède votre feuille de route produit plutôt que de le contourner d'une façon qui vous coûte des données. Recréer un champ pour changer quelque chose de définitif détruit les réponses déjà stockées pour lui, et c'est précisément l'erreur coûteuse que cette page existe pour prévenir.

---

## See Also

- [Champs personnalisés](../../technical-docs/09-modules/custom-fields)
- [Types de valeur](../../technical-docs/09-modules/custom-fields)

