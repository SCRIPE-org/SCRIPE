# Sécurité au niveau du champ

Masquer un champ personnalisé précis aux personnes détenant un rôle ou un groupe d'utilisateurs : comment cela se configure, ce qu'elles voient, pourquoi leurs enregistrements ne détruisent pas les valeurs masquées, et pourquoi obligatoire et restreint ne peuvent pas être combinés.

La sécurité au niveau du champ vous permet de masquer un champ nommé aux personnes détenant un rôle ou un groupe d'utilisateurs particulier. Elle s'applique aux champs personnalisés exactement comme aux champs intégrés d'un écran — un champ qu'un administrateur a délibérément restreint n'est pas non plus lisible via l'API des champs personnalisés. C'est le mécanisme vers lequel se tourner quand une valeur ne doit véritablement pas être vue.

> [!WARNING]
> **Ce n'est pas le paramètre Sensitivity**
> 
> Le paramètre Sensitivity d'une définition de champ — Unclassified, Internal, Confidential, Restricted — est un libellé pour le reporting et la gestion des exports. Il ne restreint l'accès à rien, et les deux mécanismes sont totalement indépendants. Si vous voulez qu'un champ soit masqué, configurez-le ici, sur le rôle ou le groupe d'utilisateurs, pas sur la définition du champ.

## Où les restrictions se configurent

Les restrictions se définissent sur ce qui accorde l'accès, pas sur le champ. Il existe deux endroits, et ils s'additionnent.

- Par rôle : la liste des champs restreints sur une permission, dans la boîte de dialogue de permissions de ce rôle.
- Par groupe d'utilisateurs : les propres restrictions du groupe.

Les noms de champ sont saisis à la main, et ils sont indexés par la ressource de permission qui protège déjà l'enregistrement — employees, party-people — plutôt que par type d'enregistrement. Les détails ci-dessous méritent d'être lus une fois avant de configurer quoi que ce soit.

| Aspect | Comportement |
| --- | --- |
| Deux sources | Une restriction de rôle et une restriction de groupe s'additionnent par union. Un groupe ne peut jamais élargir ce qu'un rôle a restreint, et il n'existe de dérogation dans aucun des deux sens. |
| Casse | La comparaison ignore la casse, donc Salary, salary et SALARY désignent le même champ. |
| Indexation | Les restrictions sont indexées par ressource de permission, la même ressource qui protège l'enregistrement lui-même — ni par type d'entité, ni par groupe de champs. |
| Portée du mécanisme | Le même mécanisme couvre les champs intégrés d'un écran et ses champs personnalisés. Une seule liste de champs restreints, un seul comportement. |
| Exemption | L'administrateur système de la plateforme est toujours exempté et voit toujours chaque champ. C'est la même exemption que fait déjà le mécanisme intégré. |

## Ce que voit une personne restreinte

Rien du tout. Le champ n'est ni grisé, ni vide, ni marqué comme masqué — l'entrée est omise du formulaire d'enregistrement et de la liste des enregistrements, entièrement.

Un champ omis est indissociable d'un champ qui n'a jamais été défini. C'est délibéré : afficher un espace réservé indiquerait à quelqu'un qu'une valeur existe sans qu'il soit autorisé à la voir, ce qui est déjà une information. Cela signifie aussi qu'un collègue signalant qu'un champ manque décrit peut-être une restriction plutôt qu'un défaut — vérifiez les restrictions de rôle et de groupe avant de partir à la recherche d'un bogue.

## Enregistrer autour d'un champ masqué

C'est la partie qui mérite d'être bien comprise, car l'implémentation évidente détruirait des données. Quand quelqu'un enregistre un enregistrement, l'enregistrement remplace tout l'ensemble des valeurs de champs personnalisés d'un coup — donc un champ absent de la requête signifierait normalement « l'effacer ».

Un champ restreint est absent pour une raison totalement différente : il n'a jamais été envoyé à cette personne. Le produit distingue ces deux cas, et laisse la valeur stockée d'un champ restreint exactement telle qu'elle était. Quelqu'un qui ne peut pas voir une valeur ne peut plus l'effacer en modifiant l'enregistrement autour d'elle.

> [!NOTE]
> **La conséquence pratique**
> 
> Vous pouvez en toute sécurité donner à quelqu'un un accès de modification sur un enregistrement tout en restreignant un champ sensible dessus. Ses modifications ordinaires passent, et la valeur qu'il ne peut pas voir survit intacte.

## Écrire délibérément dans un champ restreint

Une tentative d'écrire explicitement dans un champ restreint est purement refusée, et rien d'autre dans le même enregistrement n'est appliqué non plus. Rejeter toute la requête plutôt que de silencieusement ignorer ce seul champ est délibéré : un enregistrement rapporté comme réussi mais manquant silencieusement un champ est l'échec le plus difficile à remarquer.

