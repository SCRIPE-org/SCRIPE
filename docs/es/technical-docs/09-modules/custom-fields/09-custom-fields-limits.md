# Límites y Comportamientos

Cada límite fijo y cada limitación deliberada de los campos personalizados, cada una con el motivo de por qué es así, para que nadie se pase una tarde buscando un ajuste que no existe.

Esta página reúne cada límite con el que un administrador de campos personalizados puede razonablemente encontrarse, y explica por qué cada uno es como es. Lo que hay aquí describe el comportamiento actual y no es una promesa sobre el futuro. Un límite indicado con claridad sale más barato que un límite descubierto a las cuatro de la tarde.

## Los números fijos

Estas son constantes del producto. Ninguna se puede subir ni bajar para un campo concreto, y solo la última varía en algo.

| Límite | Valor | ¿Configurable? |
| --- | --- | --- |
| Longitud del campo Text, en caracteres | 4,000 | No |
| Longitud del campo LongText, en caracteres | 10,000 | No |
| Selecciones de MultiSelect por valor | 19 | No |
| Escala de Rating, solo números enteros | 1 – 5 | No |
| Rango de Percent, ambos límites inclusive | 0 – 100 | No |
| Dígitos de Phone, después del + inicial | 8 – 15 | No |
| Longitud del código de Currency, letras mayúsculas | 3 | No |
| Límite superior de Duration | Ninguno | No |
| Registros por página en un selector de referencia | 20 | No |
| La página más grande que puede pedir un selector de referencia | 100 | No |
| Grupos de campos por tipo de registro en una reordenación | 100 | No |
| Definiciones por exportación a hoja de cálculo | 10,000 | No |
| Campos personalizados por espacio de trabajo | Cuota del plan: cero en la edición Free | Lo fija tu plan |

## Comportamientos de los validadores

| Comportamiento | Por qué |
| --- | --- |
| Los validadores solo se asignan a campos Text. | El argumento de seguridad de los patrones integrados se elaboró para una entrada de texto de una sola línea. Extenderlo a una entrada con otra forma exige rehacer ese análisis, y eso no es algo que se pueda colar en una versión de funcionalidades. Un campo Text con un validador es la respuesta cuando necesitas una dirección de correo con restricciones adicionales. |
| Asignar un validador nunca vuelve a comprobar las respuestas ya guardadas. | La validación se ejecuta en un único lugar: la ruta de guardado. Nada recorre los datos históricos cuando se asigna un validador nuevo, así que un campo puede contener legítimamente valores que su propio validador actual rechazaría, hasta que alguien los vuelva a introducir. |
| Un valor hecho solo de espacios se salta por completo la validación salvo que el campo sea Required. | La comprobación de vacío se ejecuta antes que cualquier comprobación de tipo o de validador. En un campo opcional, un valor hecho solo de espacios se almacena por tanto como borrado sin ningún error de validador en absoluto. Marca el campo como Required si una respuesta en blanco debe rechazarse. |
| No hay ningún cuadro de patrón o expresión regular en ningún sitio. | Un patrón escrito a mano se puede construir para que consuma una cantidad enorme de tiempo de procesamiento con una entrada corta, convirtiendo un formulario de entrada de datos en una forma de tumbar el sistema. Las 13 comprobaciones seleccionadas existen precisamente para que nadie tenga que redactar una. |
| La lista de definiciones no se puede filtrar ni buscar por validador. | No se construyó ninguna vista así. Para ver qué validador usa un campo, abre el formulario de definición de ese campo. |
| No hay ninguna referencia navegable de validadores dentro del producto. | Los tipos de valor y los tipos de registro tienen cada uno su propia pantalla de referencia de solo lectura; los validadores no. El desplegable del formulario de definición de un campo Text es la única lista dentro del producto. |
| Las comprobaciones de identidad egipcia y emiratí verifican la estructura pero no un dígito de control. | Ninguno de los dos países publica un algoritmo de dígito de control, y las conjeturas de la comunidad encontradas durante la investigación no coincidían entre sí. Un algoritmo equivocado rechazaría identidades reales y válidas, que es peor que no comprobar el último dígito en absoluto. |
| Postal Code no admite los Emiratos Árabes Unidos. | Los Emiratos no tienen un sistema nacional de códigos postales, así que no hay nada contra lo que validar. Intentarlo se rechaza con su propio mensaje explicativo y no con uno genérico. |

