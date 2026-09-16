# Grupos de Campos

Cómo agrupar bajo encabezados, ordenados a mano, los campos personalizados de un tipo de registro: crear un grupo, la clave estable y permanente, el orden, la eliminación, los grupos globales, y qué no afecta un grupo.

Un grupo de campos reúne varios campos personalizados de un mismo tipo de registro bajo un encabezado, en un orden que fijas a mano. Sin grupos, los campos personalizados simplemente aparecen por Sort Order bajo un único encabezado Custom Fields; con ellos, puedes separar los datos de contacto de los datos médicos y de las preferencias de equipación en el mismo formulario. Los grupos se gestionan en la pantalla Field Groups, a la que se llega desde un enlace en el encabezado de la página Custom Fields.

> [!NOTE]
> **Los grupos de campos necesitan sus propios permisos**
> 
> Toda la funcionalidad está controlada por un conjunto de permisos independiente de las definiciones de campo, incluido uno propio para reordenar. Un rol que ya tiene cada uno de los permisos de campos personalizados no obtiene estos automáticamente. Sin ellos no hay ningún enlace Manage field groups ni ningún selector Field Group en el formulario de definición; no hay nada roto, simplemente la funcionalidad no está concedida. Editar un campo que ya tiene un grupo y guardarlo conserva ese grupo en lugar de borrarlo.

## De qué se compone un grupo

Los grupos pertenecen a exactamente un tipo de registro, así que la pantalla no muestra nada hasta que eliges uno, y el estado vacío lo indica en lugar de parecer roto.

| Ajuste | Qué es | ¿Se puede cambiar después? |
| --- | --- | --- |
| Entity Type | El tipo de registro cuyos campos puede agrupar este grupo. | No: permanente una vez guardado |
| Stable Key | Un nombre técnico para el grupo, único dentro del tipo de registro. En minúsculas, empieza por una letra, y solo admite letras, dígitos y guiones bajos. | No: permanente una vez guardado |
| Label (English) | El encabezado en inglés mostrado encima de los campos del grupo. | Sí, en cualquier momento |
| Label (Arabic) | El encabezado en árabe. | Sí, en cualquier momento |
| Sort Order | Dónde se sitúa el grupo respecto a los demás grupos del tipo de registro. | Sí, en cualquier momento |
| Scope | Si el grupo pertenece a tu espacio de trabajo o a toda la plataforma. | No: permanente una vez guardado |

## Crear un grupo

Cuatro pasos, en la pantalla Field Groups.

### Step 1: Elige el tipo de registro

No se lista nada antes de hacerlo. Un grupo solo es válido para un tipo de registro, así que no hay una vista conjunta de los tipos desde la que partir.

### Step 2: Dale una clave estable

El formulario exige una. Se convierte a minúsculas mientras escribes y rechaza los caracteres que no forman parte de la gramática. Elígela con cuidado: esta es permanente.

### Step 3: Dale etiquetas y un orden

Un encabezado en inglés, un encabezado en árabe, y un número que decide dónde se sitúa el grupo entre los demás grupos del tipo de registro.

### Step 4: Guarda, y después asígnale campos

El grupo aparece en la lista. Abre cualquier definición de campo personalizado del mismo tipo de registro y un selector Field Group lo ofrece ya, junto con una entrada de ningún grupo.

## La clave estable

La clave estable es el nombre técnico del grupo. Sigue la misma gramática que la clave de un campo —minúsculas, empieza por una letra, letras, dígitos y guiones bajos— y debe ser única entre los grupos de ese tipo de registro.

| Clave estable | Qué ocurre |
| --- | --- |
| contact_details | Aceptada. |
| Contact_Details | Aceptada, y convertida a minúsculas mientras escribes. Verás que se convierte en contact_details. |
| contact-details | Rechazada mientras escribes. El campo rechaza los caracteres que no forman parte de la gramática. |
| 1st_section | Rechazada. Una clave estable debe empezar por una letra. |
| Una clave ya usada por otro grupo del mismo tipo de registro | Rechazada, indicando la clave: ya existe un grupo de campos con esa clave para este tipo de registro. |

Una vez guardado el grupo, la clave estable es visible pero aparece atenuada y nadie puede cambiarla. Eso es deliberado y no un descuido: el esquema exportado nombra un grupo por esta clave, así que renombrarla convertiría en silencio una futura reimportación de una actualización en una creación, contra un paquete que ya se ha distribuido. Poder ver la clave sigue importando —la necesitas para relacionar un paquete exportado con el grupo al que se refiere—, que es por lo que se muestra en lugar de ocultarse.

> [!NOTE]
> **No existe forma de renombrarla**
> 
> Si una clave estable está mal, el grupo tiene que eliminarse y volver a crearse, y cada campo asignado a él tiene que reasignarse. No esperes que aparezca ningún botón de edición: su ausencia es el diseño.

## Asignar un campo a un grupo

La asignación ocurre en el campo, no en el grupo. No existe ninguna pantalla para arrastrar campos a un grupo.

