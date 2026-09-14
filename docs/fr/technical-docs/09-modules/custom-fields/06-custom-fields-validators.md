# Validateurs

Les 13 vérifications de format intégrées pour les champs Text, avec des exemples de saisie acceptés et rejetés, les six qui nécessitent un paramètre, les sept pays de code postal pris en charge, et chaque refus que vous pouvez rencontrer.

Un validateur est une vérification de format supplémentaire et facultative que vous attachez à un champ Text à la définition, afin qu'une valeur de mauvaise forme soit refusée dès que quelqu'un tente de l'enregistrer, plutôt que de devenir silencieusement une donnée corrompue qui ne se révèle que des mois plus tard. Vous choisissez l'une des 13 vérifications intégrées dans une liste déroulante, et sept d'entre elles ne nécessitent aucun autre paramètre.

> [!WARNING]
> **Les validateurs sont réservés à Text**
> 
> Un validateur ne peut être attaché qu'à un champ Text. Ni Number, ni Date, ni Select, ni Email, ni Url, ni Phone, ni LongText, ni aucun des autres — la liste déroulante Validator n'est même pas affichée pour eux, et le serveur refuse à nouveau la même chose si une requête contourne le formulaire. Si vous avez besoin d'une adresse e-mail avec des contraintes supplémentaires, la réponse aujourd'hui est un champ Text avec un validateur plutôt qu'un champ Email.

## Pourquoi il n'existe aucune zone de motif

Il n'existe délibérément aucune saisie de texte libre ni d'expression régulière nulle part dans le produit. Un motif écrit à la main peut être conçu pour consommer un temps de traitement énorme sur une saisie courte, ce qui transforme un formulaire de saisie en moyen de mettre le système à genoux. L'ensemble des vérifications est donc fixé et sélectionné à l'avance, et chacune porte son propre plafond de longueur court et sa propre limite de temps.

## Comment un validateur s'exécute

Quatre choses se produisent dans cet ordre, chaque fois qu'une valeur est enregistrée dans le champ.

1. Si la valeur est vide ou composée uniquement d'espaces, elle est traitée comme vide et aucun validateur ne s'exécute du tout.
2. Le plafond global de 4 000 caractères de Text s'applique, et refuse avec VALIDATION_MAX_LENGTH si la valeur est plus longue.
3. Le propre plafond de longueur du validateur, bien plus court, s'applique ensuite — 11 caractères pour un code SWIFT, 15 pour un IMEI, et ainsi de suite — et refuse aussi avec VALIDATION_MAX_LENGTH.
4. C'est seulement alors que s'exécute la véritable vérification du validateur, qui refuse avec son propre code et son propre message.

La vérification s'applique en deux points distincts, et il vaut la peine de savoir que les deux existent. À la définition, une combinaison invalide de validateur et de paramètre est refusée quand vous enregistrez la définition. À l'enregistrement de la valeur, le validateur s'exécute à nouveau contre chaque valeur que quelqu'un enregistre dans le champ.

## Les sept vérifications sans paramètre

Celles-ci vérifient un format externe précis et ne prennent jamais de paramètre — en fournir un est lui-même refusé. Trois d'entre elles vérifient un véritable chiffre de contrôle, ce qui signifie qu'un seul chiffre mal saisi est détecté, et pas seulement une mauvaise longueur.

| Validateur | Forme | Longueur max. | Chiffre de contrôle |
| --- | --- | --- | --- |
| IBAN | Deux lettres, deux chiffres, puis 11 à 30 lettres ou chiffres | 34 | Oui — vérifié |
| IMEI | Exactement 15 chiffres | 15 | Oui — vérifié |
| SWIFT / BIC Code | Six lettres, deux lettres ou chiffres, éventuellement trois de plus | 11 | Aucun dans la norme |
| Vehicle Plate Number | 2 à 15 lettres, chiffres, espaces ou traits d'union, quelle que soit la casse | 15 | Aucun dans la norme |
| Egyptian National ID | 14 chiffres : marqueur de siècle, puis une date AAMMJJ plausible, puis sept chiffres de plus | 14 | Non vérifié — aucun publié |
| Saudi National ID | 10 chiffres commençant par 1 ou 2 | 10 | Oui — vérifié |
| Emirati ID (UAE) | 784, quatre chiffres, sept chiffres, un chiffre — traits d'union facultatifs | 18 | Non vérifié — aucun publié |

### IBAN

Pour un numéro de compte bancaire international. À utiliser partout où un chiffre erroné enverrait de l'argent au mauvais endroit.

