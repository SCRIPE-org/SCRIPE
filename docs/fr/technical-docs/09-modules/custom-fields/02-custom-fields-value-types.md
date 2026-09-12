# Types de valeur

Les vingt-deux types de valeur des champs personnalisés : ce que chacun stocke, exactement ce qu'il accepte et rejette, des exemples de saisie, et les codes d'erreur que le produit renvoie.

Chaque champ personnalisé a exactement un type de valeur, choisi lors de la définition du champ. Le type de valeur détermine le contrôle qui apparaît sur le formulaire, ce que le produit accepte, comment la valeur est stockée et comment elle s'affiche ensuite. Cette page couvre les vingt-deux, un par un, avec des exemples de saisie acceptés et des exemples de saisie refusés. Dix-huit d'entre eux stockent ce que vous avez tapé ; les quatre autres stockent un pointeur à la place — deux vers un enregistrement situé ailleurs dans le produit, avec une page qui leur est propre, et deux vers un unique fichier ou image téléversé.

> [!WARNING]
> **Changer le type de valeur plus tard est une opération distincte et restreinte**
> 
> Neuf paires de types précises peuvent être converties après coup, depuis la propre action du champ dans le menu de ligne — voir la page Gestion des champs — mais toute autre paire est refusée d'emblée, et il ne faut pas compter sur la conversion pour rattraper un mauvais choix : choisissez le bon type dès le départ chaque fois que possible, car l'issue de loin la plus fréquente d'un mauvais choix reste de supprimer et recréer le champ, perdant du même coup les réponses déjà stockées pour lui.

## Comment une valeur soumise est vérifiée

Chaque enregistrement exécute les quatre mêmes étapes, dans le même ordre, pour chaque type. Connaître cet ordre explique la plupart des surprises.

1. La valeur est-elle vide ? Une valeur absente, une chaîne vide, ou une chaîne composée uniquement d'espaces compte comme vide. Pour MultiSelect, une liste vide compte aussi, et pour DateTime, Currency et les quatre types en forme de référence (EntityReference, UserReference, File, Image), une valeur ne compte comme vide que lorsque ses deux parties sont absentes.
2. Si elle est vide et que le champ est Obligatoire, l'enregistrement est refusé avec VALIDATION_REQUIRED. Si elle est vide et que le champ n'est pas obligatoire, la valeur stockée est effacée et rien d'autre ne s'exécute — ni vérification de type, ni validateur.
3. Si elle n'est pas vide, les règles propres au type s'exécutent : plafonds de longueur, analyse des nombres, vérifications de plage, correspondance avec les options autorisées, vérifications de format.
4. Pour un champ Text auquel un validateur est attaché, et alors seulement, le validateur s'exécute en dernier — après le plafond global de 4 000 caractères et après le plafond de longueur, plus court, propre au validateur.

Un détail à connaître avant de lire un message d'erreur : le message nomme la clé du champ, pas son libellé. Un champ libellé Nationality avec la clé nationality produit « 'nationality' expects a date. », pas « 'Nationality' ».

## Texte et choix

### Texte [Text]

Une seule ligne de texte libre, jusqu'à 4 000 caractères. S'affiche comme un champ de saisie mono-ligne ordinaire.

La seule vérification est le plafond de longueur — sauf si un validateur est attaché, ce qui fait de Text le seul type pouvant porter une vérification de format. La valeur est stockée exactement telle que soumise ; contrairement à Select, Text ne supprime pas les espaces qui l'entourent.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| Egyptian | Acceptée, et stockée exactement telle que soumise. |
| Une valeur longue de 4 500 caractères | Refusée : VALIDATION_MAX_LENGTH. Text s'arrête à 4 000 caractères — utilisez LongText pour tout ce qui est plus long. |
| Trois espaces, sur un champ non Obligatoire | Acceptée, et stockée comme effacée. Une valeur composée uniquement d'espaces compte comme vide, donc un validateur éventuellement attaché ne s'exécute jamais dessus. |
| Trois espaces, sur un champ Obligatoire | Refusée : VALIDATION_REQUIRED. Ici aussi, une valeur composée uniquement d'espaces compte comme vide. |

### Texte long [LongText]

Un contenu libre plus long, jusqu'à 10 000 caractères. S'affiche comme une véritable zone de texte multiligne, pas comme une boîte mono-ligne agrandie.

Seul le plafond de 10 000 caractères s'applique. LongText ne peut pas porter de validateur. Le compteur à l'écran passe au rouge une fois le plafond dépassé, mais il ne vous empêche pas de continuer à taper — le refus survient à l'enregistrement.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| Une description de 6 000 caractères | Acceptée. C'est bien au-delà du plafond de 4 000 caractères propre à Text, qui est la raison d'être de LongText. |
| Une description de 12 000 caractères | Refusée : VALIDATION_MAX_LENGTH, en nommant le plafond de 10 000 caractères. |