## Comportamientos de los tipos de valor

| Comportamiento | Por qué |
| --- | --- |
| La clave, el tipo de registro y el alcance nunca se pueden cambiar una vez guardado un campo. | Cambiar la clave, el tipo de registro o el alcance después de guardado haría que cada respuesta ya almacenada resultara ambigua sobre lo que significa. El tipo de valor es la única excepción, con una vía de escape estrecha: nueve pares de tipos concretos se pueden convertir después — ver Gestión de Campos —; cualquier otro caso sigue significando eliminar y volver a crear. |
| Una respuesta MultiSelect se lee de vuelta en el orden de selección, no en el orden de las opciones. | Conservar el orden en que alguien eligió es lo que hace que el valor se conserve con fidelidad. El coste es que una columna de lista que muestre esa respuesta no tiene garantizado seguir el orden en que redactaste las opciones. |
| LongText te deja seguir escribiendo más allá de su límite de 10.000 caracteres. | El contador en pantalla se pone rojo, pero no hay ningún bloqueo antes de enviar como el que MultiSelect aplica en la vigésima selección. El rechazo llega al guardar. |
| Un código de Currency solo se comprueba en su forma. | No hay en el producto ninguna lista autorizada de códigos de moneda reales contra la que comprobar, y un espacio de trabajo puede necesitar legítimamente cualquiera de los aproximadamente 180 reales. Tres letras mayúsculas son por tanto toda la comprobación, y un código con buena forma pero inexistente, como ZZZ, se acepta. |
| Currency almacena un importe simple, nunca unidades menores. | Sigue la misma convención que cualquier otro importe monetario del producto. 100.50 se almacena como 100.50, nunca como 10050, lo cual importa si alguna vez lees los datos en bruto o construyes un informe con ellos. |
| La unidad de Duration siempre son minutos, y no tiene máximo. | Los minutos son la convención que ya usan las partes de programación y reservas del producto para los datos con forma de duración, y el formulario etiqueta la unidad de forma visible en lugar de dejar un número desnudo. Solo se rechazan los valores negativos; no hay límite superior ni ninguna forma de fijar uno por campo. |
| Un campo Rating sin tocar muestra su control deslizante en 1 aun estando vacío. | Un control deslizante siempre necesita un número real para posicionar su indicador. No se envía nada hasta que alguien lo mueve de verdad, así que el campo se guarda genuinamente como vacío, pero parece un 1 hasta que lo sabes. |
| Un Rating de 0 se rechaza en lugar de tratarse como sin valorar. | Sin valorar significa que el campo se dejó genuinamente vacío. Un 0 enviado explícitamente es un valor real que no supera la comprobación de 1 a 5 exactamente igual que lo haría un 6, y recibe el mismo mensaje. |
| Phone valida la forma, no si el número podría existir de verdad. | El servidor solo comprueba la gramática internacional. El propio selector del formulario además comprueba los dígitos contra el plan de numeración real del país seleccionado, así que el hueco solo se alcanza con una solicitud que se salte el formulario: una limitación de calidad de los datos aceptada y no una de seguridad. |
| La bandera de país que muestra Phone puede ser incorrecta en un código de llamada compartido. | Algunos códigos de llamada los comparten varios países, y no hay ninguna columna de país independiente: la bandera se deriva del propio número. El número almacenado no se ve afectado; solo la bandera de al lado puede elegir el país equivocado dentro de un código compartido. |
| Color nunca unifica las formas de tres y de seis dígitos. | Las dos son válidas y las dos se conservan exactamente tal como se enviaron, así que el mismo color se puede almacenar de dos formas distintas en registros diferentes. Solo las mayúsculas se normalizan, siempre a minúsculas. |
| Time se almacena como texto canónico y no como una hora de base de datos. | Una elección de almacenamiento deliberada, hecha para no repetir un problema de ordenación conocido que tiene en una base de datos una columna de hora ya existente en otra parte del producto. Una entrada sin ceros a la izquierda se acepta y se normaliza, así que dos formas de escribir la misma hora siempre acaban coincidiendo. |
| Percent almacena el número que dirías en voz alta, no una fracción. | 25 se almacena como 25 y se muestra como 25%. Nunca es 0,25, y la visualización añade el signo en lugar de aplicar un formateador basado en fracciones, precisamente para que un 25 nunca pueda mostrarse como 2500%. |
| Text no recorta los espacios que lo rodean; Select sí. | Un valor Text se almacena exactamente tal como se envió, porque un espacio inicial o final puede tener significado en un texto libre. Un valor Select se recorta por los dos lados antes de compararse con las opciones, así que un espacio suelto nunca provoca un rechazo espurio. |
| Un texto largo en árabe se puede rechazar por debajo del límite de caracteres indicado en una de las bases de datos. | El límite de 4.000 caracteres de Text es un recuento exacto de caracteres en dos de las tres bases de datos admitidas. En la tercera se cuenta en bytes, así que un texto multibyte —el árabe incluido— puede alcanzar el límite antes. Usa LongText si estás cerca del límite. |

