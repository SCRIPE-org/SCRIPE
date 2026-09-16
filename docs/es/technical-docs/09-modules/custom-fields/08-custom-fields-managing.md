# Gestión de Campos

Editar y retirar definiciones, el cuadro de historial de cambios, el informe de uso e impacto, eliminar sin destruir datos, la exportación de 18 columnas, y las dos pantallas de referencia de solo lectura.

Una vez que los campos existen, la pantalla Custom Fields es donde se cuidan: se editan, se retiran, se auditan, se miden y se exportan. Esta página cubre cada una de esas acciones, y las dos pantallas de referencia de solo lectura que responden a «qué tipos existen» y «a qué tipos de registro puedo asociarlo».

## El menú de fila

Cada campo de la lista tiene un menú de fila con ocho acciones. Cada una necesita su propio permiso, así que un rol puede ver unas y no otras.

| Acción | Qué hace | Permiso |
| --- | --- | --- |
| Edit | Abre el formulario de definición, completado con el detalle completo del campo. | custom-fields.update |
| Option sets | Asigna, configura o desvincula un Option Set compartido y versionado para campos Select o MultiSelect. | custom-field-option-sets.view |
| Visibility rules | Abre el cuadro de reglas de visibilidad condicional para configurar reglas de mostrar u ocultar evaluadas contra campos hermanos. | custom-field-visibility-rules.view |
| Convert value type | Abre un cuadro de diálogo para convertir el tipo de valor del campo: elige un destino entre los tipos a los que puede convertirse de forma segura, confirma si la conversión implica pérdida de datos, y revierte el cambio después si hace falta. | custom-fields.update |
| Version history & drafts | Abre el panel de historial de versiones: consulta la cadena de versiones, genera un nuevo borrador, o publica o descarta uno ya generado. | custom-fields.view |
| History | Lista cada cambio registrado en la definición del campo, del más reciente al más antiguo, con quién lo hizo y cuándo. | custom-fields.view |
| Usage & impact | Informa de cuántas respuestas tiene el campo, desglosadas por tipo de registro, y si eliminarlo destruiría datos. | custom-fields.view |
| Delete | Elimina la definición; se rechaza primero si tiene respuestas, hasta que lo confirmes explícitamente. | custom-fields.delete |

## Editar una definición

Editar abre el mismo formulario que crear, con los ajustes permanentes mostrados pero no editables: tipo de registro, clave, tipo de valor y alcance. Lo demás se puede cambiar, y los cambios surten efecto en el siguiente formulario que abra alguien.

Si el detalle que hay detrás del botón Edit no se carga, el formulario deliberadamente no se abre, y en su lugar recibes un mensaje. Eso es una salvaguarda y no un inconveniente: la fila de la lista no lleva las opciones, los textos de sugerencia ni el validador, así que abrir un formulario completado a partir de ella y guardar borraría los tres en silencio.

> [!NOTE]
> **Dos ediciones alcanzan hacia atrás**
> 
> Renombrar una opción cambia lo que muestra cada registro existente, porque el texto de la opción es la respuesta almacenada. Asignar o cambiar un validador no vuelve a comprobar las respuestas ya guardadas, así que un campo puede contener valores que su propio validador actual rechazaría. Ambos casos se cubren en detalle en las páginas Opciones y Validadores.

## Administración de reglas de visibilidad

Las reglas de visibilidad permiten mostrar u ocultar campos de forma dinámica en los formularios de registro según los valores de campos personalizados hermanos del mismo tipo de registro. Cuando una regla está activa, tanto los formularios del lado cliente como la validación del lado servidor evalúan las condiciones de forma determinista.

| Operador | Condición evaluada | Ejemplo de disparo |
| --- | --- | --- |
| Equals | El valor del campo controlador coincide exactamente con el valor de destino. | Mostrar Kit Size cuando Staff Role sea igual a Coach. |
| Does not equal | El campo controlador tiene cualquier valor distinto del valor de destino. | Mostrar Dietary Requirements cuando Meal Plan no sea igual a None. |
| Is empty | El campo controlador no tiene ninguna respuesta almacenada, o es nulo. | Mostrar Explanation cuando ID Number esté vacío. |
| Is not empty | El campo controlador tiene cualquier valor no nulo y no vacío. | Mostrar Expiry Date cuando Passport Number no esté vacío. |
| In set | La respuesta del campo controlador es uno de varios valores separados por coma. | Mostrar Specialization cuando Department esté en Medical, Coaching, Analytics. |
| Not in set | La respuesta del campo controlador no es ninguno de los valores listados. | Mostrar General Notes cuando Category no esté en VIP, Board. |
| Greater than | La respuesta numérica o de fecha supera estrictamente el umbral. | Mostrar Clearance Details cuando Security Level sea mayor que 3. |
| Less than | La respuesta numérica o de fecha está estrictamente por debajo del umbral. | Mostrar Parental Consent cuando Age sea menor que 18. |