### Sélection [Select]

Une réponse choisie dans une liste que vous rédigez vous-même. S'affiche comme une liste déroulante proposant exactement vos options.

La valeur soumise doit correspondre exactement à l'une des options configurées pour le champ. Les deux côtés sont épurés des espaces avant comparaison, et la comparaison est sensible à la casse. Pour une liste d'options Small, Medium, Large :

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| Medium | Acceptée, et stockée telle quelle comme le texte de l'option. |
| « Medium » précédé d'une espace | Acceptée. Les espaces qui l'entourent sont supprimés avant la comparaison. |
| medium | Refusée : VALIDATION_INVALID_FORMAT. La comparaison est sensible à la casse, donc Medium et medium sont des réponses différentes — ce qui signifie aussi que les deux peuvent légitimement exister comme deux options distinctes. |
| Extra-Large | Refusée : VALIDATION_INVALID_FORMAT. Le message cite la valeur rejetée et la clé du champ. |

### Sélection multiple [MultiSelect]

Plusieurs réponses issues du même type de liste, jusqu'à 19. S'affiche comme un champ à sélection multiple avec un compteur en direct « N sur 19 sélectionnées ».

Chaque réponse soumise doit être l'une des options configurées pour le champ, aucune réponse ne peut se répéter, et il ne peut y en avoir plus de 19. L'ordre de sélection est conservé de bout en bout. Pour une liste d'options Red, Green, Blue, Yellow :

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| Blue, puis Red | Acceptée, et relue dans l'ordre de sélection — Blue d'abord, puis Red — sans être retriée dans l'ordre où les options étaient listées. |
| 20 sélections | Refusée : VALIDATION_MAX_LENGTH, en nommant le plafond de 19. Le sélecteur lui-même rend la vingtième option impossible à choisir, donc atteindre ce cas nécessite une requête qui contourne le formulaire. |
| Red, puis Red à nouveau | Refusée : VALIDATION_UNIQUE. Une réponse répétée est rejetée plutôt que silencieusement réduite à une seule. |
| Purple | Refusée : VALIDATION_INVALID_FORMAT — Purple ne fait pas partie des options du champ. |
| Une liste explicitement vide | Traitée comme vide : effacée si le champ est facultatif, refusée avec VALIDATION_REQUIRED s'il est obligatoire. |

## Nombres et mesures

### Nombre [Number]

Tout nombre, entier ou décimal, positif ou négatif, avec jusqu'à six décimales.

La seule vérification est que la valeur s'analyse comme un nombre. Aucune règle de minimum, de maximum, de précision ou d'arrondi n'est appliquée : choisissez Number lorsque véritablement n'importe quel nombre est une réponse valide — et choisissez Percent, Rating, Currency ou Duration lorsque ce n'est pas le cas.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 42 | Acceptée. |
| -17.5 | Acceptée. Les valeurs négatives sont parfaitement valides pour ce type. |
| 1.2345678 | Acceptée, et stockée avec six décimales. Toute précision plus fine n'est pas conservée. |
| "about 40" | Refusée : VALIDATION_INVALID_FORMAT — le message indique « expects a number ». Un nombre écrit en toutes lettres n'est pas analysé. |

### Pourcentage [Percent]

Un pourcentage compris entre 0 et 100 inclus, décimales autorisées. S'affiche comme un simple champ de saisie numérique, puis se présente ensuite comme le nombre suivi du signe %.

La valeur doit s'analyser comme un nombre et se situer entre 0 et 100. Elle est stockée exactement telle que saisie — c'est le détail à bien maîtriser si vous lisez un jour les données brutes ou construisez un export.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 25 | Acceptée, et affichée ensuite comme 25%. |
| 33.5 | Acceptée, et affichée comme 33.5%. Les fractions de point de pourcentage sont conservées exactement. |
| 0.25 | Acceptée — mais cela signifie un quart d'un pour cent, affiché comme 0.25%. Percent stocke le nombre que vous diriez à voix haute, jamais une fraction entre 0 et 1. |
| 150 | Refusée : VALIDATION_RANGE, en nommant les bornes 0 et 100. |
| -5 | Refusée : VALIDATION_RANGE. La borne inférieure est 0, et elle est incluse. |

### Note [Rating]

Un nombre entier de 1 à 5, saisi sur un curseur. S'affiche ensuite comme « 4 / 5 ».

