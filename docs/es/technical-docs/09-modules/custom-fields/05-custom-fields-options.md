# Opciones

Cómo escribir las respuestas permitidas para los campos Select y MultiSelect: el editor bilingüe de opciones, cómo se compara un valor enviado, y qué le hace a los registros ya existentes añadir, renombrar o eliminar una opción.

Un campo Select o MultiSelect lleva su propia lista de respuestas permitidas. La lista pertenece al campo —no hay ninguna lista compartida reutilizada entre varios campos— y se escribe en el formulario de definición, en el cuadro Options que aparece en cuanto eliges cualquiera de esos dos tipos de valor. Los dos tipos usan exactamente la misma lista y el mismo editor; la única diferencia es que una respuesta MultiSelect puede contener varias entradas de ella a la vez.

> [!WARNING]
> **El texto de la opción en inglés es la respuesta almacenada**
> 
> No hay ningún código oculto independiente detrás de una opción. La etiqueta en inglés que escribes es literalmente lo que se graba en cada registro que la elige, y es contra lo que el producto compara un valor enviado. La etiqueta en árabe es solo para mostrarse. Este único hecho explica por completo el comportamiento de esta página.

## El editor de opciones

Las opciones se editan como una lista de filas y no como texto libre. Cada fila es una opción.

- Add option añade una fila al final de la lista.
- Cada fila lleva una etiqueta en inglés y una etiqueta en árabe.
- Remove option elimina una fila.
- El orden de las filas es el orden en que se ofrecen las opciones en el formulario del registro, de arriba abajo.
- Una lista vacía muestra un aviso para añadir la primera opción: un campo Select sin opciones no se puede guardar.

Las dos etiquetas se almacenan como dos listas paralelas, emparejadas fila por fila. Un lector árabe ve la etiqueta en árabe; la respuesta grabada en el registro es la de inglés en cualquier caso. Dejar en blanco una etiqueta en árabe está permitido, y esa opción entonces muestra su etiqueta en inglés a cualquier persona.

## Un ejemplo completo

Un campo de talla de camiseta en un tipo Select, con tres opciones. La columna de la derecha es lo que realmente termina en un registro.

| Etiqueta en inglés | Etiqueta en árabe | Almacenado en el registro |
| --- | --- | --- |
| Small | صغير | Small |
| Medium | متوسط | Medium |
| Large | كبير | Large |

Un usuario que lee en árabe y elige متوسط almacena Medium, exactamente igual que un usuario que lee en inglés y elige Medium. Ambos ven su propio idioma tanto al elegir como al consultarlo después; el dato subyacente es un único valor consistente.

## Cómo se compara un valor enviado

El valor enviado se recorta y después se compara exactamente con las etiquetas en inglés. La comparación distingue mayúsculas de minúsculas. Usando las tres opciones anteriores:

| Valor enviado | Qué ocurre |
| --- | --- |
| Medium | Aceptado, y almacenado como Medium. |
| " Medium" con un espacio inicial | Aceptado. Los dos lados se recortan antes de la comparación, así que los espacios que lo rodean nunca provocan un rechazo espurio. |
| medium | Rechazado: VALIDATION_INVALID_FORMAT. Las mayúsculas y minúsculas importan, lo que también significa que Medium y medium pueden coexistir legítimamente como dos opciones independientes si de verdad lo quieres así. |
| متوسط | Rechazado si se envía directamente a la API: solo se comparan las etiquetas en inglés. Elegir متوسط en la interfaz funciona con normalidad, porque la interfaz envía por debajo la etiqueta en inglés. |
| Extra-Large | Rechazado: VALIDATION_INVALID_FORMAT, con un mensaje que cita tanto el valor rechazado como la clave del campo. |
| Un valor en blanco | Tratado como vacío: se almacena como borrado en un campo opcional, se rechaza con VALIDATION_REQUIRED en uno obligatorio. |

## Particularidades de MultiSelect

MultiSelect reutiliza esta misma lista y este mismo editor. Lo que cambia es el valor: varias respuestas a la vez, en el orden en que se eligieron, hasta un tope fijo de 19.

