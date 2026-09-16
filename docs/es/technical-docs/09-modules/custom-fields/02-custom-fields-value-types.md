# Tipos de Valor

Los veintidós tipos de valor de los campos personalizados: qué almacena cada uno, qué acepta y qué rechaza exactamente, ejemplos de entradas resueltos, y los códigos de error que devuelve el producto.

Cada campo personalizado tiene exactamente un tipo de valor, elegido al definir el campo. El tipo de valor decide qué control aparece en el formulario, qué acepta el producto, cómo se almacena el valor y cómo se muestra después. Esta página cubre los veintidós, uno por uno, con ejemplos de entradas que se aceptan y ejemplos de entradas que se rechazan. Dieciocho de ellos almacenan algo que tú escribiste; los otros cuatro almacenan en su lugar un puntero: dos a un registro de otra parte del producto, con una página propia además, y dos a un único archivo o imagen subidos.

> [!WARNING]
> **Cambiar el tipo de valor más adelante es una operación aparte y restringida**
> 
> Nueve pares de tipos concretos se pueden convertir después, desde la propia acción del menú de fila del campo — ver Gestión de Campos —, pero cualquier otro par se rechaza de plano, y convertir no es algo con lo que contar de antemano: elige el tipo correcto desde el principio siempre que puedas, porque el resultado, con diferencia más frecuente al elegir mal, es eliminar y volver a crear el campo, perdiendo las respuestas ya almacenadas contra él.

## Cómo se comprueba un valor enviado

Cada guardado ejecuta los mismos cuatro pasos, en el mismo orden, para cada tipo. Conocer el orden explica la mayoría de las sorpresas.

1. ¿Está vacío el valor? Un valor ausente, una cadena en blanco o una cadena hecha solo de espacios cuenta como vacío. Para MultiSelect una lista vacía también cuenta, y para DateTime, Currency y los cuatro tipos con forma de referencia (EntityReference, UserReference, File, Image) un valor cuenta como vacío solo cuando faltan sus dos partes a la vez.
2. Si está vacío y el campo es Required, el guardado se rechaza con VALIDATION_REQUIRED. Si está vacío y el campo no es obligatorio, el valor almacenado se borra y no se ejecuta nada más: ni comprobación de tipo, ni validador.
3. Si no está vacío, se ejecutan las reglas propias del tipo: límites de longitud, interpretación de números, comprobaciones de rango, coincidencia con las opciones permitidas, comprobaciones de formato.
4. Para un campo Text con un validador asignado, y solo entonces, el validador se ejecuta el último: después del límite global de 4.000 caracteres y después del límite de longitud propio, más corto, del validador.

Un detalle que conviene saber antes de leer cualquier mensaje de error: el mensaje nombra la clave del campo, no su etiqueta. Un campo etiquetado Nationality con la clave nationality produce «'nationality' expects a date.», no «'Nationality'».

## Texto y opciones

### Text

Una sola línea de texto libre, hasta 4.000 caracteres. Se representa como un campo de entrada de una sola línea corriente.

La única comprobación es el límite de longitud, salvo que se asigne un validador, lo que convierte a Text en el único tipo que puede llevar una comprobación de formato. El valor se almacena exactamente tal como se envió; a diferencia de Select, Text no recorta los espacios que lo rodean.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| Egyptian | Aceptado, y almacenado exactamente tal como se envió. |
| Un valor de 4.500 caracteres de longitud | Rechazado: VALIDATION_MAX_LENGTH. Text se detiene en 4.000 caracteres; usa LongText para cualquier cosa más larga. |
| Tres espacios, en un campo que no es Required | Aceptado, y almacenado como borrado. Un valor hecho solo de espacios cuenta como vacío, así que cualquier validador asignado nunca llega a ejecutarse sobre él. |
| Tres espacios, en un campo Required | Rechazado: VALIDATION_REQUIRED. Aquí también un valor hecho solo de espacios cuenta como vacío. |

### LongText

Contenido libre más largo, hasta 10.000 caracteres. Se representa como un área de texto multilínea real, no como una caja de una sola línea más alta.

Solo el límite de 10.000 caracteres. LongText no puede llevar un validador. El contador en pantalla se pone rojo en cuanto superas el límite, pero no te impide seguir escribiendo; el rechazo llega al guardar.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| Una descripción de 6.000 caracteres | Aceptado. Esto supera con holgura el límite propio de Text de 4.000 caracteres, que es la razón de ser de LongText. |
| Una descripción de 12.000 caracteres | Rechazado: VALIDATION_MAX_LENGTH, indicando el límite de 10.000 caracteres. |