## Comportamientos de las referencias

| Comportamiento | Por qué |
| --- | --- |
| Una referencia nunca almacena el nombre del registro al que apunta. | Un nombre almacenado quedaría dentro del registro que contiene el campo, y por tanto sería legible por cualquiera que pueda leer ese registro, mientras que el propio nombre lo protege el permiso del destino. No hay ningún ajuste para activar esto, y no lo habrá. El beneficio compensatorio es que un nombre corregido en su propio registro queda corregido de inmediato en cada sitio donde se referencia. |
| La identidad del registro referenciado es opaca y debe devolverse sin cambios. | Es la clave de otro módulo, cifrada para el transporte, y nada en ella está pensado para leerse o remodelarse. Un carácter alterado y el producto informa correctamente de que la referencia almacenada es incorrecta. Devuelve exactamente la cadena que recibiste. |
| Una referencia se escribe bajo los mismos dos nombres con los que se lee. | No hay ninguna asimetría entre la forma de lectura y la forma de escritura. Cualquiera que integre contra la API de valores debería repetir exactamente los dos nombres de propiedad que se le dieron; inventar un nombre distinto para la identidad al enviarla produce un guardado que en silencio no lleva ningún puntero, y que después se rechaza como una referencia incompleta. |
| Una referencia que no se muestra indica cuál de cinco cosas ha ocurrido. | Sin permiso, registro desaparecido, valor incorrecto, una búsqueda que acaba de fallar, y un tipo de registro para el que esta instalación no puede responder son cinco problemas distintos con cinco soluciones distintas. Mostrarlos como un único campo en blanco, sin distinción, es lo que deja un puntero a un registro eliminado pasando desapercibido durante un año. |
| «Eliminado» y «en un espacio de trabajo que no puedes ver» son una única respuesta. | Distinguirlos permitiría a alguien probar identidades una a una para descubrir qué existe en otro espacio de trabajo. «No tienes permiso para ver este tipo de registro» se distingue de las dos, porque describe el propio acceso del lector y no revela nada. |
| Eliminar un registro referenciado borra cualquier puntero que apunte a él y conserva toda fila de valor. | Las dos partes de cada respuesta afectada se borran juntas, nunca una sin la otra. No se elimina nada: la respuesta conserva su fila, su versión y su historial de auditoría, así que el campo después se lee como genuinamente vacío y no como roto. |
| Nada lista las referencias que apuntan a un registro dado. | No existe en ningún sitio una vista de «qué apunta a esto», y eliminar un registro no avisa de cuántos punteros está a punto de borrar. El borrado es silencioso porque es seguro, no porque esté oculto. |
| Actualmente solo se pueden referenciar tres tipos de registro. | Miembros del personal, cuentas de usuario y personas del módulo de terceros: los tipos cuyo módulo propietario ofrece una lista con búsqueda y comprobación de permisos. Cualquier otro se rechaza en lugar de responderse con una lista vacía, porque una lista vacía parece un resultado correcto y diría «no hay ninguno de estos» cuando la verdad es «esto no se puede preguntar». |
| Los registros de administrador no se pueden referenciar en absoluto. | Un administrador puede no pertenecer a ningún espacio de trabajo —un administrador de la plataforma no tiene ninguno—, así que un puntero a uno de ellos podría llegar más allá de cualquier límite de espacio de trabajo del producto. Un campo User Reference rechaza uno de plano, y el formulario de definición nunca ofrece ninguno. |
| Dejar un campo de referencia sin anclar es un estado permanente y admitido. | Significa «cualquier tipo que esta persona pueda referenciar», y cada respuesta registra qué tipo eligió. Nunca debe leerse como «nada configurado, por tanto nada válido»; el formulario del registro lo gestiona pidiendo primero el tipo de registro y después el registro. |
| Un campo sin anclar ya rellenado no ofrece ninguna forma de cambiar el tipo de registro. | El propio tipo de la respuesta almacenada se usa para el selector, así que volver a elegir queda limitado a ese tipo. Borrar el campo hace que vuelva el control de tipo. Es un límite real y no un defecto, y es la forma de esta funcionalidad con más probabilidades de reportarse como uno. |
| Un tipo de destino anclado no está en la exportación de definiciones. | La hoja de cálculo tiene 18 columnas y ninguna de ellas es el tipo de destino, así que una definición exportada no registra a qué apunta su campo. |
| Un campo de referencia contiene exactamente un puntero. | No existe un tipo de referencia multivalor. Dos respuestas significan dos campos, y Multi-Select no puede apuntar a registros: sus respuestas son texto que tú redactaste. |

