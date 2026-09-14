# Campos Personalizados

Añade tus propios campos a los registros que ya usas: qué es un campo personalizado, de qué se compone, cómo se delimita su alcance y dónde encontrar el resto de la documentación.

Los campos personalizados te permiten añadir tu propia información a los registros con los que ya trabajas —una nacionalidad en una persona, un pie preferido en un jugador, un número de orden de compra en una reserva— sin esperar una nueva versión y sin que nadie tenga que escribir código. Defines el campo una sola vez en la pantalla Custom Fields, y a partir de ese momento aparece en cada formulario de creación y edición de ese tipo de registro, la lista de registros gana una columna para él, y el valor que escribes se almacena en ese registro concreto.

> [!TIP]
> **En una frase**
> 
> Un campo personalizado es una pregunta que decides hacer sobre un registro: la define una vez un administrador, y desde entonces la responde cualquier persona que rellene ese registro.

## Qué obtienes

Los campos personalizados no son un cuadro de notas de texto libre pegado al lado de un registro. Cada uno es un campo real, tipado y con nombre propio, con sus propias reglas de validación, su propio lugar en el formulario, su propia columna en la lista y su propio historial de auditoría.

### settings Se define una vez, se usa en todas partes

Añade el campo en la pantalla Custom Fields y cada formulario de creación y edición de ese tipo de registro lo recoge automáticamente, junto con una columna adicional en la lista de registros. Sin nueva versión, sin código, sin esperas.

### check Se comprueba al entrar

Cada tipo de valor tiene sus propias reglas —una dirección de correo real, un color hexadecimal, una valoración del 1 al 5— de modo que un valor incorrecto se rechaza con un mensaje concreto en lugar de quedar guardado en silencio y descubrirse seis meses después.

### layers Veintidós tipos de valor

Texto y texto largo, texto enriquecido con formato, elección única y múltiple, números, porcentajes, valoraciones, dinero, duraciones, fechas, fecha y hora con una zona horaria real, horas, correo electrónico, direcciones web, números de teléfono, sí/no y color, además de un archivo y una imagen, y dos que no almacenan texto en absoluto sino que apuntan a un registro de otra parte del producto.

### building Tuyo, o de toda la plataforma

Un campo que creas pertenece únicamente a tu espacio de trabajo. Los administradores de la plataforma pueden crear campos globales que hereda cada espacio de trabajo y que ningún espacio de trabajo puede editar ni eliminar.

### shield Restringible campo por campo

Un rol o un grupo de usuarios puede ocultar un campo concreto a quienes lo tienen asignado, y el producto no permitirá que alguien que no puede ver un valor lo borre editando el registro a su alrededor.

### chart Auditable

Cada cambio en una definición queda registrado con quién lo hizo y cuándo, un informe de uso indica cuántas respuestas tiene un campo antes de eliminarlo, y el conjunto completo de definiciones se exporta a una hoja de cálculo.

## De qué se compone un campo

Este es el conjunto completo de elementos que lleva la definición de un campo. Tres de ellos son permanentes una vez guardados, porque las respuestas ya registradas contra ellos dejarían de tener sentido si cambiaran. Los nombres de los controles se muestran tal como aparecen en la interfaz en inglés.

| Ajuste | Qué es | ¿Se puede cambiar después? |
| --- | --- | --- |
| Entity Type | El tipo de registro al que pertenece el campo: personas, miembros del personal, reservas, etcétera. | No: permanente una vez guardado |
| Key | El nombre técnico, usado en los mensajes de error y en las exportaciones. En minúsculas, empieza por una letra, y solo admite letras, dígitos y guiones bajos. | No: permanente una vez guardado |
| Value Type | Uno de los veintidós tipos, que decide qué se puede introducir y cómo se comprueba. | No: permanente una vez guardado |
| Label (English) | La etiqueta en inglés que la gente ve encima del campo de entrada. | Sí, en cualquier momento |
| Label (Arabic) | La etiqueta en árabe, opcional. Si se deja en blanco, recurre a la etiqueta en inglés. | Sí, en cualquier momento |
| Placeholder (English / Arabic) | Texto de sugerencia opcional, en gris, mostrado dentro del campo vacío, en cada idioma. | Sí, en cualquier momento |
| Required | Si un registro se puede guardar dejando este campo en blanco. | Sí, salvo que un rol o un grupo restrinja el campo |
| Sort Order | Dónde se sitúa el campo respecto a los demás campos personalizados del formulario. | Sí, en cualquier momento |
| Field Group | El encabezado opcional bajo el que se agrupa el campo. | Sí, en cualquier momento |
| Options | La lista de respuestas permitidas. Solo para Select y MultiSelect. | Sí, pero lee antes las advertencias |
| Validator / Validator Parameter | Una comprobación de formato adicional opcional, más su parámetro. Solo para campos Text. | Sí, pero lee antes las advertencias |
| Target Entity Type | El único tipo de registro al que pueden apuntar los valores de este campo, o ninguno, para dejar que cada valor elija el suyo. Solo para campos Entity Reference. | Sí, pero lee antes las advertencias |
| Sensitivity | Una etiqueta de clasificación —Unclassified, Internal, Confidential o Restricted— para la elaboración de informes y el tratamiento en las exportaciones. | Sí, en cualquier momento |
| Include in exports | Un indicador que señala si los valores de este campo deben incluirse en las exportaciones. No afecta a la exportación de definiciones, que siempre incluye el campo e indica el estado de este indicador. | Sí, en cualquier momento |
| Active | Si el campo se sigue ofreciendo en los formularios. Un campo inactivo conserva las respuestas ya almacenadas. | Sí, en cualquier momento |
| Scope | Si el campo pertenece a tu espacio de trabajo o a toda la plataforma. Lo decide quién lo crea. | No: permanente una vez guardado |