### Select

Una respuesta elegida de una lista que tú mismo escribes. Se representa como un desplegable que ofrece exactamente tus opciones.

El valor enviado debe coincidir exactamente con una de las opciones configuradas del campo. Ambos lados se recortan antes de compararse, y la comparación distingue mayúsculas de minúsculas. Para una lista de opciones Small, Medium, Large:

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| Medium | Aceptado, y almacenado como el propio texto de la opción. |
| " Medium" con un espacio inicial | Aceptado. Los espacios que lo rodean se recortan antes de la comparación. |
| medium | Rechazado: VALIDATION_INVALID_FORMAT. La coincidencia distingue mayúsculas de minúsculas, así que Medium y medium son respuestas distintas, lo que también significa que las dos pueden existir legítimamente como opciones independientes. |
| Extra-Large | Rechazado: VALIDATION_INVALID_FORMAT. El mensaje cita el valor rechazado y la clave del campo. |

### MultiSelect

Varias respuestas del mismo tipo de lista, hasta 19 de ellas. Se representa como un combobox de selección múltiple con un contador en vivo «N de 19 seleccionadas».

Cada respuesta enviada debe ser una de las opciones configuradas del campo, ninguna respuesta puede repetirse, y puede haber como máximo 19. El orden en que se eligen se conserva de principio a fin. Para una lista de opciones Red, Green, Blue, Yellow:

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| Blue, y luego Red | Aceptado, y devuelto en el orden en que se eligió —primero Blue, luego Red—, sin reordenar según el orden en que aparecían las opciones en la lista. |
| 20 selecciones | Rechazado: VALIDATION_MAX_LENGTH, indicando el tope de 19. El propio selector hace que la opción número veinte no se pueda marcar, así que llegar a esto exige una solicitud que se salte el formulario. |
| Red, y luego Red otra vez | Rechazado: VALIDATION_UNIQUE. Una respuesta repetida se rechaza en lugar de reducirse silenciosamente a una sola. |
| Purple | Rechazado: VALIDATION_INVALID_FORMAT — Purple no es una de las opciones del campo. |
| Una lista explícitamente vacía | Tratado como vacío: se borra si el campo es opcional, se rechaza con VALIDATION_REQUIRED si es obligatorio. |

## Números y medidas

### Number

Cualquier número, entero o con decimales, positivo o negativo, con hasta seis decimales.

Solo que el valor se interprete como un número. No se aplica ninguna regla de mínimo, máximo, precisión o redondeo, así que elige Number cuando de verdad cualquier número sea una respuesta válida, y elige Percent, Rating, Currency o Duration cuando no lo sea.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 42 | Aceptado. |
| -17.5 | Aceptado. Los valores negativos son perfectamente válidos para este tipo. |
| 1.2345678 | Aceptado, y almacenado con seis decimales. Cualquier precisión mayor no se conserva. |
| "about 40" | Rechazado: VALIDATION_INVALID_FORMAT — el mensaje dice «expects a number». Un número escrito con palabras no se interpreta. |

### Percent

Un porcentaje entre 0 y 100 ambos inclusive, con decimales permitidos. Se representa como un simple campo numérico, y se muestra después como el número con un signo % añadido.

El valor debe interpretarse como un número y caer entre 0 y 100. Se almacena exactamente tal como se escribió; este es el detalle que hay que tener claro si alguna vez lees los datos en bruto o construyes una exportación.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 25 | Aceptado, y mostrado después como 25%. |
| 33.5 | Aceptado, y mostrado como 33,5%. Las fracciones de un punto porcentual se conservan con exactitud. |
| 0.25 | Aceptado, pero significa una cuarta parte de un uno por ciento, mostrado como 0,25%. Percent almacena el número que dirías en voz alta, nunca una fracción de 0 a 1. |
| 150 | Rechazado: VALIDATION_RANGE, indicando los límites 0 y 100. |
| -5 | Rechazado: VALIDATION_RANGE. El límite inferior es 0, y es inclusive. |

### Rating

Un número entero del 1 al 5, capturado en un control deslizante. Se muestra después como «4 / 5».