- Abre una definición de campo personalizado del mismo tipo de registro. Un selector Field Group ofrece cada grupo de ese tipo de registro, más una entrada de ningún grupo.
- Elegir ningún grupo es la única forma de desagrupar un campo. No existe ningún otro control independiente para quitarlo en ningún otro sitio.
- Cambiar el tipo de registro en un formulario de creación borra cualquier grupo ya elegido, porque un grupo de un tipo de registro nunca es válido para otro.
- Un campo puede pertenecer como máximo a un grupo. No hay forma de mostrar un campo bajo dos encabezados.

## Ordenar grupos

Los grupos se ordenan en la pantalla Field Groups, arrastrando una fila o usando sus botones Move up y Move down. Ambos hacen lo mismo y los dos se conservan.

Los botones no son una comodidad adicional. Alguien que use solo el teclado no tiene ningún gesto de arrastre, así que los botones son la vía accesible y se espera que funcionen de forma idéntica; si una fila se mueve arrastrando pero no con el botón, eso es un defecto.

> [!NOTE]
> **Reordenar deja de funcionar más allá de 100 grupos**
> 
> Una solicitud de reordenación lleva de una vez el conjunto reordenable entero, y más de 100 grupos para un mismo tipo de registro se rechaza de plano. Más allá de ese punto no se puede mover ningún grupo de ese tipo de registro. La pantalla lo indica en lugar de fallar de forma genérica, pero el tope es real y no es configurable.

> [!NOTE]
> **No puedes situar tu grupo respecto a uno global**
> 
> Reordenar funciona en bloque, sin términos medios, y rechaza cualquier grupo que quien llama no posea, así que la reordenación de un espacio de trabajo cubre solo sus propios grupos, que después se renumeran desde cero. Esos números pueden coincidir con el propio orden de un grupo global, y el empate se resuelve por la etiqueta en inglés. El efecto visible es que mover tu grupo al principio puede dejarlo por debajo de un grupo global y parecer que no ha pasado nada.

## Eliminar un grupo

Eliminar un grupo nunca elimina campos. La confirmación lo indica explícitamente, y después los campos siguen existiendo y simplemente quedan sin grupo, apareciendo de nuevo bajo el encabezado Custom Fields por defecto.

Un detalle que conviene conocer: si empiezas a editar un grupo y luego eliminas ese mismo grupo desde su fila mientras el panel de edición sigue abierto, el panel se cierra y no se crea ningún grupo nuevo. Guardar en ese momento no resucita el grupo bajo una nueva identidad.

## Grupos globales

Un administrador de la plataforma sin ningún espacio de trabajo seleccionado crea un grupo global, y un aviso en la pantalla lo explica. El interruptor de alcance aparece al crear y nunca al editar, porque el alcance de un grupo es permanente igual que el de un campo.

Dentro de un espacio de trabajo, un grupo global muestra una insignia Global y no ofrece ningún control de edición, eliminación o movimiento. Eso no es la interfaz ocultando algo de forma arbitraria: el servidor rechazaría esas operaciones, así que los controles no se ofrecen.

## Qué afecta y qué no afecta un grupo

| Un grupo sí | Un grupo no |
| --- | --- |
| ✅ Junta campos relacionados bajo un encabezado en el formulario del registro | ❌ Controla quién puede ver un campo: eso es la seguridad a nivel de campo, que no tiene relación |
| ✅ Te permite ordenar los grupos a mano, arrastrando o con Move up y Move down | ❌ Elimina sus campos cuando se elimina el propio grupo |
| ✅ Lleva su propio encabezado en inglés y en árabe, traducido igual que lo demás | ❌ Se traslada entre tipos de registro, ni se aplica a más de un tipo de registro a la vez |
| ✅ Sobrevive a la eliminación de un campo, y deja que un campo lo abandone mediante la entrada de ningún grupo | ❌ Cambia cómo se valida, almacena, exporta o muestra un valor |

## Errores de grupo que puedes ver

| Situación | Qué ves |
| --- | --- |
| Una clave estable ya usada en ese tipo de registro | Rechazada, indicando la clave: ya existe un grupo de campos con esa clave para este tipo de entidad. |
| Asignar un campo a un grupo de otro tipo de registro | Rechazada: el grupo de campos elegido pertenece a un tipo de entidad distinto. |
| Reordenar más de 100 grupos a la vez | Rechazada, indicando el máximo: no se puede reordenar en una sola solicitud más grupos que ese número. |
| El mismo grupo listado dos veces en una reordenación | Rechazada: el mismo grupo de campos aparece más de una vez en la lista de reordenación. |
| Grupos de dos tipos de registro en una misma reordenación | Rechazada: cada grupo de campos de una solicitud de reordenación debe pertenecer al mismo tipo de entidad. |
| Crear un grupo global sin ser un Super Admin de la plataforma | Rechazada: solo un Super Admin de la plataforma puede crear un grupo de campos global. |
| Asignar un grupo a un campo que todavía no tiene registro de definición | Rechazada, explicando que el campo no tiene registro de definición y que primero hay que ejecutar el relleno retroactivo de definiciones. Esto solo ocurre en un entorno actualizado desde una versión anterior. |

---

## See Also

- [Definir un Campo](../../technical-docs/09-modules/custom-fields)
- [Límites y Comportamientos](../../technical-docs/09-modules/custom-fields)

