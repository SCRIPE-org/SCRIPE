# Options

Rédiger les réponses autorisées pour les champs Select et MultiSelect : l'éditeur d'options bilingue, comment une valeur soumise est comparée, et ce que fait l'ajout, le renommage ou la suppression d'une option aux enregistrements déjà existants.

Un champ Select ou MultiSelect porte sa propre liste de réponses autorisées. La liste appartient au champ — il n'existe aucune liste partagée réutilisée entre plusieurs champs — et elle se rédige sur le formulaire de définition, dans la boîte Options qui apparaît dès que vous choisissez l'un de ces deux types de valeur. Les deux types utilisent exactement la même liste et le même éditeur ; la seule différence est qu'une réponse MultiSelect peut contenir plusieurs entrées de cette liste à la fois.

> [!WARNING]
> **Le texte anglais de l'option est la réponse stockée**
> 
> Il n'existe aucun code caché séparé derrière une option. Le libellé anglais que vous saisissez est littéralement ce qui s'écrit sur chaque enregistrement qui le choisit, et c'est ce à quoi le produit compare une valeur soumise. Le libellé arabe n'est là que pour l'affichage. Ce seul fait explique tout le comportement de cette page.

## L'éditeur d'options

Les options se modifient comme une liste de lignes plutôt que comme du texte libre. Chaque ligne est une option.

- Add option ajoute une ligne à la fin de la liste.
- Chaque ligne comporte un libellé anglais et un libellé arabe.
- Remove option supprime une ligne.
- L'ordre des lignes est l'ordre dans lequel les options sont proposées sur le formulaire d'enregistrement, de haut en bas.
- Une liste vide affiche une invite à ajouter la première option — un champ Select sans options ne peut pas être enregistré.

Les deux libellés sont stockés comme deux listes parallèles, associées ligne par ligne. Un lecteur arabophone voit le libellé arabe ; la réponse écrite sur l'enregistrement est de toute façon celle en anglais. Laisser un libellé arabe vide est autorisé, et cette option affiche alors son libellé anglais à tout le monde.

## Un exemple concret

Un champ taille de maillot sur un type Select, avec trois options. La colonne de droite est ce qui atterrit réellement sur un enregistrement.

| Libellé anglais | Libellé arabe | Stocké sur l'enregistrement |
| --- | --- | --- |
| Small | صغير | Small |
| Medium | متوسط | Medium |
| Large | كبير | Large |

Un utilisateur arabophone qui choisit متوسط stocke Medium, exactement comme le fait un utilisateur anglophone qui choisit Medium. Les deux voient leur propre langue à l'entrée comme à la sortie ; la donnée sous-jacente est une valeur unique et cohérente.

## Comment une valeur soumise est comparée

La valeur soumise est épurée de ses espaces, puis comparée exactement aux libellés anglais. La comparaison est sensible à la casse. En reprenant les trois options ci-dessus :

| Valeur soumise | Ce qui se passe |
| --- | --- |
| Medium | Acceptée, et stockée comme Medium. |
| « Medium » précédé d'une espace | Acceptée. Les deux côtés sont épurés de leurs espaces avant comparaison, donc des espaces superflus ne provoquent jamais un rejet inattendu. |
| medium | Refusée : VALIDATION_INVALID_FORMAT. La casse compte — ce qui signifie aussi que Medium et medium peuvent légitimement coexister comme deux options distinctes si vous le souhaitez vraiment. |
| متوسط | Refusée si soumise directement à l'API : seuls les libellés anglais sont comparés. Choisir متوسط dans l'interface fonctionne normalement, car l'interface soumet le libellé anglais qui se cache derrière. |
| Extra-Large | Refusée : VALIDATION_INVALID_FORMAT, avec un message citant à la fois la valeur rejetée et la clé du champ. |
| Une valeur vide | Traitée comme vide : stockée comme effacée sur un champ facultatif, refusée avec VALIDATION_REQUIRED sur un champ obligatoire. |

## Particularités de MultiSelect

MultiSelect réutilise cette même liste et ce même éditeur. Ce qui diffère, c'est la valeur : plusieurs réponses à la fois, dans l'ordre où elles ont été choisies, jusqu'à un plafond strict de 19.