Un campo con varias reglas solo es visible cuando se cumplen todas ellas: un simple Y entre todas, no una competición entre las acciones Show y Hide, porque cada regla solo expresa una condición bajo la que ser visible. Priority ordena las reglas únicamente a efectos de diagnóstico y visualización; nunca cambia qué reglas se aplican. Un campo que una regla está ocultando en ese momento también se omite de la validación Required, así que una condición que nadie puede ver nunca bloquea un guardado.

> [!TIP]
> **Solo se condiciona a campos hermanos**
> 
> Una regla solo puede referenciar campos hermanos definidos exactamente en el mismo tipo de entidad. No se permiten condiciones entre entidades distintas (por ejemplo, comprobar un ajuste del espacio de trabajo desde un campo de persona), para preservar la integridad transaccional de un único registro.

## Conversión de tipo de valor y reversión

Convertir el tipo de valor declarado de un campo es una operación aparte, a la que se llega desde su propia acción del menú de fila y no desde el formulario de edición: cambia cómo se representan las respuestas ya almacenadas, no solo el aspecto que tendrán las futuras. Solo se permiten nueve pares de tipos concretos; cualquier otro par se rechaza de plano, incluido cualquier par que implique un tipo de referencia, File, Image o RichText.

| Nivel de seguridad | Pares de tipos admitidos | Garantía de conservación de datos |
| --- | --- | --- |
| Sin pérdidas | Text → LongText, Number → Text, Number → LongText, Percent → Text, Rating → Text, Percent → Number, Rating → Number | Cada valor existente se interpreta directamente en el tipo de destino sin perder nada: un número con formato de texto, o un porcentaje o una valoración que vuelven a leerse como un número simple. |
| Con pérdidas (requiere confirmación) | LongText → Text, Text → Number | Ninguno de los dos pares trunca. LongText → Text rechaza la operación completa en cuanto un solo valor almacenado supera el propio límite de 4.000 caracteres de Text, indicando su longitud real. Text → Number rechaza la operación completa en cuanto un solo valor almacenado no logra interpretarse como número. En ambos casos, una sola fila mala bloquea todas las filas: no existe una conversión parcial que cambie unos registros y deje otros como estaban. |
| No se ofrece | El resto de los pares posibles —453 de los 462—, incluido cualquier par que implique EntityReference, UserReference, File, Image o RichText. | Se rechaza antes de ejecutar nada. Un valor con forma de referencia o de contenido multimedia no tiene una forma de texto o de número con sentido a la que convertirse, y la dirección inversa no tiene nada real a lo que apuntar. |

> [!NOTE]
> **Una conversión con pérdidas se aplica a cada valor almacenado, de forma permanente**
> 
> Una ejecución correcta cambia todas las filas a la vez: no hay una confirmación aparte por registro, y nada se trunca ni se borra en silencio más allá de lo que haga la propia conversión del tipo de destino. Ejecuta siempre antes Usage & impact para ver cuántos registros se verán afectados antes de confirmar.

Antes de cambiar nada, el servidor comprueba cada valor almacenado contra el tipo de destino en una primera pasada que no escribe nada. Si un solo valor fallara al convertirse, la operación completa se rechaza de antemano, indicando cada fila que falla, y no se cambia nada: no hay término medio, nunca una conversión parcial que deje algunas filas con el tipo antiguo y otras con el nuevo.

> [!NOTE]
> **Reversión mediante instantánea**
> 
> Cada conversión escribe una instantánea del valor anterior para cada fila antes de modificarla. Un Super Admin puede revertir una ejecución de conversión concreta mediante su job-run id, restaurando los valores anteriores exactos. Las instantáneas caducan y se purgan automáticamente pasados siete días, así que la reversión tiene una ventana real de tiempo, en lugar de estar disponible de forma indefinida.

## Ciclo de vida de las versiones y los borradores de la definición de un campo

Los valores escalares, las opciones y las reglas de visibilidad vigentes de una definición se pueden clonar en un borrador aislado que después se publica —sustituyendo la versión vigente en un solo paso— o se descarta, dejando la versión vigente intacta en cualquiera de los dos casos.