## Un ejemplo completo, de principio a fin

Supongamos que la academia necesita registrar la nacionalidad de cada jugador y el producto no tiene un campo así. Nada de lo que sigue requiere un desarrollador.

### Step 1: Decide qué estás preguntando

La pregunta es «¿cuál es la nacionalidad de este jugador?». La respuesta es un texto breve sin una lista fija de opciones, así que el tipo de valor es Text. Si quisieras una lista fija, Select sería la opción correcta en su lugar, y esa decisión es permanente, así que merece un momento de reflexión.

### Step 2: Define el campo

En la pantalla Custom Fields, elige Add. Selecciona el tipo de registro para personas, pon la clave nationality, la etiqueta en inglés Nationality, el tipo de valor Text, y deja Required desactivado por ahora. Guarda.

### Step 3: Rellénalo

Abre cualquier registro de jugador. Una sección Custom Fields muestra ahora un campo Nationality, vacío. Escribe un valor y guarda el registro. Que no aparezca ningún error significa que el valor se aceptó y se almacenó contra ese jugador.

### Step 4: Vuelve a consultarlo

Vuelve a abrir el registro y ahí está el valor. La lista de registros también tiene ahora una columna Nationality, así que puedes ver la respuesta de cada jugador a la vez sin abrir ninguno de ellos.

### Step 5: Endurécelo

Más adelante decides que el campo debe rellenarse siempre. Edita la definición y activa Required. A partir de ese momento no se podrá guardar un jugador con Nationality en blanco, aunque los jugadores guardados antes con el campo en blanco se quedan tal cual hasta que alguien los edite.

## Tu espacio de trabajo, o toda la plataforma

Un campo creado por un administrador dentro de un espacio de trabajo pertenece a ese espacio de trabajo. Nadie de otro espacio de trabajo lo ve, y sus respuestas nunca son visibles fuera de él. Este es el caso normal y no requiere ninguna reflexión.

Un administrador de la plataforma que trabaja sin ningún espacio de trabajo seleccionado crea en su lugar un campo global, y el formulario muestra un interruptor Global (all tenants) cuando corresponde. Un campo global lo hereda cada espacio de trabajo: cualquiera puede rellenarlo, y nadie salvo un administrador de la plataforma puede editarlo, reordenarlo o eliminarlo. Los campos globales tampoco cuentan para la cuota de campos de cada espacio de trabajo.

> [!NOTE]
> **El alcance se decide al crear el campo**
> 
> No hay forma de convertir un campo de espacio de trabajo en uno global, ni al revés. Si el alcance es incorrecto, el campo tiene que volver a crearse con el alcance adecuado, y las respuestas ya registradas contra el antiguo se quedan con el antiguo.

## Qué no son los campos personalizados

Algunas cosas que razonablemente se esperarían de ellos y que deliberadamente no hacen.

