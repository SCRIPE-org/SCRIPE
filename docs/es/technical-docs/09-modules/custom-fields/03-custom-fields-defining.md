# Definir un Campo

El formulario de definición control por control, el recorrido completo, las reglas para las claves, cómo crear un campo desde dentro de un registro, cada rechazo, y qué se puede seguir cambiando después de guardar.

Las definiciones de campo viven en la pantalla Custom Fields, dentro del espacio de trabajo de Administration. Esta página recorre el formulario entero: cada control, qué lo revela, qué hace, y qué ocurre cuando se rechaza un guardado. Los nombres de los controles se dan tal como aparecen en la interfaz en inglés.

> [!TIP]
> **Dos decisiones que tomar antes de abrir el formulario**
> 
> El tipo de registro y el tipo de valor son ambos permanentes una vez guardados, y también lo es la clave. Lo demás se puede editar después. Si no estás seguro de qué tipo de valor encaja, lee antes la página Tipos de Valor: volver a crear un campo significa perder la totalidad de las respuestas ya almacenadas contra él.

## Dónde está la pantalla

Los campos personalizados se administran desde cuatro pantallas relacionadas.

- La propia pantalla Custom Fields, en el espacio de trabajo de Administration, es donde se crean, editan, desactivan y eliminan las definiciones, y donde se asigna un validador.
- La pantalla Field Groups, a la que se llega desde un enlace en el encabezado de esa página, agrupa los campos de un tipo de registro bajo encabezados.
- Las pantallas Value Types y Entity Types, a las que también se llega desde ese encabezado, son referencias de solo lectura. Por diseño no tienen entrada propia en el menú lateral.
- El enlace Add custom field al final de la sección Custom Fields de un formulario de registro abre el mismo formulario de definición en un panel lateral, sin salir del registro.

## El formulario, control por control

Hay controles que no están siempre visibles. Varios aparecen solo cuando se elige un tipo de valor o un alcance concreto, razón por la que el formulario, en un día cualquiera, parece más corto que esta tabla.