| Estado | Significado en el ciclo de vida | Acciones disponibles |
| --- | --- | --- |
| Draft | Un clon aislado de la definición tal como estaba en el momento en que se generó: su propia copia de los valores escalares, las opciones y las reglas de visibilidad. No se sirve en ningún formulario de registro. | Publish, Discard. Actualmente nada permite modificar un borrador una vez generado: un clon incorrecto debe descartarse y generarse de nuevo. |
| Published | La única versión activa que se sirve actualmente en cada formulario de registro para este campo. | Create Draft (genera un nuevo clon de trabajo), View History. |
| Deprecated | Una versión Published anterior, sustituida cuando se promovió un borrador. Sus opciones y reglas clonadas siguen asociadas a ella, pero quedan inertes: la aplicación de las reglas solo lee la versión Published vigente. | Registro de auditoría de solo lectura. Se conserva para preservar la integridad histórica. |
| Archived | Un borrador descartado que se conserva en lugar de eliminarse, para que su número de versión nunca pueda reutilizarse. | Solo referencia histórica. |

> [!WARNING]
> **Un borrador es una instantánea, no un espejo en vivo**
> 
> Un borrador no sigue los cambios realizados en la versión activa mientras permanece abierto: solo conserva el aspecto que tenía la versión activa en el momento en que se creó. Publicar no combina ambas cosas: reemplaza por completo la versión activa con la instantánea del borrador, descartando silenciosamente cualquier cambio activo realizado mientras tanto. Publique un borrador cuanto antes, o vuelva a crearlo si la versión activa ha avanzado desde entonces.

Publicar un borrador pasa la versión Published vigente a estado Deprecated en el mismo guardado. El número de versión siempre aumenta, y cada carga de formulario a partir de ese momento sirve la nueva versión Published.

> [!WARNING]
> **Una publicación que perdería en silencio todas las reglas de visibilidad se rechaza**
> 
> Las reglas de visibilidad se clonan en el borrador en el momento en que se genera, y no se vuelven a obtener al publicar, así que para cuando ocurre una publicación normalmente ya no queda nada que perder. El único caso para el que existe esta salvaguarda es aquel en el que la versión saliente sí tiene reglas y el borrador no tiene ninguna: la publicación se rechaza de plano, en lugar de volver visible sin condiciones —y en silencio— cada campo condicionalmente oculto de ese tipo de registro.

## Retirar un campo: desactivar o eliminar

No son la misma operación y la diferencia importa. Si tienes dudas, desactiva: es la reversible.

| Desactivar Active | Eliminar la definición |
| --- | --- |
| ✅ El campo deja de ofrecerse en los formularios de creación y edición |  Se rechaza en el primer intento si el campo tiene alguna respuesta |
| ✅ Toda respuesta ya almacenada se conserva, intacta |  Destruye esas respuestas una vez transcurrido el periodo de retención, si lo confirmas |
| ✅ Es reversible: volver a activar Active restaura el campo tal como estaba |  Libera la clave, de modo que un campo nuevo podría reutilizarla más adelante, sin ninguna de las respuestas antiguas |
| ✅ Se registra en el historial como Deactivated, y se puede Reactivate más adelante |  Se registra en el historial como Deleted, y se puede Restore mientras sea recuperable |

## Historial de la definición

La entrada History del menú de fila de un campo abre un cuadro que lista lo que le ha ocurrido a la definición de ese campo, de lo más reciente a lo más antiguo, con la persona que lo hizo y cuándo. Un cambio hecho por el sistema y no por una persona se atribuye al sistema. Las entradas están paginadas, y el cuadro indica cuántos cambios hay en total.

| Evento | Qué significa |
| --- | --- |
| Created | El campo se definió. |
| Updated | Algo cambió en la definición: una etiqueta, un indicador, el validador, las opciones. |
| Deactivated | Se desactivó Active, retirando el campo sin tocar sus respuestas. |
| Reactivated | Se volvió a activar Active. |
| Deleted | La definición se eliminó y todavía es recuperable. |
| Restored | Una definición eliminada se recuperó. |
| Purged | La definición se eliminó de forma permanente y ya no es recuperable. El cuadro marca este caso explícitamente para que no se lea como una eliminación ordinaria. |

Cada entrada también indica a qué parte del campo se refiere, porque un campo es más que una sola fila.

| Parte | Qué significa |
| --- | --- |
| Field | El propio campo. |
| Definition | El registro de definición que hay detrás. |
| Version | Una versión de la definición. |
| Option | Una entrada de la lista de opciones del campo. |
| Visibility rule | Una regla condicional de mostrar u ocultar asignada al campo, gestionada mediante el cuadro Reglas de Visibilidad. |