La valeur doit s'analyser comme un nombre, être un nombre entier, et se situer entre 1 et 5 inclus. Il n'y a ni contrôle en étoiles ni saisie de texte libre.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 4 | Acceptée, et affichée comme 4 / 5. |
| 0 | Refusée : VALIDATION_RANGE. Un zéro est une valeur réellement soumise qui échoue à la vérification de plage 1 à 5 ; il n'est pas interprété comme « non noté ». |
| 3.5 | Refusée : VALIDATION_RANGE. Les demi-notes ne sont pas prises en charge — c'est une différence réelle avec Number, qui autorise n'importe quelle décimale. |
| 6 | Refusée : VALIDATION_RANGE, avec le même message qu'un 0. |
| Le curseur laissé intact sur un nouvel enregistrement | Enregistrée comme vide, pas comme 1. La poignée du curseur doit bien se trouver quelque part, donc un champ non touché s'affiche à sa position la plus à gauche — c'est un artefact d'affichage, pas une réponse stockée. |

### Devise [Currency]

Un montant accompagné de son code de devise à trois lettres, conservé comme deux champs de saisie indépendants à l'intérieur d'un même groupe libellé. S'affiche ensuite selon le formatage numérique propre au lecteur, en montrant le code plutôt qu'un symbole afin que EUR et USD ne soient jamais ambigus.

Les deux parties sont exigées ensemble. Le montant doit s'analyser comme un nombre ; le code doit être exactement trois lettres ASCII majuscules. Le champ du code se met en majuscules et filtre les lettres au fur et à mesure de la saisie, car la vérification elle-même ne convertit pas les minuscules — elle les rejette.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 100.50 avec le code USD | Acceptée. S'affiche comme le montant accompagné du code, par exemple USD 100.50. |
| 100.50 avec le code usd | Refusée si elle atteint un jour le serveur : VALIDATION_INVALID_FORMAT, en nommant l'exigence des trois lettres de la norme ISO 4217. Dans le formulaire lui-même, le champ force les majuscules au fur et à mesure de la saisie, donc vous ne verrez normalement pas ce cas. |
| 100.50 avec le code laissé vide | Refusée : VALIDATION_INVALID_FORMAT. Le formulaire bloque aussi ce cas avant même d'appeler le serveur, avec un message indiquant que le champ a besoin à la fois d'un montant et d'un code de devise. |
| Le montant laissé vide avec le code USD | Refusée de la même façon. Un code sans montant est une valeur incomplète, pas une valeur effacée — seule l'absence des deux parties compte comme vide. |
| 100.50 avec le code ZZZ | Acceptée. Seule la forme du code est vérifiée, jamais son appartenance à la véritable liste ISO 4217, donc un code bien formé mais inexistant passe. L'affichage se replie sur « ZZZ 100.50 » pour un code que le navigateur du lecteur ne reconnaît pas. |
| 10050 avec le code USD | Acceptée, et cela signifie dix mille cinquante. Il n'existe nulle part d'unités mineures dans le stockage des champs personnalisés — 100.50 est stocké comme 100.50, jamais comme 10050. |

### Durée [Duration]

Une durée comptée en minutes. S'affiche comme un champ numérique avec un libellé « minutes » visible à côté, jamais comme un nombre nu sans unité.

La valeur doit s'analyser comme un nombre et ne doit pas être négative. Zéro est accepté — un « aucun tampon » légitime. Il n'y a aucune borne supérieure.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 90 | Acceptée, et affichée comme 90 minutes. |
| 1.5 | Acceptée, et conservée exactement comme 1.5 — quatre-vingt-dix secondes. Les décimales ne sont pas arrondies à la minute entière. |
| 0 | Acceptée. Zéro est une réponse réelle, pas une réponse vide. |
| 5400 | Acceptée — 5 400 minutes, soit trois jours et demi. Rien ne vous avertit, car il n'y a pas de maximum. |
| -5 | Refusée : VALIDATION_RANGE, avec un message indiquant que la valeur ne doit pas être négative. |

## Dates et heures

### Date [Date]

Une date calendaire sans aucune composante horaire — un anniversaire, une date de contrat, une expiration. S'affiche comme un sélecteur de date.

La seule vérification est que la valeur s'analyse comme une date. Comme la valeur stockée est une simple date calendaire plutôt qu'un instant précis, elle se relit identiquement pour chaque lecteur, quel que soit son fuseau horaire.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 2026-08-21 | Acceptée, et relue comme la même date calendaire pour chaque lecteur, où qu'il soit. |
| Une date à laquelle est rattachée une composante horaire | Ignorée. Date ne contient aucune composante horaire, donc une heure soumise en même temps que la date n'est tout simplement pas stockée. Utilisez DateTime lorsque l'heure compte. |
| "next Tuesday" | Refusée : VALIDATION_INVALID_FORMAT — le message indique « expects a date ». |

### Date et heure [DateTime]