Le refus se déclenche aussi quand la valeur soumise se trouve être égale à celle stockée, de sorte que personne ne peut deviner une valeur masquée en testant quelles soumissions sont acceptées.

| Tentative | Résultat |
| --- | --- |
| Enregistrer la fiche en ne changeant que les champs que vous pouvez voir | Réussit. La valeur stockée du champ restreint est laissée exactement telle quelle, pas effacée. |
| Envoyer une valeur pour le champ restreint | Refusé avec un message nommant le champ, et l'enregistrement n'est pas du tout sauvegardé — pas même les champs que vous étiez autorisé à changer. |
| Envoyer la valeur actuelle du champ restreint | Refusé de la même façon. Le résultat ne dépend pas de la justesse de votre supposition, il ne peut donc pas servir à sonder la valeur. |
| Lire directement les valeurs de champs personnalisés de l'enregistrement | Le champ restreint est absent de la réponse. C'était la brèche que la sécurité au niveau du champ laissait ouverte spécifiquement pour les champs personnalisés, et elle est fermée. |

## Obligatoire et restreint ne peuvent pas être combinés

Un champ obligatoire ne peut jamais être rempli par quelqu'un qui n'est pas autorisé à le voir — il lui serait impossible d'enregistrer la fiche du tout. Le produit refuse donc la combinaison, quel que soit l'ordre dans lequel vous la tentez.

| Tentative | Ce que vous voyez |
| --- | --- |
| Restreindre un champ actuellement obligatoire | Refusée, en nommant le champ. |
| Marquer un champ obligatoire alors qu'un rôle ou un groupe le restreint | Refusée, en nommant le champ et en vous invitant à retirer d'abord la restriction ou à laisser le champ facultatif. |

> [!NOTE]
> **L'ordre n'aide pas**
> 
> Effectuer les deux opérations dans l'autre ordre ne contourne pas la règle. Les deux sens sont vérifiés, il n'existe donc aucune séquence qui laisse un champ à la fois obligatoire et restreint.

## Où d'autre une restriction s'étend

Une restriction n'est pas seulement une affaire de formulaire. Elle s'applique de façon cohérente partout où les valeurs du champ pourraient autrement apparaître.

- Le formulaire d'enregistrement : le champ est omis.
- La liste des enregistrements : la colonne est omise.
- L'API des valeurs de champs personnalisés : le champ est absent de la réponse, et refusé à l'écriture.
- L'export en feuille de calcul des définitions : les colonnes restreintes sont absentes du fichier plutôt que présentes et vides.

## Un exemple concret

Restreindre un champ salaire sur un enregistrement de personnel, et confirmer son comportement.

### Step 1: Définissez le champ et donnez-lui une valeur

En tant qu'administrateur pouvant tout voir, définissez un champ personnalisé avec la clé salary sur le type d'enregistrement personnel, et définissez une valeur sur un enregistrement.

### Step 2: Restreignez-le sur un rôle

Ajoutez salary à la liste des champs restreints sur la permission concernée dans un rôle, puis connectez-vous en tant que quelqu'un détenant uniquement ce rôle.

### Step 3: Confirmez qu'il est absent, pas vide

Ouvrez le même enregistrement de personnel. Le champ Salary ne devrait pas du tout figurer sur le formulaire, et il ne devrait y avoir aucune colonne Salary dans la liste du personnel. Si vous le voyez vide plutôt qu'absent, la restriction n'est pas appliquée.

### Step 4: Enregistrez la fiche et vérifiez que la valeur a survécu

En tant qu'utilisateur restreint, changez autre chose sur l'enregistrement et enregistrez. Puis, en tant qu'administrateur non restreint, rouvrez l'enregistrement et confirmez que le salaire est toujours là. C'est le cas qui détruirait des données dans une implémentation naïve.

### Step 5: Confirmez les deux règles qui protègent la configuration

Essayez de marquer salary comme obligatoire pendant que la restriction est en place — refusé. Retirez la restriction, marquez-le obligatoire, puis essayez de le restreindre à nouveau — également refusé. Enfin, placez la même clé dans les restrictions d'un groupe d'utilisateurs plutôt que d'un rôle, et confirmez qu'elle se comporte à l'identique.

> [!NOTE]
> **Une réserve honnête sur la vérification**
> 
> Chaque comportement d'autorisation décrit sur cette page est appliqué par de véritables garde-fous testés unitairement, mais il n'existe actuellement aucun test automatisé de bout en bout le prouvant à travers toute la pile HTTP. Cela rend la vérification manuelle véritablement informative ici plutôt que redondante — si vous mettez en service un espace de travail où un champ ne doit pas être vu, vérifiez-le une fois à la main.

---

## See Also

- [Gestion des clés et chiffrement d'enveloppe](../../technical-docs/15-module-custom-fields)
- [Rôles et Permissions (RBAC)](../../technical-docs/03-module-identity)
- [Gestion des champs](../../technical-docs/15-module-custom-fields)