El valor debe interpretarse como un número, ser un número entero, y caer entre 1 y 5 ambos inclusive. No hay control de estrellas ni entrada de texto libre.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 4 | Aceptado, y mostrado como 4 / 5. |
| 0 | Rechazado: VALIDATION_RANGE. Un cero es un valor enviado real que no supera la comprobación de rango de 1 a 5; no se interpreta como «sin valorar». |
| 3.5 | Rechazado: VALIDATION_RANGE. Las valoraciones con decimales no están permitidas; esta es una diferencia real respecto a Number, que admite cualquier decimal. |
| 6 | Rechazado: VALIDATION_RANGE, con el mismo mensaje que recibe un 0. |
| El control deslizante sin tocar en un registro nuevo | Se guarda como vacío, no como 1. El control deslizante tiene que apoyarse en algún punto, así que un campo sin tocar se muestra en su posición más a la izquierda; eso es un artefacto visual, no una respuesta almacenada. |

### Currency

Un importe junto con su código de moneda de tres letras, contenidos en dos campos independientes dentro de un mismo grupo etiquetado. Se muestra después mediante el propio formato numérico del lector, mostrando el código en lugar de un símbolo para que EUR y USD nunca resulten ambiguos.

Las dos partes son obligatorias juntas. El importe debe interpretarse como un número; el código debe ser exactamente tres letras ASCII en mayúsculas. El campo del código pasa a mayúsculas y filtra letras mientras escribes, porque la comprobación en sí no admite minúsculas: las rechaza.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 100.50 con el código USD | Aceptado. Se muestra como el importe junto al código, por ejemplo USD 100.50. |
| 100.50 con el código usd | Rechazado si llega a alcanzar el servidor: VALIDATION_INVALID_FORMAT, indicando el requisito de tres letras según ISO 4217. En el propio formulario, el campo fuerza las mayúsculas mientras escribes, así que normalmente no verás esto. |
| 100.50 con el código en blanco | Rechazado: VALIDATION_INVALID_FORMAT. El formulario también bloquea esto antes de llamar al servidor, con un mensaje que indica que el campo necesita a la vez un importe y un código de moneda. |
| El importe en blanco con el código USD | Rechazado de la misma forma. Un código sin importe es un valor roto, no uno vacío; solo cuando faltan las dos partes cuenta como vacío. |
| 100.50 con el código ZZZ | Aceptado. Solo se comprueba la forma del código, nunca si pertenece a la lista real de ISO 4217, así que un código con buena forma pero inexistente pasa el control. La visualización recurre a «ZZZ 100.50» para un código que el navegador del lector no reconoce. |
| 10050 con el código USD | Aceptado, y significa diez mil cincuenta. No hay unidades menores en ningún punto del almacenamiento de campos personalizados: 100.50 se almacena como 100.50, nunca como 10050. |

### Duration

Una duración contada en minutos. Se representa como un campo numérico con una etiqueta visible de «minutes» al lado, nunca como un número desnudo sin etiquetar.

El valor debe interpretarse como un número y no debe ser negativo. El cero se acepta: es un «sin margen» legítimo. No hay ningún límite superior.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 90 | Aceptado, y mostrado como 90 minutes. |
| 1.5 | Aceptado, y conservado exactamente como 1.5, es decir, noventa segundos. Los decimales no se redondean a minutos enteros. |
| 0 | Aceptado. El cero es una respuesta real, no una vacía. |
| 5400 | Aceptado: 5.400 minutos, que son tres días y medio. Nada te avisa, porque no hay máximo. |
| -5 | Rechazado: VALIDATION_RANGE, con un mensaje que indica que el valor no debe ser negativo. |

## Fechas y horas

### Date

Una fecha de calendario sin ningún componente de hora: un cumpleaños, la fecha de un contrato, una caducidad. Se representa como un selector de fecha.

Solo que el valor se interprete como una fecha. Como el valor almacenado es una fecha de calendario simple y no un instante concreto, se lee igual para cualquier persona que la consulte, sin importar su zona horaria.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 2026-08-21 | Aceptado, y devuelto como la misma fecha de calendario para cualquiera que lo consulte, desde cualquier lugar. |
| Una fecha con un componente de hora adjunto | Ignorada. Date no lleva componente de hora, así que una hora enviada junto con la fecha simplemente no se almacena. Usa DateTime cuando la hora importe. |
| "next Tuesday" | Rechazado: VALIDATION_INVALID_FORMAT — el mensaje dice «expects a date». |

### DateTime