> [!WARNING]
> **El historial cubre la definición, nunca las respuestas**
> 
> Este cuadro no te va a decir quién cambió la nacionalidad de una persona concreta, y no está pensado para eso. Listar aquí los cambios de valores lo convertiría en una copia legible de los datos de cualquiera, saltándose de una vez la seguridad a nivel de campo y cualquier otra regla de visibilidad. Solo son elegibles los cambios del lado de la definición, y los registros que llevan valores se excluyen por nombre y no por omisión.

> [!NOTE]
> **Si el historial indica que el módulo no está disponible**
> 
> Eso es una característica del despliegue y no un fallo del campo: el almacén de auditoría vive en otro módulo, y este despliegue funciona sin él. Tampoco se registró ningún historial durante ese periodo. Es cosa de quien administre el despliegue, no algo que puedas arreglar desde la pantalla. El historial de un campo global de la plataforma está además restringido por separado a los administradores de la plataforma, y muestra un mensaje distinto.

## Uso e impacto

La entrada Usage & impact del menú de fila informa de lo que realmente contiene el campo antes de que lo cambies o lo elimines. Lee el cuadro entero y no un único número.

| Qué muestra | Qué significa |
| --- | --- |
| Valores almacenados | Cuántas respuestas existen para este campo. |
| Valores en el almacén heredado | Respuestas que todavía están en el almacenamiento anterior, previo al almacén de valores actual. Se cuentan por separado para que una migración en curso sea visible y no quede oculta. |
| Opciones | Cuántas opciones tiene la lista del campo, para un campo Select o MultiSelect. |
| Por tipo de registro | El mismo recuento de respuestas repartido por el tipo de registro que las contiene, para que veas dónde están realmente los datos. |
| Organizaciones con valores | Para un campo global de la plataforma, cuántos espacios de trabajo tienen respuestas para él. Este es el número que hace que una eliminación tenga consecuencias reales. |
| El aviso de alcance de arriba | Indica si los recuentos de abajo cubren solo tu espacio de trabajo o el conjunto entero de la plataforma. Los dos difieren en órdenes de magnitud para un campo heredado, y un número desnudo no te dice cuál de los dos estás viendo. |

> [!WARNING]
> **Confía en la advertencia, no en el número**
> 
> La frase «esto destruirá datos» procede del propio veredicto del servidor, nunca del recuento en pantalla. Un campo global de la plataforma se mide en cada espacio de trabajo que lo heredó, así que puede mostrar cero en tu propio espacio de trabajo y aun así advertirte, correctamente. La advertencia es lo que hay que creer.

## Eliminar sin destruir datos

Eliminar un campo que tiene respuestas exige dos pasos deliberados. Un campo sin respuestas exige uno.

### Step 1: Abre primero Usage & impact

Comprueba cuántas respuestas existen y dónde están. Si el número te sorprende, detente aquí: casi siempre es mejor desactivar el campo.

### Step 2: Elige Delete

Si el campo tiene respuestas, la eliminación se rechaza con un conflicto y el cuadro explica exactamente qué se perdería, indicando el número de valores almacenados y el número de tipos de registro.

### Step 3: Confirma la eliminación destructiva

Confirmar desde dentro de ese cuadro es lo que realmente la lleva a cabo. Es un acto separado y explícito, y no un segundo clic sobre el mismo botón, para que un campo con datos no se pueda eliminar por inercia.

### Step 4: O elimina un campo vacío en un solo paso

Un campo sin respuestas se elimina sin ningún aviso y sin ningún paso adicional, porque no hay nada que perder.

Una eliminación confirmada destruye las respuestas almacenadas una vez transcurrido el periodo de retención, no al instante. Hasta entonces la definición todavía se puede Restore, y el historial registra tanto la eliminación como la restauración. Pasado el periodo, las respuestas desaparecen y la entrada del historial se lee como Purged.

## Exportar definiciones a una hoja de cálculo

La acción Export del encabezado de la página Custom Fields descarga una hoja de cálculo con las definiciones que puedes ver, una fila por campo con los encabezados en la primera fila. Estas son las 18 columnas.