## Comportamientos de las opciones

| Comportamiento | Por qué |
| --- | --- |
| El texto de la opción en inglés es la respuesta almacenada. | No hay ningún código independiente detrás de una opción, así que renombrarla cambia lo que muestra cada registro existente. Prefiere añadir una opción nueva y retirar la antigua cuando la distinción importe. |
| La comparación de opciones es exacta y distingue mayúsculas de minúsculas. | Dos opciones que solo difieran en mayúsculas y minúsculas son un par legítimamente distinto, y unificar las mayúsculas las haría coincidir. Los dos lados se recortan primero, así que solo importan las mayúsculas y minúsculas y el contenido. |
| La etiqueta en árabe de una opción es solo para mostrarse. | Las dos listas de etiquetas se emparejan fila por fila, y la de inglés es la que se graba en el registro y contra la que se valida. Un lector árabe ve árabe tanto al elegir como al consultarlo después; el dato subyacente se mantiene como un único valor consistente. |
| La lista de opciones integrada de un campo es suya propia: compartirla es un paso aparte y deliberado. | Escribir una lista Options en un campo la mantiene privada para ese campo; no se reutiliza automáticamente en ningún otro sitio. Sin embargo, una lista de países que necesiten tres campos ya no hay que escribirla y mantenerla tres veces: vincula los tres al mismo Option Set compartido y versionado, y una edición posterior del conjunto actualiza a la vez cada campo vinculado. |

## Comportamientos de los grupos de campos

| Comportamiento | Por qué |
| --- | --- |
| La clave estable de un grupo nunca la puede cambiar nadie. | El esquema exportado nombra un grupo por esta clave, así que renombrarla convertiría en silencio una futura reimportación de una actualización en una creación, contra un paquete ya distribuido. Una clave equivocada significa volver a crear el grupo. |
| Reordenar rechaza más de 100 grupos en un mismo tipo de registro. | Una solicitud de reordenación lleva de una vez el conjunto entero. Más allá de 100, no se puede mover ningún grupo de ese tipo de registro: la pantalla lo indica en lugar de fallar de forma genérica. |
| Un espacio de trabajo no puede situar su grupo respecto a uno global. | Reordenar funciona en bloque, sin términos medios, y rechaza cualquier grupo que quien llama no posea, así que los propios grupos de un espacio de trabajo se renumeran desde cero. Esos números pueden coincidir con los de un grupo global, el empate se resuelve por la etiqueta en inglés, y el efecto visible es que mover tu grupo al principio puede dejarlo por debajo de uno global. |
| Los grupos de campos necesitan sus propios permisos. | Están controlados por separado de las definiciones de campo, incluido un permiso propio para reordenar. Un rol que tiene cada uno de los permisos de campos personalizados no los obtiene automáticamente, y sin ellos el enlace y el selector simplemente están ausentes. |
| Un grupo pertenece a exactamente un tipo de registro. | No se lista nada hasta que eliges un tipo de registro, y cambiar el tipo de registro de un campo borra su grupo, porque un grupo de un tipo nunca es válido para otro. |
| En una base de datos actualizada, la unicidad de la clave estable descansa en la comprobación de la aplicación. | Los grupos que existían antes de las claves estables llevan una clave vacía hasta que se ejecuta un relleno retroactivo, y la restricción de unicidad a nivel de base de datos permanece desactivada hasta que eso haya ocurrido en todas partes; de lo contrario rechazaría la segunda de esas claves vacías. |