Un instant précis accompagné du fuseau horaire auquel il appartient. Les deux moitiés sont stockées, de sorte qu'un coup d'envoi à 18:00 au Caire se relit toujours comme 18:00 au Caire pour quelqu'un qui le consulte depuis Londres.

L'instant doit s'analyser correctement, et le fuseau horaire doit être un identifiant de fuseau que le serveur reconnaît — en pratique un identifiant IANA tel que « Africa/Cairo », bien que la vérification sous-jacente dépende de la plateforme : un déploiement hébergé sous Windows accepte aussi un identifiant Windows natif tel que « Egypt Standard Time ». Le fuseau est exigé dès que l'une des deux moitiés est présente — un instant sans fuseau est refusé, jamais interprété silencieusement. Le formulaire affiche le fuseau comme une petite indication à côté de l'heure saisie, avec un lien Change qui ouvre un sélecteur permettant la recherche.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 18:00 le 21 août 2026, fuseau Africa/Cairo | Acceptée. L'instant et son fuseau sont tous deux relus exactement tels que saisis. |
| 18:00 le 21 août 2026, fuseau laissé vide | Refusée : VALIDATION_INVALID_TIMEZONE. Un instant sans fuseau est exactement ce que DateTime existe pour empêcher. |
| 18:00 le 21 août 2026, fuseau Not/AZone | Refusée : VALIDATION_INVALID_TIMEZONE, en nommant l'identifiant non reconnu. Les fuseaux sont de véritables noms IANA tels que Africa/Cairo ou Asia/Tokyo. |
| L'instant et le fuseau laissés vides tous les deux | Traitée comme vide : effacée si le champ est facultatif, refusée avec VALIDATION_REQUIRED s'il est obligatoire. Seule l'absence des deux moitiés compte comme vide. |

### Heure [Time]

Une heure du jour sur une horloge 24 heures, secondes comprises, sans date associée — une heure d'ouverture, un couvre-feu, un créneau de coup d'envoi. S'affiche comme un sélecteur d'heure natif avec les secondes activées, puis se présente ensuite dans le format horaire local propre à chaque lecteur.

La valeur doit être des heures, minutes et secondes séparées par des deux-points, avec des heures de 0 à 23, des minutes de 0 à 59 et des secondes de 0 à 59. Une saisie sans zéros de tête est acceptée et normalisée plutôt que refusée.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 14:30:00 | Acceptée, et affichée dans le format propre au lecteur — par exemple 2:30:00 PM pour un lecteur en anglais (États-Unis). |
| 9:5:0 | Acceptée, et normalisée en 09:05:00 avant stockage. Deux soumissions de la même heure écrites avec des largeurs de chiffres différentes finissent toujours identiques. |
| 24:00:00 | Refusée : VALIDATION_INVALID_FORMAT. Les heures vont de 0 à 23, donc 24 est hors plage. |
| 12:60:00 | Refusée : VALIDATION_INVALID_FORMAT. Les minutes vont de 0 à 59. |
| 2:30 PM | Refusée : VALIDATION_INVALID_FORMAT. Le texte sur 12 heures n'est pas analysé — la forme stockée est toujours sur 24 heures, même si l'affichage ne l'est pas. |

## Coordonnées et liens

### E-mail [Email]

Une adresse e-mail. S'affiche comme un champ de saisie e-mail natif, puis se présente ensuite comme un lien de messagerie cliquable.

L'adresse est analysée comme une véritable adresse plutôt que comparée à un motif, et elle ne doit contenir rien d'autre que l'adresse. La casse est conservée exactement telle que saisie — aucune mise en minuscules.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| User.Name+Tag@Example.COM | Acceptée, stockée avec sa casse exacte, et affichée comme un lien de messagerie cliquable. |
| "Test User <test@example.com>" | Refusée : VALIDATION_INVALID_EMAIL. Une enveloppe avec nom d'affichage s'analyse comme une adresse mais est rejetée plutôt que silencieusement dépouillée, car un champ Email n'a aucun nom d'affichage à conserver. |
| not-an-email | Refusée : VALIDATION_INVALID_EMAIL. |

### Url [Url]

Une adresse web. S'affiche comme un champ de saisie URL natif, puis se présente ensuite comme un véritable lien qui s'ouvre dans un nouvel onglet.