Un instante preciso junto con la zona horaria a la que pertenece. Se almacenan las dos mitades, así que un inicio a las 18:00 en El Cairo se sigue leyendo como las 18:00 en El Cairo para alguien que lo consulte desde Londres.

El instante debe interpretarse, y la zona horaria debe ser un identificador de zona que el servidor reconozca: en la práctica, un identificador IANA como Africa/Cairo, aunque la comprobación subyacente depende de la plataforma y un despliegue alojado en Windows también acepta un identificador nativo de Windows como Egypt Standard Time. La zona es obligatoria en cuanto está presente cualquiera de las dos mitades: un instante sin zona se rechaza, no se interpreta silenciosamente. El formulario muestra la zona como un pequeño detalle junto a la hora introducida, con un enlace Change que abre un selector con búsqueda.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 18:00 del 21 de agosto de 2026, zona Africa/Cairo | Aceptado. Tanto el instante como su zona se devuelven exactamente como se introdujeron. |
| 18:00 del 21 de agosto de 2026, zona en blanco | Rechazado: VALIDATION_INVALID_TIMEZONE. Un instante sin zona es exactamente lo que DateTime existe para impedir. |
| 18:00 del 21 de agosto de 2026, zona Not/AZone | Rechazado: VALIDATION_INVALID_TIMEZONE, indicando el identificador no reconocido. Las zonas son nombres IANA reales como Africa/Cairo o Asia/Tokyo. |
| El instante y la zona, ambos en blanco | Tratado como vacío: se borra si el campo es opcional, se rechaza con VALIDATION_REQUIRED si es obligatorio. Solo cuando faltan las dos mitades cuenta como vacío. |

### Time

Una hora del día en formato de 24 horas, con segundos incluidos y sin fecha asociada: un horario de apertura, un toque de queda, una franja de inicio. Se representa como un selector de hora nativo con segundos activados, y se muestra después en el formato horario local propio de cada lector.

El valor debe ser horas, minutos y segundos separados por dos puntos, con horas de 0 a 23, minutos de 0 a 59 y segundos de 0 a 59. Una entrada sin ceros a la izquierda se acepta y se normaliza en lugar de rechazarse.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| 14:30:00 | Aceptado, y mostrado en el formato propio del lector; por ejemplo, 2:30:00 PM para un lector en inglés (EE. UU.). |
| 9:5:0 | Aceptado, y normalizado a 09:05:00 antes de almacenarse. Dos envíos de la misma hora escritos con distinto número de dígitos siempre acaban siendo idénticos. |
| 24:00:00 | Rechazado: VALIDATION_INVALID_FORMAT. Las horas van de 0 a 23, así que 24 está fuera de rango. |
| 12:60:00 | Rechazado: VALIDATION_INVALID_FORMAT. Los minutos van de 0 a 59. |
| 2:30 PM | Rechazado: VALIDATION_INVALID_FORMAT. El texto en formato de 12 horas no se interpreta; la forma almacenada siempre es de 24 horas, aunque la visualización no lo sea. |

## Datos de contacto y enlaces

### Email

Una dirección de correo electrónico. Se representa como un campo nativo de correo electrónico, y se muestra después como un enlace de correo en el que se puede hacer clic.

La dirección se interpreta como una dirección real en lugar de compararse con un patrón, y no debe contener nada más que la dirección. Las mayúsculas y minúsculas se conservan exactamente tal como se escribieron, sin convertir a minúsculas.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| User.Name+Tag@Example.COM | Aceptado, almacenado con su capitalización exacta, y mostrado como un enlace de correo en el que se puede hacer clic. |
| "Test User <test@example.com>" | Rechazado: VALIDATION_INVALID_EMAIL. Un envoltorio con nombre para mostrar se interpreta como una dirección, pero se rechaza en lugar de eliminarse en silencio, porque un campo Email no tiene ningún nombre para mostrar que conservar. |
| not-an-email | Rechazado: VALIDATION_INVALID_EMAIL. |

### Url

Una dirección web. Se representa como un campo nativo de URL, y se muestra después como un enlace real que se abre en una pestaña nueva.