| Control | Qué hace | Cuándo aparece |
| --- | --- | --- |
| Entity Type | Elige el tipo de registro al que pertenece el campo. Los tipos de registro sin pantalla propia en esta aplicación se listan después de los demás y se marcan como API only: un campo en uno de esos tipos se puede alcanzar a través de la API pero no tiene dónde representarse. | Al crear. Fijo y no editable cuando el formulario se abre desde dentro de un registro, y permanente una vez guardado. |
| Key | Fija el nombre técnico usado en los mensajes de error, en las exportaciones y en la API. En minúsculas, debe empezar por una letra, y solo puede contener letras, dígitos y guiones bajos. | Solo al crear. Permanente una vez guardado. |
| Label (English) | La etiqueta en inglés mostrada encima del campo en cada formulario. Obligatoria. | Siempre. |
| Label (Arabic) | La etiqueta en árabe. Opcional: un lector árabe ve la etiqueta en inglés cuando esta está en blanco. | Siempre. |
| Value Type | Elige uno de los veintidós tipos, decidiendo el control, la validación y el almacenamiento. Elegirlo es lo que revela el cuadro Options, el desplegable Validator o el desplegable Target Entity Type. | Solo al crear. Permanente una vez guardado. |
| Placeholder (English) | Sugerencia opcional, en gris, mostrada dentro del campo vacío, en inglés; por ejemplo, «e.g. Enter your shirt size». | Solo para los tipos de valor cuyo control admite algún texto de sugerencia. Boolean, Rating, Color, Date y los demás tipos basados en selector no tienen ninguno. |
| Placeholder (Arabic) | La misma sugerencia en árabe. | Solo para los tipos de valor cuyo control admite algún texto de sugerencia. Boolean, Rating, Color, Date y los demás tipos basados en selector no tienen ninguno. |
| Options | Contiene la lista de respuestas permitidas, una fila por opción, con una etiqueta en inglés y otra en árabe para cada una. Ver la página Opciones. | Solo cuando el tipo de valor es Select o MultiSelect. |
| Validator | Asigna una de las 13 comprobaciones de formato integradas. Por defecto no hay validador. Ver la página Validadores. | Solo cuando el tipo de valor es Text. Nunca se muestra para los otros veintiún tipos. |
| Validator Parameter | Aporta el parámetro que necesita una comprobación parametrizada: un desplegable de país para Postal Code, texto libre para las otras cinco. | Solo una vez elegido uno de los seis validadores parametrizados. |
| Target Entity Type | Ancla el campo a un tipo de registro, de modo que cada valor debe apuntar a un registro de ese tipo. Su primera opción, Not pinned — any allowed type, es una elección real y permanente y no un simple relleno: déjala así y cada valor indicará en su lugar su propio tipo de registro. Es la única forma de quitar un anclaje, así que sigue disponible incluso cuando la lista de tipos está vacía o falla al cargar, y el control nunca se deshabilita. | Solo cuando el tipo de valor es Entity Reference. Un campo User Reference nunca lo muestra, porque su único destino legal lo fija la plataforma y no hay nada que elegir. A diferencia de los tres ajustes permanentes, este se puede cambiar más adelante; lee la advertencia del formulario de edición antes de hacerlo. |
| Field Group | Coloca el campo bajo uno de los grupos de campos del tipo de registro, o bajo ningún grupo. Cambiar el tipo de registro borra la elección. | Solo cuando tienes el permiso de visualización de grupos de campos y —en la pantalla completa— una vez elegido un tipo de registro; el panel abierto desde dentro de un registro lo muestra en cuanto tienes el permiso, porque ya conoce el tipo de registro. Se muestra en ambos casos incluso cuando el tipo de registro elegido todavía no tiene grupos, ofreciendo solo la entrada de ningún grupo hasta que exista alguno. |
| Required | Rechaza un guardado que deje el campo en blanco. Un valor hecho solo de espacios cuenta como en blanco para cualquier tipo de valor. | Siempre. |
| Sort Order | Sitúa el campo respecto a los demás campos personalizados del formulario. Los números más bajos van primero. | Siempre. |
| Sensitivity | Etiqueta cómo debe tratarse el contenido del campo: Unclassified, Internal, Confidential o Restricted. Por defecto es Unclassified. Es una etiqueta para la elaboración de informes y el tratamiento en las exportaciones; no controla quién puede ver el campo. | Siempre. |
| Include in exports | Marca si los valores de este campo deben incluirse en las exportaciones. Activado por defecto. Es una cuestión de orden y no un permiso —cualquiera que ya pueda leer el campo puede seguir leyendo sus valores en otro sitio— y no elimina el campo de la exportación de definiciones, que lo lista en cualquier caso. | Siempre. |
| Active | Si el campo se sigue ofreciendo en los formularios. Desactivarlo retira el campo sin tocar las respuestas ya almacenadas contra él. | Al editar. Un campo recién creado está activo. |
| Global (all tenants) | Crea el campo para cada espacio de trabajo de la plataforma en lugar de para uno solo. Los campos globales se saltan la cuota por espacio de trabajo, y después solo un administrador de la plataforma puede editarlos o eliminarlos. | Solo para un Super Admin de la plataforma que trabaje sin ningún espacio de trabajo seleccionado. Solo al crear: el alcance de un campo es permanente. |

## Paso a paso

El flujo completo, para el caso habitual de un campo con alcance de espacio de trabajo.

### Step 1: Abre la pantalla Custom Fields y elige Add

La pantalla lista cada campo que tu espacio de trabajo puede ver, incluidos los campos globales heredados de la plataforma. Las filas globales llevan una insignia y no ofrecen controles de edición ni eliminación.

### Step 2: Elige el tipo de registro

Elige el tipo de registro al que pertenece el campo. Si tu tipo de registro está marcado como API only, detente y reconsidéralo: el campo se guardará, pero nada en la interfaz lo mostrará.

### Step 3: Elige el tipo de valor

Elige entre los veintidós. Esta es la decisión que no se puede deshacer después, y también es lo que hace que aparezcan más abajo en el formulario el cuadro Options, el desplegable Validator o el desplegable Target Entity Type.

### Step 4: Ponle nombre al campo

Introduce la etiqueta en inglés, una etiqueta en árabe si tienes una, y la clave. La clave es permanente, así que elige algo que sigas reconociendo en un mensaje de error dentro de un año.

### Step 5: Rellena los ajustes propios del tipo

Para Select y MultiSelect, añade las opciones. Para Text, elige un validador si quieres uno y aporta su parámetro. Para Entity Reference, decide si anclar un Target Entity Type. Añade textos de sugerencia si el control los admite.

### Step 6: Ajusta el comportamiento y la posición

Activa o desactiva Required, ajusta el Sort Order, y elige un Field Group si los usas. Un grupo solo se ofrece si pertenece al tipo de registro que elegiste.

### Step 7: Ajusta la clasificación