La forme est vérifiée en premier, puis les véritables chiffres de contrôle ISO sont vérifiés. Plafonné à 34 caractères — aucun IBAN réel n'est plus long. La valeur est comparée exactement telle que soumise : elle n'est pas mise en majuscules et les espaces n'en sont pas retirés pour vous.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| DE89370400440532013000 | Acceptée. La forme et les chiffres de contrôle sont tous deux corrects. |
| DE88370400440532013000 | Refusée : VALIDATION_INVALID_FORMAT. La forme est parfaitement valide et seul le chiffre de contrôle est erroné — exactement le genre d'erreur qu'une vérification de forme seule manquerait. |
| de89370400440532013000 | Refusée. Les lettres doivent être en majuscules. |
| DE89 3704 0044 0532 0130 00 | Refusée. Les IBAN sont souvent imprimés en groupes de quatre pour la lisibilité, mais la forme stockée ne contient aucune espace. |

### IMEI

Pour le numéro d'identité d'un appareil mobile, tel qu'imprimé sur l'appareil ou sa boîte.

Exactement 15 chiffres, puis le véritable chiffre de contrôle est vérifié. Plafonné à 15 caractères. Les variantes d'affichage à 16 et 17 caractères que montrent certains appareils ne sont pas acceptées.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 490154203237518 | Acceptée. |
| 490154203237519 | Refusée : VALIDATION_INVALID_FORMAT. Quinze chiffres, bonne forme, dernier chiffre erroné. |
| 49015420323751 | Refusée : VALIDATION_INVALID_FORMAT. Quatorze chiffres échouent à la vérification de forme — le plafond de longueur ne détecte jamais qu'une valeur plus longue que 15. |

### Code SWIFT / BIC

Pour un code d'identification bancaire, utilisé aux côtés d'un numéro de compte pour un virement international.

Huit ou onze caractères : six lettres, puis deux lettres ou chiffres, puis éventuellement trois lettres ou chiffres de plus. Majuscules uniquement, aucun séparateur, plafonné à 11 caractères. Il n'existe aucun chiffre de contrôle dans la norme, donc un code bien formé n'appartenant à aucune banque réelle est accepté.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| DEUTDEFF | Acceptée — la forme à huit caractères. |
| DEUTDEFF500 | Acceptée — la forme à onze caractères avec un code d'agence. |
| 1EUTDEFF | Refusée : VALIDATION_INVALID_FORMAT. Les six premiers caractères doivent tous être des lettres. |
| deutdeff | Refusée. C'est un format externe fixe, et les minuscules n'en font pas partie. |
| DEUTDEFF5 | Refusée. Huit ou onze caractères exactement — neuf n'est ni l'un ni l'autre. |

### Numéro de plaque d'immatriculation

Pour une plaque d'immatriculation de véhicule, quand vous voulez détecter une absurdité évidente sans vous engager sur le format d'un pays en particulier.

2 à 15 caractères, composés de lettres, de chiffres, d'espaces et de traits d'union dans n'importe quelle combinaison. Insensible à la casse. Délibérément permissif — cette vérification ne contient aucun format de plaque propre à un pays, car les formats de plaque varient selon le pays et selon la catégorie de véhicule au sein d'un même pays.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| ABC 1234 | Acceptée. |
| abc-1234 | Acceptée. Contrairement à SWIFT, cette vérification ne se soucie pas de la casse. |
| A | Refusée : VALIDATION_INVALID_FORMAT. Le minimum est de deux caractères. |
| ABC/1234 | Refusée. Une barre oblique ne fait pas partie des quatre classes de caractères autorisées. |

### Numéro national égyptien

Pour un numéro d'identité nationale égyptien.

Quatorze chiffres : un marqueur de siècle valant 2 ou 3, puis une date de naissance au format AAMMJJ qui doit être plausible sur le calendrier, puis sept chiffres de plus. Structure uniquement — l'Égypte n'a jamais publié d'algorithme de chiffre de contrôle, donc le dernier chiffre n'est pas vérifié. Livrer un algorithme deviné rejetterait de véritables identités valides, ce qui est pire que de ne pas vérifier du tout.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 29005150112345 | Acceptée. |
| 29013150112345 | Refusée : VALIDATION_INVALID_FORMAT. Le mois 13 n'est pas un mois plausible. |
| 29005320112345 | Refusée. Le jour 32 n'est pas un jour plausible. |
| 19005150112345 | Refusée. Le marqueur de siècle doit valoir 2 ou 3. |
| 2900515011234 | Refusée. Treize chiffres, ce n'est pas quatorze. |

### Numéro d'identité saoudien