La valeur doit être une adresse absolue dont le protocole est exactement http ou https. Tout autre protocole est refusé. Le protocole est revérifié à la sortie, avant que la valeur ne soit jamais rendue comme un lien.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| https://example.com/team | Acceptée, et affichée comme un lien s'ouvrant dans un nouvel onglet. |
| http://localhost:3000 | Acceptée. Le simple http est délibérément autorisé — un site d'entreprise ou une adresse interne en cours de mise en place est une donnée légitime. |
| example.com | Refusée : VALIDATION_INVALID_FORMAT. Un hôte nu est rejeté plutôt que deviné, afin que rien n'ait à décider si vous vouliez dire http ou https. |
| javascript:alert(1) | Refusée : VALIDATION_INVALID_FORMAT. C'est une véritable limite de sécurité, pas une règle de style — et comme le protocole est revérifié avant affichage, même une valeur stockée avant l'existence de cette vérification s'affiche comme du texte inerte plutôt que comme un lien actif. |
| ftp://example.com | Refusée : VALIDATION_INVALID_FORMAT. Seuls http et https figurent sur la liste. |

### Téléphone [Phone]

Un numéro de téléphone au format international. S'affiche via un sélecteur de pays avec drapeaux et recherche, puis se présente ensuite reformaté pour la lisibilité — par exemple +20 123 456 7890.

La valeur stockée doit commencer par un +, son premier chiffre ne doit pas être zéro, et elle doit contenir entre 8 et 15 chiffres au total. C'est une vérification de forme uniquement.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| +201234567890 | Acceptée, et affichée reformatée plutôt que comme la chaîne brute stockée. |
| 01234567890 | Refusée : VALIDATION_INVALID_FORMAT. Le + initial fait partie du format. |
| +0123456789 | Refusée : VALIDATION_INVALID_FORMAT. Un indicatif de pays ne commence jamais par zéro. |
| +1234567 | Refusée : VALIDATION_INVALID_FORMAT. Sept chiffres, c'est en dessous du minimum de huit. |
| +10000000000 | Acceptée par le serveur, qui ne vérifie que la forme et non si le numéro pourrait réellement exister. Le sélecteur du formulaire vérifie en plus les chiffres par rapport au plan de numérotation réel du pays sélectionné, donc vous ne pouvez pas construire cette valeur via l'interface — seulement via une requête qui contourne le formulaire. |

## Oui/non et couleur

### Valeur booléenne [Boolean]

Un simple oui ou non. S'affiche comme un interrupteur marche/arrêt. N'a ni texte indicatif ni options.

Seuls les mots true et false sont analysés, quelle que soit la casse. Rien d'autre n'est traité comme un synonyme.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| true | Acceptée. |
| false | Acceptée. |
| 1 | Refusée : VALIDATION_INVALID_FORMAT — le message indique « expects a boolean ». Un 1 numérique n'est pas interprété comme true. |
| yes | Refusée : VALIDATION_INVALID_FORMAT. Ni yes/no ni on/off ne sont acceptés. |

### Couleur [Color]

Une couleur, stockée sous forme de valeur hexadécimale. S'affiche comme une grille de vingt pastilles plus une saisie hexadécimale personnalisée, puis se présente ensuite comme le texte hexadécimal accompagné d'une petite pastille de couleur correspondante.

La valeur doit être un # suivi d'exactement trois ou exactement six chiffres hexadécimaux. La casse est normalisée en minuscules à l'enregistrement ; la longueur ne l'est pas.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| #AABBCC | Acceptée, et stockée comme #aabbcc. Les majuscules sont ramenées en minuscules. |
| #abc | Acceptée, et conservée telle quelle comme #abc. La forme abrégée n'est jamais développée en #aabbcc, même si un moteur de rendu traite les deux comme la même couleur — de sorte que la même couleur peut légitimement être stockée de deux façons selon les enregistrements. |
| aabbcc | Refusée : VALIDATION_INVALID_FORMAT. Le # initial est obligatoire. |
| #ab | Refusée : VALIDATION_INVALID_FORMAT. Trois ou six chiffres, rien entre les deux. |
| red | Refusée : VALIDATION_INVALID_FORMAT. Les noms de couleur ne sont pas acceptés, seulement les valeurs hexadécimales. |

## Références vers un autre enregistrement

Les deux derniers types ne stockent aucun texte qui leur soit propre. Chacun stocke un pointeur vers un enregistrement situé ailleurs dans le produit, et le nom que vous voyez est recherché à nouveau chaque fois que le champ s'affiche, plutôt que sauvegardé aux côtés du pointeur. Les deux stockent les deux mêmes éléments — le type d'enregistrement et l'identité propre de cet enregistrement — et tous deux ne traitent une valeur comme vide que lorsque ces deux éléments sont absents. Il y a bien plus à en dire que ce qu'un tableau peut contenir ; les pages Champs de référence et Recherches de référence le disent.

### Référence d'entité [EntityReference]

Un pointeur vers un enregistrement de tout type que cette installation peut résoudre et que vous êtes autorisé à consulter. S'affiche comme un sélecteur avec recherche sur ce type d'enregistrement — précédé d'un second sélecteur pour le type lui-même, lorsque la définition n'en épingle aucun.