Sensitivity es por defecto Unclassified e Include in exports está activado por defecto. Deja ambos como están salvo que tengas un motivo; el valor por defecto de la exportación existe en particular para que ningún campo falte en silencio de una hoja de cálculo.

### Step 8: Guarda, y lee el mensaje si se rechaza

Un rechazo siempre es específico sobre qué está mal. La tabla más abajo de esta página lista cada rechazo con el que te puedes encontrar y qué significa.

## Elegir una clave

La clave es el nombre técnico del campo. Aparece en cada mensaje de error, en la exportación a hoja de cálculo, y en la API. Debe estar en minúsculas, empezar por una letra, y contener solo letras, dígitos y guiones bajos, y debe ser única para ese tipo de registro dentro de tu espacio de trabajo.

| Clave | Qué ocurre |
| --- | --- |
| shirt_size | Aceptada. Esta es la forma a la que hay que aspirar. |
| preferred_foot_2 | Aceptada. Los dígitos y los guiones bajos están bien después del primer carácter. |
| Shirt_Size | Rechazada. Las claves van en minúsculas. |
| 2nd_language | Rechazada. Una clave debe empezar por una letra. |
| shirt-size | Rechazada. Los guiones no forman parte de la gramática; usa un guion bajo. |
| shirt size | Rechazada. No se permiten espacios. |

> [!WARNING]
> **La clave es permanente**
> 
> Una vez guardado el campo, nadie puede cambiar la clave, porque las respuestas ya almacenadas se localizan por ella. Si una clave está mal, el campo tiene que eliminarse y volver a crearse, y eliminarlo destruye las respuestas ya registradas contra él. Este es, con diferencia, el arrepentimiento más frecuente al definir un campo con prisas.

## Añadir un campo desde dentro de un registro

No tienes que dejar lo que estás haciendo para añadir un campo. Cada formulario compatible con campos personalizados termina su sección Custom Fields con un enlace Add custom field, protegido por el permiso de creación.

### Step 1: Haz clic en Add custom field

El formulario de definición se abre en un panel lateral y no en un cuadro de diálogo sobre otro cuadro de diálogo. El formulario del registro que hay detrás sigue visible y legible, y no se pierde nada de lo que ya hubieras escrito en él.

### Step 2: Observa que el tipo de registro está fijo

El tipo de registro se muestra como contexto y no como un desplegable: es el que corresponda a la pantalla en la que ya estás. Cualquier otro control se comporta exactamente igual que en la pantalla completa, selector de validador incluido, con una novedad que tiene este panel y que la pantalla completa no — ver el punto siguiente.

### Step 3: Adjuntar opcionalmente un Option Set compartido

Para Select o MultiSelect, este panel —y solo este panel, no el propio formulario de la pantalla completa— ofrece un selector de Option Set junto al editor manual de Options. Elegir uno lo vincula al campo en el mismo momento en que se crea, en el mismo paso: las opciones manuales ya escritas arriba se conservan, combinadas con las del conjunto en lugar de sustituidas por él. Solo se muestra cuando tienes tanto el permiso de visualización de conjuntos de opciones como el de vinculación.

### Step 4: Rellena y guarda

El panel se cierra y el campo nuevo aparece de inmediato en el formulario del registro, que sigue abierto, vacío y listo para rellenar.

### Step 5: Continúa con el registro

Rellena el nuevo campo junto con lo demás y guarda el registro una sola vez. La definición y la respuesta son dos guardados distintos, en ese orden.

> [!NOTE]
> **Si el enlace no está**
> 
> El enlace Add custom field solo aparece para quien tiene el permiso de creación. Sin él, la sección Custom Fields sigue funcionando con normalidad para rellenar los campos ya existentes; solo falta el atajo para definir uno nuevo. Y en un tipo de registro sin ningún campo personalizado definido todavía, la sección Custom Fields no aparece en absoluto.

## Qué se rechaza, y por qué

Cada rechazo al definir un campo lleva un mensaje concreto. Estos son los que realmente puedes encontrarte desde el formulario o desde una solicitud que lo evite.