| Valeur soumise | Ce qui se passe |
| --- | --- |
| Blue, puis Red — sur un champ dont la liste d'options place Red avant Blue | Acceptée, et relue comme Blue puis Red — l'ordre de sélection, pas l'ordre dans lequel les options étaient listées. |
| Retirer une sélection parmi trois | Acceptée. Retirer une sélection laisse les autres dans leur ordre relatif existant. |
| Une vingtième sélection | Refusée : VALIDATION_MAX_LENGTH, en nommant le plafond de 19. Le sélecteur rend impossible le choix de toute option non sélectionnée une fois 19 atteintes, et affiche un compteur en direct « N sur 19 sélectionnées », de sorte que ce cas est normalement inatteignable depuis l'interface. |
| La même option sélectionnée deux fois | Refusée : VALIDATION_UNIQUE. Une sélection répétée est rejetée, pas fusionnée. |
| Une liste explicitement vide | Traitée comme vide, exactement comme l'est une valeur scalaire vide pour tout autre type : effacée sur un champ facultatif, refusée sur un champ obligatoire. |

> [!NOTE]
> **L'ordre de sélection n'est pas l'ordre des options**
> 
> Comme une réponse MultiSelect conserve l'ordre dans lequel elle a été choisie, une colonne de liste affichant cette réponse ne se lit pas nécessairement dans l'ordre où vous avez rédigé les options. C'est ce qui permet à l'ordre de survivre fidèlement à l'aller-retour, mais cela surprend la plupart des gens la première fois qu'ils le remarquent.

## Modifier la liste plus tard

La liste d'options est modifiable à tout moment. Comme le texte de l'option est la réponse stockée, certaines modifications rejaillissent sur les enregistrements déjà existants, et d'autres non.

| Modification | Effet sur les enregistrements déjà existants |
| --- | --- |
| Ajouter une nouvelle option | Aucun. Les réponses existantes ne sont pas touchées ; la nouvelle option devient simplement disponible. |
| Renommer un libellé anglais | Chaque enregistrement contenant déjà l'ancien texte affiche désormais le nouveau texte. Rien n'est migré et rien n'est perdu, car c'est la ligne d'option que cible l'enregistrement — mais la réponse que voient les gens a changé sous leurs yeux. |
| Supprimer une option | Les enregistrements qui la détiennent déjà conservent leur réponse stockée et continuent de l'afficher. L'option n'est plus proposée à personne de nouveau, et la prochaine fois que quelqu'un modifie l'un de ces enregistrements, il devra choisir une autre réponse pour l'enregistrer. |
| Réordonner les lignes | Change l'ordre dans lequel les options sont proposées. Cela ne change aucune réponse stockée, et cela ne réordonne pas une réponse MultiSelect existante, qui conserve l'ordre dans lequel elle a été choisie. |
| Changer uniquement un libellé arabe | Affichage uniquement. La réponse stockée est le libellé anglais, donc rien ne change dans la donnée. |

> [!WARNING]
> **Renommez avec précaution, et préférez ajouter**
> 
> Renommer une option est la seule modification qui réécrit silencieusement l'apparence de l'historique : un enregistrement ayant répondu « Medium » l'année dernière se lira comme ce en quoi vous avez renommé Medium. Si la distinction compte pour vous, ajoutez une nouvelle option et cessez de proposer l'ancienne plutôt que de la renommer.

## Erreurs d'option que vous pourriez voir

| Situation | Ce que vous voyez |
| --- | --- |
| Enregistrer un champ Select ou MultiSelect avec une liste vide | Refusée : des options sont requises pour les champs Select. |
| Des options fournies sur un type qui ne les accepte pas | Refusée : les options ne sont autorisées que pour les champs Select. |
| Une valeur qui n'est pas l'une des options | Refusée : VALIDATION_INVALID_FORMAT, citant la valeur et la clé du champ. |
| Plus de 19 sélections MultiSelect | Refusée : VALIDATION_MAX_LENGTH, en nommant le plafond de 19. |
| La même option MultiSelect deux fois dans un même enregistrement | Refusée : VALIDATION_UNIQUE, citant la valeur répétée. |

## Ce que la liste d'options ne fait pas

Trois choses que l'on demande raisonnablement, et quelle est la réponse aujourd'hui.

- La liste intégrée propre à ce champ ne peut pas elle-même être réutilisée par un autre champ — les options de chaque champ lui sont propres, rédigées ici. Une liste de pays dont ont besoin trois champs n'a toutefois plus besoin d'être écrite trois fois : liez plutôt les trois à un Option Set partagé et versionné (voir Jeux d'options) et modifiez-le une seule fois.
- Il n'existe aucune couleur, icône ou code par option que vous puissiez définir. Le libellé est toute l'option, en ce qui concerne le formulaire de définition.
- Il n'existe aucun plafond sur le nombre d'options qu'une liste peut contenir, mais une réponse MultiSelect ne peut toujours pas en sélectionner plus de 19.

---

## See Also

- [Types de valeur](../../technical-docs/09-modules/custom-fields)
- [Définir un champ](../../technical-docs/09-modules/custom-fields)