- No son un sustituto de una funcionalidad real. Un campo personalizado almacena y muestra una respuesta; no calcula nada, no dispara nada y no aparece en un informe que no hayas construido.
- No son un mecanismo de control de acceso. El ajuste Sensitivity es una etiqueta. La seguridad a nivel de campo, configurada en roles y grupos de usuarios, es lo que realmente oculta un campo.
- No son una biblioteca documental completa. File e Image guardan cada uno una única referencia gestionada, no un historial de versiones ni una galería; los flujos de adjuntos más amplios pertenecen a las propias funciones de adjuntos del registro. Adjuntar un nuevo valor File o Image todavía no está disponible desde esta pantalla; ambos tipos se pueden definir y un valor ya existente se puede consultar o borrar.
- No son de formato libre. Cada campo tiene exactamente un tipo de valor, elegido de antemano y permanente, y cada valor se comprueba contra él al introducirlo.
- No son retroactivos. Endurecer un campo —hacerlo obligatorio, o añadirle una comprobación de formato— nunca vuelve atrás para revisar las respuestas que ya estaban guardadas.

## Dónde seguir

El resto de esta sección cubre cada parte en detalle.

| Página | Qué cubre |
| --- | --- |
| Tipos de Valor | Los veintidós tipos, uno por uno: qué almacena cada uno, qué acepta, qué rechaza, y ejemplos de entradas resueltos con el código de error que devuelve el producto. |
| Campos de Referencia | Los dos tipos que apuntan a un registro de otra parte del producto: cuál usar, qué se almacena realmente, por qué nunca se guarda un nombre junto con la referencia, cómo fijar un destino, qué se puede referenciar y las reglas de espacio de trabajo. |
| Búsquedas de Referencia | Las tres búsquedas que hay detrás de un campo de referencia, qué significa cada respuesta, los cinco estados de fallo y de quién es el problema en cada caso, qué ocurre cuando se elimina el registro referenciado, y cómo se comporta el selector. |
| Definir un Campo | El formulario de definición control por control, el recorrido completo, las reglas de nomenclatura de la clave, cómo crear un campo desde dentro de un registro, y cada rechazo con el que te puedes encontrar. |
| Grupos de Campos | Cómo agrupar los campos de un tipo de registro bajo encabezados, la clave estable, el orden, la eliminación, los grupos globales, y qué afectan y qué no afectan los grupos. |
| Opciones | Cómo escribir las respuestas permitidas para Select y MultiSelect, el editor bilingüe de opciones, cómo se compara un valor enviado, y qué le ocurre a los registros existentes cuando la lista cambia más adelante. |
| Validadores | Las 13 comprobaciones de formato integradas, con ejemplos de entradas válidas e inválidas, las seis que necesitan un parámetro, los siete países de código postal admitidos, y qué aspecto tiene un rechazo. |
| Seguridad a Nivel de Campo | Cómo restringir un campo en un rol o grupo de usuarios, qué ve una persona restringida, por qué sus guardados no destruyen los valores ocultos, y por qué obligatorio y restringido no se pueden combinar. |
| Gestión de Campos | Edición, desactivación, el cuadro de historial de la definición, el informe de uso e impacto, la eliminación sin destruir datos, la exportación a hoja de cálculo, y las dos pantallas de referencia de solo lectura. |
| Límites y Comportamientos | Cada límite fijo, cada limitación deliberada, y el motivo de cada una, para que no te pases una tarde buscando un ajuste que no existe. |

## Permisos

Trabajar con definiciones necesita permisos propios. Rellenar un campo que ha definido otra persona no necesita nada más que acceso al propio registro.

| Permiso | Qué permite |
| --- | --- |
| custom-fields.view | Ver la pantalla Custom Fields, la lista de definiciones, los cuadros de History y Usage, y las dos pantallas de referencia de solo lectura. |
| custom-fields.create | Crear una definición, incluso a través del enlace Add custom field dentro de un formulario de registro. |
| custom-fields.update | Editar una definición existente. |
| custom-fields.delete | Eliminar una definición, incluida la confirmación de una eliminación destructiva. |
| custom-field-groups.view / .create / .update / .delete / .reorder | La funcionalidad de grupos de campos, controlada por separado. Un rol que ya tiene cada uno de los permisos de campos personalizados anteriores no obtiene estos automáticamente. |

> [!NOTE]
> **Los campos personalizados forman parte de tu plan**
> 
> La funcionalidad está sujeta a derechos de uso y a una cuota: la edición Free no permite ningún campo, y cada plan tiene un número máximo de campos por espacio de trabajo. Si falta la pantalla Custom Fields, no aparece el botón Add, o un guardado se rechaza por cuota, es una cuestión de plan y no un fallo. Los campos globales de la plataforma no cuentan para la cuota de un espacio de trabajo.

---

## See Also

- [Tipos de Valor](../../technical-docs/09-modules/custom-fields)
- [Campos de Referencia](../../technical-docs/09-modules/custom-fields)
- [Definir un Campo](../../technical-docs/09-modules/custom-fields)