El valor debe ser una dirección absoluta cuyo esquema sea exactamente http o https. Cualquier otro esquema se rechaza. El esquema se vuelve a comprobar al mostrarse, antes de que el valor llegue a representarse como enlace.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| https://example.com/team | Aceptado, y mostrado como un enlace que se abre en una pestaña nueva. |
| http://localhost:3000 | Aceptado. El http simple está permitido deliberadamente: el sitio de una empresa o una dirección interna durante la puesta en marcha son datos legítimos. |
| example.com | Rechazado: VALIDATION_INVALID_FORMAT. Un host desnudo se rechaza en lugar de intentar adivinarlo, para que nada tenga que decidir si querías decir http o https. |
| javascript:alert(1) | Rechazado: VALIDATION_INVALID_FORMAT. Esto es un límite de seguridad real, no una norma de estilo, y como el esquema se vuelve a comprobar antes de mostrarse, incluso un valor almacenado antes de que existiera esta comprobación se muestra como texto inerte y no como un enlace activo. |
| ftp://example.com | Rechazado: VALIDATION_INVALID_FORMAT. Solo http y https están en la lista. |

### Phone

Un número de teléfono en formato internacional. Se representa mediante un selector de país con banderas y búsqueda, y se muestra después reformateado para facilitar la lectura; por ejemplo, +20 123 456 7890.

El valor almacenado debe empezar por +, su primer dígito no puede ser cero, y debe contener entre 8 y 15 dígitos en total. Eso es una comprobación de forma únicamente.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| +201234567890 | Aceptado, y mostrado reformateado en lugar de como la cadena almacenada desnuda. |
| 01234567890 | Rechazado: VALIDATION_INVALID_FORMAT. El + inicial forma parte del formato. |
| +0123456789 | Rechazado: VALIDATION_INVALID_FORMAT. Un código de país nunca empieza por cero. |
| +1234567 | Rechazado: VALIDATION_INVALID_FORMAT. Siete dígitos está por debajo del mínimo de ocho. |
| +10000000000 | Aceptado por el servidor, que solo comprueba la forma y no si el número podría existir de verdad. El propio selector del formulario además comprueba el número contra el plan de numeración real del país seleccionado, así que no puedes construir este valor a través de la interfaz, solo con una solicitud que se salte el formulario. |

## Sí/no y color

### Boolean

Un simple sí o no. Se representa como un interruptor de encendido/apagado. No tiene ni texto de sugerencia ni opciones.

Solo se interpretan las palabras true y false, en cualquier combinación de mayúsculas y minúsculas. Nada más se trata como sinónimo.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| true | Aceptado. |
| false | Aceptado. |
| 1 | Rechazado: VALIDATION_INVALID_FORMAT — el mensaje dice «expects a boolean». Un 1 numérico no se interpreta como true. |
| yes | Rechazado: VALIDATION_INVALID_FORMAT. Ni yes/no ni on/off se aceptan. |

### Color

Un color, almacenado como valor hexadecimal. Se representa como una cuadrícula de veinte muestras más una entrada hexadecimal personalizada, y se muestra después como el texto hexadecimal con una pequeña muestra de color a juego al lado.

El valor debe ser un # seguido de exactamente tres o exactamente seis dígitos hexadecimales. Las mayúsculas se normalizan a minúsculas al guardar; la longitud no.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| #AABBCC | Aceptado, y almacenado como #aabbcc. Las mayúsculas se convierten a minúsculas. |
| #abc | Aceptado, y conservado como #abc. La forma abreviada nunca se expande a #aabbcc, aunque un motor de representación trate ambas como el mismo color, así que el mismo color puede almacenarse legítimamente de dos formas distintas en registros diferentes. |
| aabbcc | Rechazado: VALIDATION_INVALID_FORMAT. El # inicial es obligatorio. |
| #ab | Rechazado: VALIDATION_INVALID_FORMAT. Tres o seis dígitos, nada intermedio. |
| red | Rechazado: VALIDATION_INVALID_FORMAT. Los nombres de color no se aceptan, solo valores hexadecimales. |

## Referencias a otro registro

Los dos últimos tipos no almacenan texto propio. Cada uno guarda un puntero a un registro de otra parte del producto, y el nombre que ves se busca de nuevo cada vez que se muestra el campo, en lugar de guardarse junto con el puntero. Ambos almacenan las mismas dos partes —el tipo de registro y la identidad propia de ese registro— y ambos tratan un valor como vacío solo cuando faltan las dos partes. Hay mucho más que decir sobre ellos de lo que cabe en una tabla; las páginas Campos de Referencia y Búsquedas de Referencia lo dicen.

### EntityReference