Pour un numéro d'identité nationale saoudien ou un numéro d'Iqama (résidence).

Dix chiffres, le premier valant 1 pour un citoyen ou 2 pour un résident, et le véritable chiffre de contrôle est vérifié. Plafonné à 10 caractères.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 1234567897 | Acceptée. La forme et le chiffre de contrôle sont tous deux corrects. |
| 1234567890 | Refusée : VALIDATION_INVALID_FORMAT. Bonne forme, chiffre de contrôle erroné. |
| 3234567897 | Refusée. Le premier chiffre doit valoir 1 ou 2. |
| 123456789 | Refusée. Neuf chiffres, ce n'est pas dix. |

### Identité émiratie (EAU)

Pour un numéro d'identité des Émirats.

La forme 784-AAAA-XXXXXXX-C, avec les traits d'union facultatifs. Plafonné à 18 caractères. Structure uniquement — les Émirats arabes unis n'ont jamais publié d'algorithme de chiffre de contrôle, donc le dernier chiffre n'est pas vérifié, pour la même raison que la vérification égyptienne.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 784-1990-1234567-8 | Acceptée, traits d'union compris. |
| 784199012345678 | Acceptée. Les traits d'union sont facultatifs, donc les deux formes d'écriture fonctionnent. |
| 785-1990-1234567-8 | Refusée : VALIDATION_INVALID_FORMAT. Chaque identité des Émirats commence par 784. |
| 784-1990-123456-8 | Refusée. Le bloc du milieu compte sept chiffres, pas six. |

## Les six vérifications qui nécessitent un paramètre

Celles-ci exigent un Validator Parameter, et le laisser vide est refusé dès la définition — tout comme en fournir un pour un validateur qui n'en accepte aucun. Le contrôle Validator Parameter apparaît dès que vous choisissez l'un de ces six validateurs.

| Validateur | Format du paramètre | Exemple de paramètre |
| --- | --- | --- |
| Postal Code | Un pays, choisi dans une liste déroulante des sept pris en charge | EG |
| Numeric Range | Deux bornes séparées par une virgule ; chaque côté peut être vide pour une extrémité ouverte | 1,100 |
| Length Range | Deux nombres de caractères séparés par une virgule ; chaque côté peut être vide | 2,50 |
| One of a List | Une valeur autorisée par ligne | Goalkeeper / Defender / Midfielder / Forward, un par ligne |
| Contains Text | N'importe quel texte littéral | FC- |
| Starts With Text | N'importe quel texte littéral | EG- |

### Code postal

Pour un code postal d'un pays précis. Le pays fait partie de la définition, ce n'est pas quelque chose que choisit la personne qui remplit l'enregistrement.

La valeur est comparée au véritable format de code postal du pays que vous avez configuré. Plafonné à 16 caractères. Sept pays sont pris en charge et la liste déroulante n'en propose jamais d'autres.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 11511, avec le paramètre EG | Acceptée. L'Égypte utilise cinq chiffres. |
| 1151, avec le paramètre EG | Refusée : VALIDATION_INVALID_FORMAT. Quatre chiffres, ce n'est pas cinq. |
| 90210-1234, avec le paramètre US | Acceptée. Les formes à cinq chiffres et ZIP+4 sont toutes deux valides. |
| SW1A 1AA, avec le paramètre GB | Acceptée. Le format britannique est comparé quelle que soit la casse, avec ou sans son espace. |
| K1A 0B1, avec le paramètre CA | Acceptée, y compris les véritables exclusions de lettres qu'applique Postes Canada. |

### Plage numérique

Pour un nombre à l'intérieur de bornes que vous définissez, sur un champ Text plutôt que Number — un numéro de maillot, une taille d'effectif, un nombre de maillots.

La valeur doit s'analyser comme un nombre et se situer à l'intérieur de la plage. Le paramètre est deux bornes séparées par une virgule ; laisser un côté vide rend cette extrémité ouverte, mais laisser les deux vides est refusé, car une plage qui accepte tout revient au même qu'attacher aucun validateur.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| 50, avec le paramètre 1,100 | Acceptée. |
| 150, avec le paramètre 1,100 | Refusée : VALIDATION_RANGE. |
| "fifty", avec le paramètre 1,100 | Refusée : VALIDATION_RANGE. Une valeur qui n'est pas un nombre ne peut pas se situer à l'intérieur d'une plage. |
| 5000, avec le paramètre 1, | Acceptée. Une borne supérieure ouverte signifie n'importe quel nombre égal ou supérieur à la borne inférieure. |
| Le paramètre , avec les deux côtés vides | Refusée à la définition, en expliquant que le validateur a besoin d'au moins une borne. |