## Comportamientos de seguridad y clasificación

| Comportamiento | Por qué |
| --- | --- |
| Sensitivity es una etiqueta, no un control de acceso. | Se almacena, se conserva al leer y escribir, y se puede incluir en informes, y no cambia nada sobre quién puede leer un valor. La seguridad a nivel de campo es el mecanismo que restringe el acceso, y los dos no tienen relación. |
| Las restricciones se identifican por recurso de permiso, no por tipo de registro. | Es el mismo recurso que ya protege el propio registro, así que una única lista de campos restringidos cubre tanto los campos propios de una pantalla como sus campos personalizados. Los nombres se comparan sin distinguir mayúsculas de minúsculas. |
| Un campo restringido está ausente, no en blanco. | Mostrar un texto de sugerencia revelaría que existe un valor, lo que ya es información en sí misma. La consecuencia es que un campo restringido es indistinguible de uno que nunca se definió; conviene recordarlo cuando alguien reporte que falta un campo. |
| Escribir un campo restringido rechaza el guardado entero. | Descartar en silencio ese único campo e informar de éxito es el fallo más difícil de notar. El rechazo también se produce cuando el valor enviado es igual al almacenado, así que nadie puede sondear un valor oculto probando qué se acepta. |
| Obligatorio y restringido no se pueden combinar. | Alguien que no puede ver un campo nunca podría satisfacerlo, así que el registro sería imposible de guardar para esa persona. Se rechazan las dos direcciones, se intente cual se intente primero, y el mensaje indica el campo. |
| El historial de la definición nunca muestra cambios de valores. | Incluirlos convertiría el cuadro en una copia legible de los datos de cualquiera, saltándose de una vez la seguridad a nivel de campo y cualquier otra regla de visibilidad. Los registros que llevan valores se excluyen por nombre y no por omisión. |

## Comportamientos de exportación y portabilidad

| Comportamiento | Por qué |
| --- | --- |
| La exportación a hoja de cálculo contiene definiciones, nunca respuestas. | Es una exportación de definiciones por diseño: existe una exportación de valores aparte, con su propio endpoint y su propio botón en el encabezado para las respuestas propiamente dichas, limitada a 10.000 celdas, que se rechaza en lugar de truncarse al superar ese límite. |
| Pasadas las 10.000 definiciones la exportación se rechaza en lugar de truncarse. | Un archivo truncado en silencio es peor que ningún archivo, porque parece completo. El rechazo te indica que acotes la exportación a un único tipo de registro. |
| Los campos que tienes restringidos están ausentes del archivo, no en blanco. | La seguridad a nivel de campo se aplica a la exportación exactamente igual que en pantalla, y una columna en blanco seguiría revelando que el campo existe. |
| La exportación a hoja de cálculo es de un solo sentido, y la única vía de creación masiva que este producto ha ofrecido jamás está desactivada. | La hoja de cálculo exportada es un informe para leer, no una plantilla que se pueda volver a importar. Existe una importación de paquete de esquema en JSON —con su propio cuadro de diálogo, su propio endpoint y su propia tabla de resultados por grupo—, pero cada llamada a ella se rechaza con un 409 mediante un interruptor de contención deliberado y permanente, que bloquea igualmente la exportación de esquema correspondiente. La creación masiva de campos no está disponible hoy en el producto: es el diseño de ese interruptor, no una omisión. |
| Toda celda de la exportación se escribe como texto. | Una etiqueta que empiece por =, +, - o @ llega como caracteres literales y no como una fórmula de hoja de cálculo. Esto es categórico y no un filtro de casos conocidos, así que nada que parezca un cálculo puede convertirse en uno. |