Les deux éléments sont exigés ensemble. Le type d'enregistrement doit être enregistré et, lorsque la définition en épingle un, doit être celui-là. L'identité doit être lisible. Et vous devez avoir été en mesure de lire cet enregistrement au moment où vous avez sauvegardé, ce qui empêche un pointeur d'être utilisé pour atteindre des données que vous ne pouvez pas ouvrir directement. Chaque vérification refuse avec son propre message plutôt qu'un message générique.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| Un membre du personnel choisi dans le sélecteur | Acceptée. La réponse enregistre à la fois le type d'enregistrement et l'identité de cet enregistrement, et le sélecteur affiche désormais le nom actuel de l'enregistrement. |
| Un type d'enregistrement choisi, sans enregistrement sélectionné | Refusée comme référence incomplète. La moitié d'un pointeur n'est pas traitée comme un champ vide — cela signifie que quelqu'un a commencé à répondre et s'est arrêté. |
| Un enregistrement sélectionné, sans type d'enregistrement envoyé | Refusée de la même façon. Une identité sans type d'enregistrement nomme une ligne mais aucune table, donc il n'y a rien où la rechercher. |
| Une personne, sur un champ épinglé aux membres du personnel | Refusée, et le message nomme à la fois ce que le champ attend et ce qui est arrivé. L'épinglage est une restriction délibérée, donc c'est le refus qui fonctionne, pas un échec. |
| Un type d'enregistrement qui n'est pas enregistré | Refusée : ENTITY_UNKNOWN_TYPE, en nommant l'identifiant. Accessible uniquement via une requête qui contourne le sélecteur, lequel ne propose jamais de type d'enregistrement non enregistré. |
| Une identité stockée modifiée d'un caractère | Refusée : ENTITY_INVALID_ID. Une identité est opaque et doit être renvoyée exactement telle qu'elle a été reçue — un seul caractère modifié la rend illisible. |
| Un enregistrement d'un type que vous n'êtes peut-être pas autorisé à consulter | Refusée : AUTH_FORBIDDEN, en nommant le champ. Stocker un pointeur vers un enregistrement est une lecture différée de cet enregistrement, elle nécessite donc la même permission que sa lecture directe. |
| Les deux parties laissées vides | Traitée comme vide : effacée si le champ est facultatif, refusée avec VALIDATION_REQUIRED s'il est obligatoire. Seule l'absence des deux éléments compte comme vide. |

### Référence d'utilisateur [UserReference]

Un pointeur vers un compte utilisateur — assigné à, révisé par, gestionnaire de compte. S'affiche comme un sélecteur avec recherche sur les comptes utilisateurs, et n'affiche jamais de contrôle pour choisir un type d'enregistrement, puisqu'il n'y en a qu'un.

Toutes les vérifications que fait EntityReference, plus une règle plus étroite : le seul type d'enregistrement accepté est un compte utilisateur. Cette liste est fixée par la plateforme plutôt que par la configuration, et une tentative de pointer ce type vers autre chose est refusée aussi bien lorsqu'une définition est configurée que lorsqu'une valeur est enregistrée.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| Un compte utilisateur choisi dans le sélecteur | Acceptée, exactement comme l'est une EntityReference. La réponse est autodescriptive de la même façon. |
| Un compte dont la connexion est actuellement verrouillée | Acceptée. Un compte verrouillé est dormant plutôt que supprimé : il existe toujours, il est toujours proposé par le sélecteur avec un marqueur d'inactivité, et c'est une réponse légitime pour quelque chose qui s'est déjà produit. |
| Un enregistrement d'administrateur | Refusée, avec un message nommant ce qui est autorisé. Un administrateur peut n'appartenir à aucun espace de travail du tout, ce qui est la seule propriété qu'une cible de référence ne doit jamais avoir. |
| Un groupe d'utilisateurs | Refusée de la même façon. Un groupe peut être lu sans danger mais n'est pas une personne, et un champ de type UserReference qui se résoudrait en un groupe mentirait sur ce qu'il contient. |
| Un thème de connexion | Refusée de la même façon. Une ligne de catalogue partagé de la plateforme n'appartient à aucun espace de travail et n'est pas non plus une personne — exclue à double titre. |
| Les deux parties laissées vides | Traitée comme vide exactement dans les mêmes conditions qu'EntityReference. |

## Médias et texte mis en forme

File et Image sont construits de la même façon que les deux types de référence ci-dessus — un pointeur, pas du texte stocké — mais chacun pointe vers un unique fichier téléversé plutôt que vers un autre enregistrement. RichText est différent : il stocke un véritable contenu mis en forme, rédigé dans l'éditeur propre au produit.

### Fichier [File]