| Columna | Contiene |
| --- | --- |
| Entity type | El tipo de registro contra el que está definido el campo. |
| Key | La clave técnica del campo. |
| Label (EN) | La etiqueta en inglés. |
| Label (AR) | La etiqueta en árabe, en blanco si no se fijó ninguna. |
| Value type | Uno de los veintidós tipos de valor. |
| Required | Si el campo es obligatorio. |
| Active | Si el campo se sigue ofreciendo en los formularios. |
| Sort order | La posición del campo entre los campos personalizados del tipo de registro. |
| Options (EN) | Las opciones en inglés, para un campo Select o MultiSelect. |
| Options (AR) | Las opciones en árabe, alineadas con las de inglés. |
| Sensitivity | La etiqueta de clasificación fijada en la definición. |
| Included in exports | El ajuste Include in exports, indicado como Yes o No. Nunca se usa para filtrar este archivo: una exportación de definiciones que descartara filas ocultaría precisamente los campos que un administrador más necesita auditar. |
| Validator | El validador asignado, para un campo Text. |
| Validator parameter | El parámetro del validador, cuando admite uno. |
| Placeholder (EN) | El texto de sugerencia en inglés. |
| Placeholder (AR) | El texto de sugerencia en árabe. |
| Scope | Platform para un campo global, Organisation para uno de espacio de trabajo. |
| Created (UTC) | Cuándo se creó la definición, en UTC. |

Las columnas de sí/no se escriben como las palabras Yes y No en lugar de como booleanos de hoja de cálculo, así que sobreviven a abrirse en otro idioma y se siguen leyendo tal como se pretendía.

> [!NOTE]
> **Las etiquetas que parecen fórmulas se quedan en texto**
> 
> Toda celda se escribe como texto inerte, nunca como fórmula. Un campo etiquetado =SUM(A1) llega al archivo como esos caracteres literales, no como un cálculo, y lo mismo ocurre con una etiqueta que empiece por +, -, @, o un tabulador seguido de =. Esto es categórico y no un filtro de casos conocidos.

> [!NOTE]
> **Tres límites en la exportación**
> 
> Contiene definiciones y nunca las respuestas de nadie: una exportación de valores aparte, con su propio endpoint y su propio botón en el encabezado, es donde viven las respuestas propiamente dichas (ver Límites y Comportamientos). Pasadas las 10.000 definiciones se rechaza de plano, indicándote que acotes la exportación a un único tipo de registro, en lugar de entregarte un archivo truncado con apariencia de completo. Y las 18 columnas anteriores son el archivo entero: el Target Entity Type anclado de un campo de referencia no es una de ellas, así que una definición exportada no registra a qué apunta su campo. Los campos que tienes restringidos están ausentes del archivo en lugar de en blanco.

## Las dos pantallas de referencia

Las dos se alcanzan desde enlaces en el encabezado de la página Custom Fields, las dos son de solo lectura, y las dos están protegidas por el mismo permiso de visualización que la propia pantalla Custom Fields. Ninguna tiene entrada propia en el menú lateral, y eso es deliberado.

### Value Types

Una tabla con los veintidós tipos de valor y, para cada uno, una descripción de para qué sirve, si admite un texto de sugerencia, si tiene una lista de opciones propia, y si admite un validador. Úsala para responder «qué tipos existen» sin abrir un formulario de definición. Text es la única fila que muestra compatibilidad con validador, y los cuatro tipos con forma de referencia no muestran ninguna lista de opciones propia: lo que ofrecen procede de otro módulo, o de un archivo subido, y no de una lista que tú redactes.

### Entity Types

Una lista de cada tipo de registro al que se puede asociar un campo personalizado: su nombre para mostrar, su clave, y el módulo que lo posee.

También muestra dos columnas de pantalla independientes más un estado, lo cual no es una duplicación. Una es lo que la plataforma afirma sobre esta aplicación; la otra es lo que esta aplicación realmente tiene. La columna de estado indica si las dos coinciden, y una fila que dice Out of Sync es un defecto real que merece reportarse: significa que, o bien un campo apuntaba a un tipo de registro que nadie puede representar, o bien hay una pantalla que la plataforma no sabe que existe.

> [!NOTE]
> **Tipos de registro exclusivos de la API**
> 
> Un tipo de registro sin pantalla propia en esta aplicación sigue siendo un destino legítimo para un campo personalizado. Se lista después de los que sí tienen pantalla en el formulario de definición, con el sufijo API only. Un campo definido contra uno de esos tipos se puede alcanzar a través de la API y no tiene absolutamente dónde representarse en la interfaz, lo cual está bien si era eso lo que pretendías, y es un misterio si no lo era.

---

## See Also

- [Seguridad a Nivel de Campo](../../technical-docs/09-modules/custom-fields)
- [Límites y Comportamientos](../../technical-docs/09-modules/custom-fields)