### Plage de longueur

Pour un texte devant avoir une certaine longueur — un code à deux lettres, une référence d'au moins huit caractères.

Le nombre de caractères doit se situer à l'intérieur de la plage. Le paramètre est deux nombres de caractères séparés par une virgule, et chaque côté peut être laissé vide pour une extrémité ouverte. Cette vérification produit deux codes distincts plutôt qu'un seul, afin de distinguer trop court de trop long.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| « Alexandria » — 10 caractères, avec le paramètre 2,50 | Acceptée. |
| « A » — 1 caractère, avec le paramètre 2,50 | Refusée : VALIDATION_MIN_LENGTH, en nommant le minimum. |
| Une valeur de 80 caractères, avec le paramètre 2,50 | Refusée : VALIDATION_MAX_LENGTH, en nommant le maximum. |

### Une valeur d'une liste

Pour un ensemble fermé de réponses sur un champ Text. Si l'ensemble fermé est tout l'enjeu du champ, un champ Select est généralement le meilleur choix — mais celui-ci existe pour le cas où vous voulez le comportement d'un validateur sur un champ Text.

La valeur doit correspondre exactement à l'une des lignes de la liste que vous avez configurée, une valeur par ligne. La comparaison est sensible à la casse.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| Goalkeeper | Acceptée. |
| goalkeeper | Refusée : VALIDATION_INVALID_FORMAT. La comparaison est sensible à la casse. |
| Sweeper | Refusée : VALIDATION_INVALID_FORMAT. La valeur ne figure pas dans la liste. |

### Contient un texte

Pour une valeur devant inclure un marqueur quelque part en son sein — un préfixe de club, une étiquette de saison, un code de département.

La valeur doit contenir le texte littéral que vous avez configuré, comparé de façon sensible à la casse.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| FC-2026-014 | Acceptée, avec le paramètre FC-. |
| fc-2026-014 | Refusée : VALIDATION_INVALID_FORMAT. La comparaison respecte la casse. |
| 2026-014 | Refusée : VALIDATION_INVALID_FORMAT. Le marqueur est absent. |

### Commence par un texte

Pour une valeur devant commencer par un préfixe — un indicatif de pays, un code d'agence, un radical de référence fixe.

La valeur doit commencer par le texte littéral que vous avez configuré, comparé de façon sensible à la casse.

| Exemple de saisie | Ce qui se passe |
| --- | --- |
| EG-114-22 | Acceptée, avec le paramètre EG-. |
| 114-EG-22 | Refusée : VALIDATION_INVALID_FORMAT. Le texte est présent mais pas au début — utilisez Contains Text si la position n'a pas d'importance. |
| eg-114-22 | Refusée : VALIDATION_INVALID_FORMAT. La comparaison respecte la casse. |

## Les sept pays de Postal Code

Postal Code fournit des formats réels et documentés pour exactement sept pays, et le paramètre est une liste déroulante plutôt que du texte libre, donc aucun autre pays ne peut être choisi depuis le formulaire.

| Pays | Format | Exemple valide |
| --- | --- | --- |
| EG — Egypt | Exactement cinq chiffres | 11511 |
| SA — Saudi Arabia | Cinq chiffres, éventuellement un trait d'union et une extension de quatre chiffres | 12345 / 12345-6789 |
| US — United States | Un ZIP à cinq chiffres, éventuellement un trait d'union et une extension de quatre chiffres | 90210 / 90210-1234 |
| GB — United Kingdom | La forme standard du code postal britannique, quelle que soit la casse, espace facultatif | SW1A 1AA |
| DE — Germany | Exactement cinq chiffres, zéro de tête autorisé | 10115 |
| FR — France | Exactement cinq chiffres | 75001 |
| CA — Canada | La forme A1A 1A1, avec les véritables exclusions de lettres de Postes Canada appliquées | K1A 0B1 |

> [!NOTE]
> **Les Émirats arabes unis sont délibérément absents**
> 
> Les Émirats arabes unis n'ont aucun système de code postal national, il n'existe donc aucun format réel auquel comparer une valeur — ni strict, ni permissif. Ce n'est pas une entrée manquante en attente d'ajout : tenter de l'utiliser est refusé dès la définition avec son propre message explicatif, distinct du message générique de pays non pris en charge que vous obtiendriez pour une faute de frappe, vous indiquant de laisser plutôt le champ sans validateur. La liste déroulante ne le propose jamais.

## Refus à l'attachement d'un validateur