Un puntero a un registro de cualquier tipo que esta instalación pueda resolver y que tengas permiso para ver. Se representa como un selector con búsqueda sobre ese tipo de registro, precedido por un segundo selector para el propio tipo, cuando la definición no fija uno.

Las dos partes son obligatorias juntas. El tipo de registro debe estar registrado y, cuando la definición fija uno, debe ser ese. La identidad debe poder leerse. Y debes haber podido leer ese registro en el momento de guardar, que es lo que impide que un puntero se use para llegar a datos que no puedes abrir directamente. Cada comprobación se rechaza con su propio mensaje en lugar de uno genérico.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| Un miembro del personal elegido del selector | Aceptado. La respuesta registra tanto el tipo de registro como la identidad de ese registro, y el selector muestra desde entonces el nombre actual del registro. |
| Un tipo de registro elegido, sin ningún registro seleccionado | Rechazado por ser una referencia incompleta. Medio puntero no se trata como un campo vacío: significa que alguien empezó a responder y se detuvo. |
| Un registro seleccionado, sin ningún tipo de registro enviado | Rechazado de la misma forma. Una identidad sin tipo de registro nombra una fila pero no una tabla, así que no hay dónde buscarla. |
| Una persona, en un campo anclado a miembros del personal | Rechazado, y el mensaje indica tanto lo que el campo espera como lo que llegó. El anclaje es una restricción deliberada, así que esto es el rechazo funcionando, no fallando. |
| Un tipo de registro que no está registrado | Rechazado: ENTITY_UNKNOWN_TYPE, indicando el identificador. Solo se puede alcanzar con una solicitud que se salte el selector, que nunca ofrece un tipo de registro no registrado. |
| Una identidad almacenada alterada en un carácter | Rechazado: ENTITY_INVALID_ID. Una identidad es opaca y debe devolverse exactamente tal como se recibió; un carácter alterado la vuelve ilegible. |
| Un registro de un tipo que no tienes permiso para ver | Rechazado: AUTH_FORBIDDEN, indicando el campo. Almacenar un puntero a un registro es una lectura diferida de ese registro, así que necesita el mismo permiso que necesitaría leerlo. |
| Las dos partes en blanco | Tratado como vacío: se borra si el campo es opcional, se rechaza con VALIDATION_REQUIRED si es obligatorio. Solo cuando faltan las dos partes cuenta como vacío. |

### UserReference

Un puntero a una cuenta de usuario —assigned to, reviewed by, account manager—. Se representa como un selector con búsqueda sobre cuentas de usuario, y nunca muestra un control para elegir un tipo de registro, porque solo hay uno.

Todas las comprobaciones que hace EntityReference, más una regla más estrecha: el único tipo de registro aceptado es una cuenta de usuario. Esa lista la fija la plataforma y no la configuración, y un intento de apuntar este tipo a cualquier otra cosa se rechaza tanto al configurar una definición como al guardar un valor.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| Una cuenta de usuario elegida del selector | Aceptado, exactamente igual que un EntityReference. La respuesta se describe a sí misma de la misma manera. |
| Una cuenta cuyo inicio de sesión está actualmente bloqueado | Aceptado. Una cuenta bloqueada está inactiva, no eliminada: sigue existiendo, el selector la sigue ofreciendo con una marca de inactiva, y es una respuesta legítima para algo que ya sucedió. |
| Un registro de administrador | Rechazado, con un mensaje que indica qué está permitido. Un administrador puede no pertenecer a ningún espacio de trabajo, que es la única propiedad que un destino de referencia nunca debe tener. |
| Un grupo de usuarios | Rechazado de la misma forma. Un grupo se puede leer con seguridad pero no es una persona, y un campo de tipo UserReference que resolviera a un grupo estaría mintiendo sobre lo que contiene. |
| Un tema de inicio de sesión | Rechazado de la misma forma. Una fila de un catálogo compartido de la plataforma no pertenece a ningún espacio de trabajo y tampoco es una persona: excluida por partida doble. |
| Las dos partes en blanco | Tratado como vacío exactamente en los mismos términos que EntityReference. |

## Multimedia y texto con formato

File e Image se construyen de la misma forma que los dos tipos de referencia anteriores —un puntero, no texto almacenado—, pero cada uno apunta a un único archivo subido en lugar de a otro registro. RichText es distinto otra vez: almacena contenido con formato real, redactado en el propio editor del producto.

### File