## Dónde aparecen y dónde no aparecen los campos

| Comportamiento | Por qué |
| --- | --- |
| Algunos tipos de registro no tienen ninguna pantalla en absoluto. | Son destinos legítimos y se listan en último lugar en el formulario de definición con el sufijo API only. Un campo definido contra uno de ellos se puede alcanzar a través de la API y no tiene dónde representarse en la interfaz. |
| Un puñado de pantallas conecta sus campos personalizados a mano. | La mayoría de las pantallas recogen los campos personalizados automáticamente. Unas pocas cuyas interfaces de creación y edición son anteriores a ese mecanismo —entre ellas webhooks, plantillas de mensajes, planes de espacio de trabajo, definiciones de plugins, leads y temas— implementan ellas mismas la misma sección Custom Fields. El comportamiento debería ser idéntico; si no lo es, merece la pena reportarlo. |
| Las solicitudes de interesados solo admiten campos personalizados al crear. | Una solicitud enviada avanza por un flujo de revisión en lugar de ser editable en general, así que no hay ningún formulario de edición al que llevar los campos personalizados. Eso es por diseño, no una omisión. |
| La mayoría de los formularios de creación y edición de registros siguen siendo cuadros de diálogo. | La propia redacción de campos personalizados salió de un cuadro de diálogo anidado y pasó a un panel lateral, que es por lo que añadir un campo desde dentro de un registro ya no apila dos cuadros de diálogo. Los formularios de registro que lo rodean se dejaron deliberadamente como estaban: moverlos es un cambio mucho más amplio, en módulos que no tienen nada que ver con los campos personalizados. |
| Las pantallas Value Types y Entity Types no tienen entrada en el menú lateral. | La navegación del menú lateral se genera de forma centralizada, y estas dos se dejaron fuera de esa generación a propósito. En su lugar se alcanzan desde enlaces en el encabezado de la página Custom Fields. |

## Cosas que el producto no hace

Preguntadas con suficiente frecuencia como para merecer decirlas con claridad. Ninguna de ellas es un fallo que reportar.

- Los veintidós tipos de valor son el conjunto completo. Dos elementos que antes no estaban en esta lista ahora sí: File e Image almacenan un archivo o una imagen subidos, y RichText almacena prosa con formato; ver la página Tipos de Valor. Sin embargo, adjuntar un nuevo valor File o Image todavía no está disponible en el producto; ambos se pueden definir hoy, y un valor ya existente solo se puede consultar o borrar.
- La exportación de valores se rechaza en lugar de truncarse en cuanto una solicitud superaría las 10.000 celdas; exporta un conjunto más reducido de registros en lugar de esperar un archivo parcial.
- Existe una vía de creación masiva, una importación de paquete de esquema en JSON con su propio cuadro de diálogo, pero un interruptor de contención la mantiene desactivada: rechaza de plano cualquier llamada en lugar de crear nada, igual que ocurre con la exportación de esquema correspondiente. Hoy, en la práctica, los campos se siguen creando de uno en uno en el formulario.
- Una versión publicada de un option set no traslada automáticamente los campos ya vinculados a una anterior: un administrador tiene que revincular cada campo explícitamente. Esto es deliberado: seguir el cambio automáticamente cambiaría en silencio el significado de los valores ya guardados contra la lista antigua.
- No hay ningún mostrar-u-ocultar condicional que un administrador pueda configurar. Un campo está en el formulario o no lo está, sujeto a Active y a la seguridad a nivel de campo.
- No hay cálculo, ni valor por defecto, ni regla entre campos. Un campo personalizado registra una respuesta; no deriva ninguna.

> [!NOTE]
> **Si necesitas alguna de estas cosas**
> 
> Coméntaselo a quien lleve tu hoja de ruta de producto en lugar de esquivarlo de una forma que te cueste datos. Volver a crear un campo para cambiar algo permanente destruye las respuestas ya registradas contra él, y ese es el error costoso que esta página existe para evitar.

---

## See Also

- [Campos Personalizados](../../technical-docs/09-modules/custom-fields)
- [Tipos de Valor](../../technical-docs/09-modules/custom-fields)