Un pointeur vers un unique fichier téléversé — une décharge signée, un certificat médical, un document d'assurance. S'affiche comme un petit indicateur de statut montrant si un fichier est rattaché, avec un bouton Clear lorsque c'est le cas.

Une valeur stockée n'est acceptée que lorsque le fichier référencé est véritablement rattaché à l'enregistrement que vous modifiez — une vérification de sécurité qui empêche un fichier destiné à un enregistrement d'être pointé depuis un autre. Rattacher un nouveau fichier depuis cet écran n'est pas encore possible : le champ peut être défini dès aujourd'hui, et une valeur existante peut être consultée ou effacée, mais le remplir pour la première fois arrivera dans une future version.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| Un enregistrement dont le champ File contient déjà une valeur | Affiché comme rattaché, avec un contrôle Clear. Il n'existe actuellement aucun contrôle de rattachement à côté. |
| Effacer un fichier rattaché, puis enregistrer | Acceptée — la valeur est supprimée. |

### Image [Image]

Le pendant de File, restreint aux images — une photo de joueur, une photo principale d'installation, un blason d'équipe. Le même indicateur de statut, la même limitation actuelle sur le rattachement d'une nouvelle valeur.

Tout ce que vérifie File, plus le fait que le fichier référencé doit lui-même être une image. Rattacher une nouvelle image depuis cet écran n'est pas non plus encore possible — voir File, ci-dessus.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| Un enregistrement dont le champ Image contient déjà une valeur | Affiché comme rattaché, avec un contrôle Clear. |

### Texte enrichi [RichText]

Une prose mise en forme, rédigée dans l'éditeur propre au produit — une note d'entraînement avec des paragraphes et une liste à puces, un texte de politique avec un lien. S'affiche comme un véritable éditeur de texte enrichi, pas une simple boîte de texte.

Jusqu'à 50 000 caractères de balisage, vérifiés avant d'être automatiquement nettoyés : un style en ligne et une image intégrée sont tous deux supprimés, car le premier peut visuellement détourner la page environnante et la seconde peut suivre silencieusement quiconque consulte le champ par la suite. Il n'y a pas d'avertissement séparé quand cela se produit — rouvrez le champ ensuite, et ce que vous voyez est exactement ce qui a été conservé.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| Un paragraphe avec un mot en gras et une liste à puces | Acceptée, et chaque élément est conservé. |
| Un contenu collé avec un style en ligne appliqué | Acceptée, avec le style supprimé. Le texte visible et la structure sont conservés. |
| Un contenu avec une image intégrée | Acceptée, avec l'image supprimée. Une image a sa place dans un champ File ou Image plutôt qu'ici. |
| Plus de 50 000 caractères de balisage | Refusée : VALIDATION_MAX_LENGTH — raccourcissez-le et réessayez. |

## Valeurs vides et l'interrupteur Required

Chaque type partage une même définition du vide, vérifiée avant tout le reste. Une valeur compte comme vide quand :

- elle est totalement absente de l'enregistrement ;
- elle est vide, ou composée uniquement d'espaces ;
- pour MultiSelect, la liste des sélections est explicitement vide ;
- pour DateTime, l'instant et le fuseau horaire sont tous deux absents — pas seulement l'un des deux ;
- pour Currency, le montant et le code de devise sont tous deux absents — pas seulement l'un des deux ;
- pour EntityReference, UserReference, File et Image, les deux moitiés du pointeur sont absentes — pas seulement l'une des deux.

Une valeur vide sur un champ Obligatoire est refusée avec VALIDATION_REQUIRED. Une valeur vide sur un champ facultatif est acceptée et la réponse stockée est effacée — la ligne est conservée plutôt que supprimée, afin que l'historique ne soit pas perdu.

> [!NOTE]
> **Rating est l'exception à retenir**
> 
> Un 0 explicitement soumis sur un champ Rating est une valeur réelle, non vide, qui échoue à la vérification de plage 1 à 5 exactement comme le ferait un 6. Seule une soumission véritablement absente ou vide compte comme non notée. Séparément, et pour la même raison qu'un curseur a besoin d'une position, un champ Rating non touché semble se trouver sur 1 tout en étant vide.

## Codes d'erreur que vous pourriez voir

Presque tous les refus sont une réponse HTTP 422 avec l'un de ces codes lisibles par une machine ; deux d'entre eux sont plutôt un 403, car ils concernent votre accès plutôt que la forme de ce que vous avez envoyé. Un troisième mérite d'être signalé à part : son nom de code se lit comme un 404, mais la réponse reste un 422 — voir la remarque à côté de lui ci-dessous. Si vous voyez un jour un 500 lors de l'enregistrement d'une valeur de champ personnalisé, c'est un défaut qui mérite d'être signalé — le chemin de validation est écrit pour refuser proprement, jamais pour échouer.