| Valor enviado | Qué ocurre |
| --- | --- |
| Blue, y luego Red, en un campo cuya lista de opciones tiene Red antes que Blue | Aceptado, y devuelto como Blue y luego Red: el orden en que se eligió, no el orden en que se listaron las opciones. |
| Quitar una selección de tres | Aceptado. Quitar una selección deja las demás en su orden relativo existente. |
| Una vigésima selección | Rechazado: VALIDATION_MAX_LENGTH, indicando el tope de 19. El selector hace que toda opción no seleccionada deje de poder elegirse en cuanto se llega a 19, y muestra un contador en vivo «N de 19 seleccionadas», así que esto normalmente no se puede alcanzar desde la interfaz. |
| La misma opción seleccionada dos veces | Rechazado: VALIDATION_UNIQUE. Una selección repetida se rechaza, no se reduce. |
| Una lista explícitamente vacía | Tratado como vacío, exactamente igual que un valor escalar en blanco para cualquier otro tipo: se borra en un campo opcional, se rechaza en uno obligatorio. |

> [!NOTE]
> **El orden de selección no es el orden de las opciones**
> 
> Como una respuesta MultiSelect conserva el orden en que se eligió, una columna de lista que muestre esa respuesta no tiene garantizado leerse en el orden en que redactaste las opciones. Eso es lo que hace que el orden se conserve con fidelidad, pero sorprende a la mayoría de la gente la primera vez que se da cuenta.

## Cambiar la lista más adelante

La lista de opciones es editable en cualquier momento. Como el texto de la opción es la respuesta almacenada, algunas ediciones alcanzan hacia atrás a los registros ya existentes y otras no.

| Edición | Efecto sobre los registros ya existentes |
| --- | --- |
| Añadir una opción nueva | Ninguno. Las respuestas existentes no se tocan; la opción nueva simplemente pasa a estar disponible. |
| Renombrar una etiqueta en inglés | Cada registro que ya tenía el texto antiguo muestra ahora el texto nuevo. No se migra nada y no se pierde nada, porque la fila de la opción es a lo que apunta el registro, pero la respuesta que ve la gente ha cambiado bajo sus pies. |
| Eliminar una opción | Los registros que ya la tenían conservan su respuesta almacenada y la siguen mostrando. La opción deja de ofrecerse a cualquiera nuevo, y la próxima vez que alguien edite uno de esos registros tendrá que elegir una respuesta distinta para poder guardarlo. |
| Reordenar las filas | Cambia el orden en que se ofrecen las opciones. No cambia ninguna respuesta almacenada, y no reordena una respuesta MultiSelect ya existente, que conserva el orden en que se eligió. |
| Cambiar solo una etiqueta en árabe | Solo afecta a la visualización. La respuesta almacenada es la etiqueta en inglés, así que no cambia nada en los datos. |

> [!WARNING]
> **Renombra con cuidado, y prefiere añadir**
> 
> Renombrar una opción es la única edición que reescribe en silencio el aspecto del historial: un registro que respondió «Medium» el año pasado se leerá como aquello en lo que hayas renombrado Medium. Si la distinción te importa, añade una opción nueva y deja de ofrecer la antigua en lugar de renombrarla.

## Errores de opciones que puedes ver

| Situación | Qué ves |
| --- | --- |
| Guardar un campo Select o MultiSelect con la lista vacía | Rechazada: las opciones son obligatorias para los campos Select. |
| Opciones aportadas en un tipo que no las admite | Rechazada: las opciones solo se permiten para campos Select. |
| Un valor que no es una de las opciones | Rechazada: VALIDATION_INVALID_FORMAT, citando el valor y la clave del campo. |
| Más de 19 selecciones en MultiSelect | Rechazada: VALIDATION_MAX_LENGTH, indicando el tope de 19. |
| La misma opción de MultiSelect dos veces en un mismo guardado | Rechazada: VALIDATION_UNIQUE, citando el valor repetido. |

## Qué no hace la lista de opciones

Tres cosas que razonablemente se piden, y cuál es la respuesta hoy.

- La lista integrada propia de este campo no se puede reutilizar en otro campo: las Options de cada campo son suyas, escritas aquí. Sin embargo, una lista de países que necesiten tres campos ya no hay que escribirla tres veces: vincula los tres a un Option Set compartido y versionado en su lugar (ver Conjuntos de Opciones) y edítalo una sola vez.
- No hay ningún color, icono o código por opción que puedas fijar. La etiqueta es toda la opción en lo que respecta al formulario de definición.
- No hay ningún tope sobre cuántas opciones puede tener una lista, pero una respuesta MultiSelect sigue sin poder seleccionar más de 19 de ellas.

---

## See Also

- [Tipos de Valor](../../technical-docs/09-modules/custom-fields)
- [Definir un Campo](../../technical-docs/09-modules/custom-fields)