| Situación | Qué ves |
| --- | --- |
| Una clave que ya existe para ese tipo de registro | Rechazada por ya existir. Las claves son únicas por tipo de registro dentro de un espacio de trabajo; la misma clave en otro tipo de registro es válida. |
| Un tipo de registro que no está registrado | Rechazada, indicando la clave: no es un tipo de entidad registrado. Solo se alcanza saltándose el desplegable. |
| Un campo Select o MultiSelect sin opciones | Rechazada: las opciones son obligatorias para los campos Select. |
| Opciones aportadas para un tipo que no las admite | Rechazada: las opciones solo se permiten para campos Select. |
| Un validador asignado a un campo que no es Text | Rechazada, indicando el tipo: un validador solo se puede asignar a un campo Text. El desplegable ni siquiera se muestra para esos tipos, así que esto es el servidor rechazando lo mismo por segunda vez. |
| Un validador parametrizado con su parámetro en blanco | Rechazada, indicando el validador: necesita un parámetro. |
| Un parámetro aportado para un validador que no admite ninguno | Rechazada, indicando el validador: no admite ningún parámetro. |
| Marcar un campo como obligatorio mientras un rol o grupo lo restringe | Rechazada, indicando el campo: no se puede hacer obligatorio mientras está restringido. Elimina antes la restricción, o deja el campo opcional. |
| Un grupo de campos que pertenece a otro tipo de registro | Rechazada: el grupo de campos elegido pertenece a un tipo de entidad distinto. Cambiar el tipo de registro en el formulario borra la elección de grupo exactamente por este motivo. |
| Anclar a un destino que no es un tipo de registro registrado | Rechazada, indicando el identificador: no es un tipo de entidad registrado. Solo se alcanza saltándose el desplegable, que no ofrece nada sin registrar. |
| Anclar un campo User Reference a cualquier cosa que no sea una cuenta de usuario | Rechazada, indicando el tipo de valor y listando qué sí permite. El desplegable no se muestra en absoluto para ese tipo, así que esto es el servidor rechazando lo que el formulario ya se negó a ofrecer. |
| Crear un campo global sin ser un Super Admin de la plataforma | Rechazada: solo un Super Admin de la plataforma puede crear un campo personalizado global. |
| Superar el límite de campos de tu plan | Rechazada por cuota. La edición Free no permite ningún campo; el resto de planes tienen su propio máximo por espacio de trabajo. Los campos globales de la plataforma no cuentan para él. |

## Después de guardar: qué se puede seguir cambiando

Tres cosas son permanentes; lo demás no. Merece la pena saber cuáles son antes de guardar y no después.

| Editable en cualquier momento | Permanente una vez guardado |
| --- | --- |
| ✅ Las dos etiquetas, y los dos textos de sugerencia | ❌ El tipo de registro |
| ✅ Required, salvo que un rol o grupo de usuarios restrinja el campo | ❌ La clave |
| ✅ El Sort Order, y el Field Group | ❌ El tipo de valor |
| ✅ Sensitivity, e Include in exports | ❌ El alcance: de espacio de trabajo o global |
| ✅ Active, que retira el campo sin tocar sus respuestas almacenadas |  |
| ✅ La lista de opciones, aunque renombrar una opción cambia lo que muestran los registros existentes |  |
| ✅ El validador y su parámetro, aunque esto nunca vuelve a comprobar las respuestas ya guardadas |  |
| ✅ El Target Entity Type de un campo Entity Reference: las respuestas ya almacenadas siguen funcionando, y el siguiente guardado de una del tipo antiguo se rechaza hasta que se vuelva a elegir |  |

No existe ninguna vía de migración para ninguno de los cuatro ajustes permanentes. Equivocarse en uno significa eliminar el campo y empezar de nuevo, lo que destruye las respuestas ya registradas contra él.

## Comprobar que ha funcionado

Cuatro comprobaciones rápidas que detectan casi cualquier error.

1. Abre un registro de ese tipo. La sección Custom Fields debería mostrar tu campo nuevo, vacío, con la etiqueta y el texto de sugerencia que fijaste.
2. Escribe un valor y guarda. Que no haya ningún error significa que el valor se aceptó; vuelve a abrir el registro y confirma que sigue ahí.
3. Borra el valor y guarda de nuevo. En un campo opcional esto debería funcionar y dejar el campo genuinamente vacío, no mostrando el valor anterior.
4. Comprueba la lista de registros. Tu campo también debería ser ahí una columna adicional, mostrando la respuesta de cada registro a la vez.

> [!NOTE]
> **Si el campo no aparece**
> 
> Comprueba primero el tipo de registro: un campo definido contra un tipo de registro marcado como API only no tiene dónde representarse. Después comprueba Active. Después comprueba si un rol o grupo de usuarios restringe la clave del campo, porque un campo restringido se omite por completo en lugar de mostrarse en blanco, y se ve exactamente igual que un campo que nunca se definió.

---

## See Also

- [Tipos de Valor](../../technical-docs/09-modules/custom-fields)
- [Opciones](../../technical-docs/09-modules/custom-fields)