Un puntero a un archivo subido: una exención firmada, un certificado médico, un documento de seguro. Se representa como un pequeño control de estado que indica si hay un archivo adjunto, con un botón Clear cuando lo hay.

Un valor almacenado solo se acepta cuando el archivo referenciado está realmente adjunto al registro que estás editando: una comprobación de seguridad que impide que un archivo pensado para un registro se apunte desde otro. Adjuntar un archivo nuevo desde esta pantalla todavía no está disponible: el campo se puede definir hoy, y un valor ya existente se puede consultar o borrar, pero rellenar uno por primera vez llegará en una versión futura.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| Un registro cuyo campo File ya contiene un valor | Se muestra como adjunto, con un control Clear. Por ahora no hay ningún control para adjuntar junto a él. |
| Borrar un archivo adjunto y luego guardar | Aceptado: el valor se elimina. |

### Image

El equivalente de File, restringido a imágenes: una foto de un jugador, una imagen destacada de una instalación, el escudo de un equipo. Mismo control de estado, misma limitación actual para adjuntar uno nuevo.

Se comprueba lo mismo que en File, más que el archivo referenciado sea en sí una imagen. Adjuntar una imagen nueva desde esta pantalla tampoco está disponible todavía; véase File, más arriba.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| Un registro cuyo campo Image ya contiene un valor | Se muestra como adjunto, con un control Clear. |

### RichText

Prosa con formato redactada en el propio editor del producto: una nota de entrenamiento con párrafos y una lista con viñetas, un texto de política con un enlace. Se representa como un editor de texto enriquecido real, no como una caja de texto simple.

Hasta 50.000 caracteres de marcado, comprobados antes de limpiarse automáticamente: se eliminan tanto un estilo en línea como una imagen incrustada, porque el primero puede secuestrar visualmente la página que lo rodea y la segunda puede rastrear en silencio a quien vea el campo más adelante. No hay ningún aviso aparte cuando ocurre esto; vuelve a abrir el campo después y lo que ves es exactamente lo que se conservó.

| Entrada de ejemplo | Qué ocurre |
| --- | --- |
| Un párrafo con una palabra en negrita y una lista con viñetas | Aceptado, y se conserva cada elemento. |
| Contenido pegado con un estilo en línea aplicado | Aceptado, con el estilo eliminado. El texto visible y la estructura se conservan. |
| Contenido con una imagen incrustada | Aceptado, con la imagen eliminada. Una imagen pertenece en su lugar a un campo File o Image. |
| Más de 50.000 caracteres de marcado | Rechazado: VALIDATION_MAX_LENGTH — acórtalo e inténtalo de nuevo. |

## Valores vacíos y el interruptor Required

Cada tipo comparte la misma definición de vacío, y se comprueba antes que cualquier otra cosa. Un valor cuenta como vacío cuando:

- falta por completo en el guardado;
- está en blanco, o hecho solo de espacios;
- para MultiSelect, la lista de selecciones está explícitamente vacía;
- para DateTime, faltan tanto el instante como la zona horaria, no solo uno de los dos;
- para Currency, faltan tanto el importe como el código de moneda, no solo uno de los dos;
- para EntityReference, UserReference, File e Image, faltan las dos mitades del puntero, no solo una de ellas.

Un valor vacío en un campo Required se rechaza con VALIDATION_REQUIRED. Un valor vacío en un campo opcional se acepta y la respuesta almacenada se borra: la fila se conserva en lugar de eliminarse, para no perder el historial.

> [!NOTE]
> **Rating es la excepción que conviene recordar**
> 
> Un 0 enviado explícitamente en un campo Rating es un valor real, no vacío, y no supera la comprobación de rango de 1 a 5, exactamente igual que lo haría un 6. Solo un envío genuinamente ausente o en blanco cuenta como sin valorar. Por separado, y por la misma razón por la que un control deslizante necesita una posición, un campo Rating sin tocar aparenta situarse en 1 aun estando vacío.

## Códigos de error que puedes ver

La inmensa mayoría de los rechazos son un HTTP 422 con uno de estos códigos legibles por máquina; dos de ellos son un 403 en su lugar, porque tratan sobre tu acceso y no sobre la forma de lo que enviaste. Un tercero merece señalarse aparte: su nombre de código suena a un 404, pero la respuesta sigue siendo un 422 — ver la nota junto a él más abajo. Si alguna vez ves un 500 al guardar el valor de un campo personalizado, es un defecto que merece reportarse: la ruta de validación está escrita para rechazar con limpieza, nunca para fallar.