Tous ces cas surviennent à la définition, avant qu'aucune valeur ne soit jamais enregistrée. Plusieurs ne sont accessibles que depuis une requête qui contourne le formulaire, car le formulaire ne propose pas la combinaison invalide en premier lieu.

| Situation | Ce que vous voyez |
| --- | --- |
| Un validateur sur un champ qui n'est pas Text | Refusée, en nommant le type de valeur : un validateur ne peut être attaché qu'à un champ Text. |
| Un validateur paramétré avec un paramètre vide | Refusée, en nommant le validateur : il exige un paramètre. |
| Un paramètre sur l'un des sept qui n'en acceptent aucun | Refusée, en nommant le validateur : il n'accepte aucun paramètre. |
| Un paramètre de plage mal formé | Refusée, en expliquant que deux bornes séparées par une virgule sont nécessaires, que chaque côté peut être vide, et que la borne inférieure ne doit pas dépasser la borne supérieure. |
| Un paramètre de plage avec les deux côtés vides | Refusée, en expliquant qu'un paramètre dont les deux côtés sont vides accepterait toute valeur, ce qui revient au même qu'attacher aucun validateur. |
| Un pays de Postal Code qui n'est pas l'un des sept | Refusée, en nommant le pays et en listant les sept pris en charge : EG, SA, US, GB, DE, FR, CA. |
| Postal Code avec AE | Refusée avec son propre message dédié, expliquant que les Émirats arabes unis n'ont aucun système de code postal national et que le champ devrait plutôt rester sans validateur. |

## Codes d'erreur des validateurs

Chaque refus de validateur est une réponse HTTP 422, jamais un 500. Si un échec de validateur produit un jour un 500, c'est un défaut qui mérite d'être signalé — chacun est écrit pour refuser proprement.

| Code | Quand il se déclenche |
| --- | --- |
| VALIDATION_INVALID_FORMAT | La plupart des échecs de validateur : une forme qui ne correspond pas, un chiffre de contrôle qui ne se vérifie pas, une valeur absente d'une liste One of a List, un marqueur Contains ou Starts With absent, ou un code postal qui ne correspond pas à son pays. |
| VALIDATION_RANGE | Numeric Range — la valeur est hors des bornes, ou n'est pas un nombre du tout. |
| VALIDATION_MAX_LENGTH | Le plafond global de 4 000 caractères de Text, le propre plafond plus court d'un validateur, ou la borne supérieure de Length Range. |
| VALIDATION_MIN_LENGTH | La borne inférieure de Length Range. |
| VALIDATION_REQUIRED | Le champ est Obligatoire et la valeur est vide. Ceci se déclenche avant qu'aucun validateur ne s'exécute, donc une valeur composée uniquement d'espaces sur un champ obligatoire reçoit le message générique d'obligation plutôt qu'un message propre au validateur. |

> [!NOTE]
> **Les messages nomment la clé, pas le libellé**
> 
> Un message de validateur cite la clé machine du champ — « 'shirt_size' is not a valid IBAN. » — plutôt que son libellé affiché. Faites correspondre sur la clé lorsque vous tracez un échec.

## Ce que les validateurs ne font pas

- Ils ne s'attachent jamais qu'à un champ Text. Il n'existe aucun moyen de poser une vérification de format sur aucun des vingt et un autres types.
- Ils ne revérifient jamais les valeurs déjà enregistrées. Attacher un validateur à un champ qui contient des réponses laisse ces réponses exactement telles quelles, y compris celles qui échoueraient désormais, jusqu'à ce que quelqu'un les ressaisisse et les enregistre.
- Ils ne s'exécutent jamais sur une valeur vide. Sur un champ non Obligatoire, une valeur composée uniquement d'espaces est stockée comme effacée sans aucune erreur de validateur — marquez le champ Obligatoire si une réponse vide doit être refusée.
- Ils ne peuvent être ni recherchés ni filtrés. Il n'existe aucune vue de tous les champs utilisant IBAN ; le seul moyen de voir quel validateur porte un champ est d'ouvrir ce champ.
- Ils n'ont aucune référence consultable à l'intérieur du produit. Pour voir la liste des validateurs, vous ouvrez le formulaire de définition d'un champ Text et lisez la liste déroulante.
- Ils ne peuvent pas être écrits à la main. Il n'existe nulle part de saisie d'expression régulière ou de motif, par conception, et les 13 vérifications intégrées forment l'ensemble complet.

---

## See Also

- [Types de valeur](../../technical-docs/09-modules/custom-fields)
- [Limites et comportements](../../technical-docs/09-modules/custom-fields)