| Code | Quand il se déclenche |
| --- | --- |
| VALIDATION_REQUIRED | Le champ est Obligatoire et la valeur soumise est vide ou composée uniquement d'espaces. |
| VALIDATION_INVALID_FORMAT | La valeur ne correspond pas à la forme attendue par le type — un nombre, une date ou une heure inanalysable, une option absente de la liste, un protocole d'URL non autorisé, une forme de téléphone incorrecte, une couleur hexadécimale incorrecte, un code de devise incorrect, ou la plupart des échecs de validateur. |
| VALIDATION_INVALID_EMAIL | La valeur d'un champ Email n'est pas une véritable adresse, ou porte un nom d'affichage. |
| VALIDATION_INVALID_TIMEZONE | Une valeur DateTime est dépourvue de fuseau horaire alors qu'un instant est présent, ou nomme un fuseau que le serveur ne reconnaît pas. |
| VALIDATION_RANGE | Un nombre est hors des bornes de son type — Percent hors de 0 à 100, Rating hors d'un entier de 1 à 5, un Duration négatif, ou les propres bornes d'un validateur Numeric Range. |
| VALIDATION_MAX_LENGTH | Text au-delà de 4 000 caractères, LongText au-delà de 10 000, RichText au-delà de 50 000, un Email ou Url au-delà de 4 000, plus de 19 sélections MultiSelect, ou la borne supérieure d'un validateur Length Range. |
| VALIDATION_MIN_LENGTH | La borne inférieure d'un validateur Length Range. |
| VALIDATION_UNIQUE | La même option MultiSelect a été soumise plus d'une fois dans un même enregistrement. |
| ENTITY_UNKNOWN_TYPE | Une référence nomme un type d'enregistrement qui n'est pas enregistré dans cette installation. |
| ENTITY_INVALID_ID | L'identité stockée d'une référence n'a pas pu être lue — modifiée en chemin par quelque chose, ou une valeur antérieure à un changement. |
| AUTH_FORBIDDEN | Une référence pointe vers un enregistrement que vous n'êtes pas autorisé à lire. Celui-ci est un 403 plutôt qu'un 422, car il concerne votre accès et non la forme de la valeur. |
| AUTH_FORBIDDEN | Une valeur File ou Image pointe vers un fichier téléversé qui n'est pas rattaché à l'enregistrement que vous modifiez. Celui-ci est un 403, pour la même raison que le cas Forbidden des références ci-dessus — il s'agit de propriété, pas de forme. |
| ENTITY_NOT_FOUND | L'identité d'une valeur File ou Image ne parvient pas à se déchiffrer, ou se déchiffre vers un fichier téléversé qui n'existe plus. Le nom du code se lit comme un 404, mais la réponse est un 422 — la même forme qu'utilise tout autre refus de valeur mal formée sur cette page, pas la forme « introuvable » qu'un client pourrait attendre d'après le nom. |
| VALIDATION_INVALID_FORMAT | La valeur d'un champ Image pointe vers un fichier qui n'est pas une image. |
| VALIDATION_INVALID_FORMAT | La valeur d'un champ RichText n'a pas été envoyée comme un objet avec une propriété 'html'. |

> [!NOTE]
> **Les messages nomment la clé, pas le libellé**
> 
> Les messages d'erreur citent la clé machine du champ — 'shirt_size' — plutôt que son libellé affiché. Si vous rapprochez un message d'un champ, faites correspondre sur la clé.

## L'écran Types de valeur dans le produit

Le produit possède son propre catalogue en lecture seule de ces types, accessible depuis un lien dans l'en-tête de la page Champs personnalisés. C'est de la documentation, pas de la configuration : rien n'y peut être ajouté, modifié ou supprimé, car les types de valeur sont fixés par la plateforme. Il est verrouillé derrière la même permission que l'écran Champs personnalisés lui-même, et il est entièrement traduit, de droite à gauche compris.

Chaque ligne montre le nom du type, une description de son usage, s'il prend un texte indicatif, s'il possède une liste d'options, et s'il prend en charge un validateur. Text est la seule ligne montrant une prise en charge de validateur — c'est la limite propre à Text rendue visible.

Il n'y a délibérément aucune colonne de forfait ou de droit d'accès sur cet écran. Les types de valeur ne sont pas soumis à un droit d'accès individuel, donc une colonne qui suggérerait le contraire montrerait quelque chose qui n'existe pas.

---

## See Also

- [Champs personnalisés](../../technical-docs/09-modules/custom-fields)
- [Champs de référence](../../technical-docs/09-modules/custom-fields)
- [Validateurs](../../technical-docs/09-modules/custom-fields)