| Código | Cuándo se produce |
| --- | --- |
| VALIDATION_REQUIRED | El campo es Required y el valor enviado está vacío o hecho solo de espacios. |
| VALIDATION_INVALID_FORMAT | El valor no coincide con la forma que el tipo espera: un número, fecha u hora que no se puede interpretar, una opción que no está en la lista, un esquema de URL no permitido, una forma de teléfono incorrecta, un color hexadecimal incorrecto, un código de moneda incorrecto, o la mayoría de los fallos de validador. |
| VALIDATION_INVALID_EMAIL | El valor de un campo Email no es una dirección real, o lleva un nombre para mostrar. |
| VALIDATION_INVALID_TIMEZONE | A un valor DateTime le falta la zona horaria una vez presente el instante, o indica una zona que el servidor no reconoce. |
| VALIDATION_RANGE | Un número está fuera de los límites de su tipo: Percent fuera de 0 a 100, Rating fuera de un 1 a 5 entero, un Duration negativo, o los límites propios de un validador Numeric Range. |
| VALIDATION_MAX_LENGTH | Text por encima de 4.000 caracteres, LongText por encima de 10.000, RichText por encima de 50.000, un Email o Url por encima de 4.000, más de 19 selecciones en MultiSelect, o el límite superior de un validador Length Range. |
| VALIDATION_MIN_LENGTH | El límite inferior de un validador Length Range. |
| VALIDATION_UNIQUE | La misma opción de MultiSelect se envió más de una vez en un mismo guardado. |
| ENTITY_UNKNOWN_TYPE | Una referencia nombra un tipo de registro que no está registrado en esta instalación. |
| ENTITY_INVALID_ID | No se pudo leer la identidad almacenada de una referencia: se alteró en algún punto del trayecto, o es un valor anterior a un cambio. |
| AUTH_FORBIDDEN | Una referencia apunta a un registro que no tienes permiso para leer. Este es un 403 y no un 422, porque trata sobre tu acceso y no sobre la forma del valor. |
| AUTH_FORBIDDEN | Un valor File o Image apunta a un archivo que no está adjunto al registro que estás editando. Este también es un 403, por el mismo motivo que el caso Forbidden de la referencia anterior: trata sobre la propiedad, no sobre la forma. |
| ENTITY_NOT_FOUND | El id de un valor File o Image no se puede descifrar, o se descifra en un archivo que ya no existe. El nombre del código suena a un 404, pero la respuesta es un 422: la misma forma que usa cualquier otro rechazo por valor mal formado de esta página, no la forma de «no encontrado» que un cliente podría esperar por el nombre. |
| VALIDATION_INVALID_FORMAT | El valor de un campo Image apunta a un archivo que no es una imagen. |
| VALIDATION_INVALID_FORMAT | El valor de un campo RichText no se envió como un objeto con una propiedad 'html'. |

> [!NOTE]
> **Los mensajes nombran la clave, no la etiqueta**
> 
> Los mensajes de error citan la clave técnica del campo —'shirt_size'— y no su etiqueta visible. Si estás relacionando un mensaje con un campo, hazlo por la clave.

## La pantalla Value Types en el producto

El producto lleva su propio catálogo de solo lectura de estos tipos, al que se llega desde un enlace en el encabezado de la página Custom Fields. Es documentación, no configuración: nada en ella se puede añadir, editar ni eliminar, porque los tipos de valor los fija la plataforma. Está protegida por el mismo permiso que la propia pantalla Custom Fields, y está completamente traducida, de derecha a izquierda incluido.

Cada fila muestra el nombre del tipo, una descripción de para qué sirve, si admite un texto de sugerencia, si tiene una lista de opciones propia, y si admite un validador. Text es la única fila que muestra compatibilidad con validador; ese es el límite exclusivo de Text hecho visible.

Deliberadamente no hay ninguna columna de plan o de derechos de uso en esa pantalla. Los tipos de valor no están sujetos individualmente a restricciones de plan, así que una columna que sugiriera lo contrario estaría mostrando algo que no existe.

---

## See Also

- [Campos Personalizados](../../technical-docs/09-modules/custom-fields)
- [Campos de Referencia](../../technical-docs/09-modules/custom-fields)
- [Validadores](../../technical-docs/09-modules/custom-fields)

